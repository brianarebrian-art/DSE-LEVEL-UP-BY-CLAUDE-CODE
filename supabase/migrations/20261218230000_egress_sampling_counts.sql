-- 20261218230000_egress_sampling_counts.sql
-- Supabase egress 減量（2026-12-18 調查報告 egress-investigation-20261218）：
-- 1. sample_practice_questions：DB 內分層隨機抽題，只回抽中嘅 ≤40 題
--    （連英文配對行），唔再成科題池拉返 Vercel 先抽。
--    分層語義同 lib/practice/antiCheat.ts selectAntiCheatSlice 一致：
--    未見過（非 cooldown）優先、課題輪替、課題內 hard/medium/easy 交錯、
--    最後 seeded 洗牌；mixed 模式改題型輪替（selectMixedSlice）。
--    有效性預篩同 lib/practice/normalizeBank.ts 對齊（有題幹、MC 有選項、
--    書寫有參考答案／子格式、缺圖閘），令抽中 40 題正規化後唔會大批跌走；
--    server 正規化仍然係最終權威，跌走會用 hard-exclude 補抽。
-- 2. live_bank_counts_v3：題數喺 DB 預聚合到 (subject, topic) 一行連
--    題型／難度分項，唔再回 ~二千組 (subject,topic,type,difficulty)。
--    謂詞同 v2 一致（published A、排除 _en 配對行、收起 id、隱藏課題），
--    數題唔數行。v2 保留作 rollback，唔刪。
-- 3. set_text_counts：指定文言十二篇題數喺 DB 按篇名 pattern 分組數，
--    唔再拉成科中文池返 server 數。pattern 由 server 傳入
--    （lib/setTexts.ts 單一來源），只數題幹命中，同現行 countSetTextQuestions
--    實測逐篇一致（2026-12-18 對照 live 2401 題）。
-- 四個函數都只俾 service_role 執行；anon/authenticated 冇權，唔可以
-- 經 PostgREST 直接抽題或者數題。

create or replace function public.sample_practice_questions(
  p_db_subject text,
  p_topic_prefix text default null,
  p_exclude_topic_prefixes text[] default '{}'::text[],
  p_topic text default null,
  p_types text[] default array['mc', 'text', 'long'],
  p_limit integer default 20,
  p_seed text default '',
  p_cooldown_ids text[] default '{}'::text[],
  p_hard_exclude_ids text[] default '{}'::text[],
  p_hidden_topics text[] default '{}'::text[],
  p_content_pattern text default null,
  p_mixed boolean default false
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with params as (
    select least(40, greatest(1, coalesce(p_limit, 20))) as lim
  ),
  cand as (
    select
      q.id, q.subject, q.topic, q.type, q.difficulty, q.data,
      (q.id = any (coalesce(p_cooldown_ids, '{}'::text[]))) as cooled,
      coalesce(
        nullif(btrim(q.data ->> 'content'), ''),
        nullif(btrim(q.data ->> 'question'), ''),
        nullif(btrim(q.data ->> 'stem'), '')
      ) as content
    from public.questions q
    where q.published is true
      and q.grade = 'A'
      and q.subject = p_db_subject
      and q.id not like '%\_en'
      and q.type = any (coalesce(p_types, array['mc', 'text', 'long']))
      and (p_topic is null or q.topic = p_topic)
      and (p_topic_prefix is null or starts_with(q.topic, p_topic_prefix))
      and not exists (
        select 1
        from unnest(coalesce(p_exclude_topic_prefixes, '{}'::text[])) as x
        where starts_with(q.topic, x)
      )
      and not (q.topic = any (coalesce(p_hidden_topics, '{}'::text[])))
      and not (q.id = any (coalesce(p_hard_exclude_ids, '{}'::text[])))
  ),
  valid as (
    select *
    from cand
    where content is not null
      and (
        type <> 'mc'
        or (jsonb_typeof(data -> 'options') = 'array'
            and jsonb_array_length(data -> 'options') >= 2)
      )
      and (
        type = 'mc'
        or coalesce(
             nullif(btrim(data ->> 'referenceAnswer'), ''),
             nullif(btrim(data ->> 'reference_answer'), ''),
             nullif(btrim(data ->> 'answer'), ''),
             nullif(btrim(data ->> 'markingScheme'), ''),
             nullif(btrim(data ->> 'markingCriteria'), ''),
             nullif(btrim(data ->> 'marking_criteria'), ''),
             nullif(btrim(data ->> 'marking_scheme'), ''),
             nullif(btrim(data ->> 'explanation'), '')
           ) is not null
        or jsonb_typeof(data -> case data ->> 'format'
             when 'table' then 'table'
             when 'matching' then 'matching'
             when 'cloze' then 'cloze'
             when 'true_false' then 'trueFalse'
             when 'ordering' then 'ordering'
             when 'labelling' then 'labelling'
             when 'note_taking' then 'noteTaking'
             when 'drawing' then 'drawing'
             when 'stimulus' then 'stimulus'
             when 'code' then 'code'
             when 'staff_notation' then 'staffNotation'
             else ''
           end) = 'object'
      )
      and (
        p_content_pattern is null
        or content ~ p_content_pattern
        or coalesce(data ->> 'topicZh', '') ~ p_content_pattern
      )
      -- 缺圖閘（同 normalizeBank hasMissingFigureReference 對齊嘅近似預篩）：
      -- 題幹指住一幅圖但冇可渲染附件就唔抽。有 image 或材料子格式照抽。
      and (
        (data ? 'image' and data -> 'image' is not null and data -> 'image' <> 'null'::jsonb)
        or (type <> 'mc' and (
              data ? 'stimulus' or data ? 'stimulusEn'
              or data ? 'labelling' or data ? 'labellingEn'
              or data ? 'drawing' or data ? 'drawingEn'))
        or not (
          content ~ '(下圖|右圖|左圖|上圖|附圖|見圖|如圖|(^|[^意])圖中|圖[0-9一二三四五六七八九十])'
          or content ~* '\m(figure|diagram|graph|photograph|image)\s+(below|above)\M|shown in the (figure|diagram|graph|image)|in the (figure|diagram|graph) below|the (figure|diagram|graph) shows'
          or coalesce(data ->> 'contentEn', '') ~ '(下圖|右圖|左圖|上圖|附圖|見圖|如圖|(^|[^意])圖中|圖[0-9一二三四五六七八九十])'
          or coalesce(data ->> 'contentEn', '') ~* '\m(figure|diagram|graph|photograph|image)\s+(below|above)\M|shown in the (figure|diagram|graph|image)|in the (figure|diagram|graph) below|the (figure|diagram|graph) shows'
        )
      )
  ),
  ranked as (
    select
      *,
      row_number() over (
        partition by cooled, topic, difficulty
        order by md5(coalesce(p_seed, '') || ':' || id)
      ) as rn_diff,
      row_number() over (
        partition by cooled, type
        order by md5(coalesce(p_seed, '') || ':' || id)
      ) as rn_type
    from valid
  ),
  queued as (
    select
      *,
      case when coalesce(p_mixed, false) then rn_type
           else (rn_diff - 1) * 3 + case difficulty
                  when 'hard' then 0
                  when 'medium' then 1
                  else 2
                end
      end as queue_pos,
      case when coalesce(p_mixed, false) then
             (case type when 'mc' then 0 when 'text' then 1 else 2 end
              + (abs(hashtext(coalesce(p_seed, '') || ':start')) % 3)) % 3
           else 0
      end as type_rot
    from ranked
  ),
  picked as (
    select *
    from (
      select
        *,
        row_number() over (
          partition by cooled
          order by queue_pos, type_rot,
                   md5(coalesce(p_seed, '') || ':topic:' || topic)
        ) as sel_rank
      from queued
    ) s, params
    where s.sel_rank <= params.lim
    order by s.cooled asc, s.sel_rank asc
    limit (select lim from params)
  ),
  ordered as (
    select
      *,
      row_number() over (
        order by cooled asc,
                 case when coalesce(p_mixed, false) then sel_rank end asc,
                 case when coalesce(p_mixed, false) then null
                      else md5(coalesce(p_seed, '') || ':order:' || id)
                 end asc
      ) as sel_order
    from picked
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', r.id, 'subject', r.subject, 'topic', r.topic,
        'type', r.type, 'difficulty', r.difficulty,
        -- data 只回 normalizeBank 白名單欄位：生產 metadata
        -- （skill_target、parameterization 等）唔過海，payload 亦細啲。
        'data', coalesce((
          select jsonb_object_agg(kv.key, kv.value)
          from jsonb_each(r.data) kv
          where kv.key = any (array[
            'content', 'question', 'stem', 'contentEn', 'language', 'pair_id',
            'topicZh', 'topic_label', 'topicEn', 'framework', 'frameworkZh',
            'frameworkEn', 'frameworkEmoji', 'explanation', 'explanationEn',
            'referenceAnswer', 'reference_answer', 'referenceAnswerEn', 'answer',
            'markingScheme', 'markingCriteria', 'marking_criteria', 'marking_scheme',
            'markingSchemeEn', 'markingCriteriaEn', 'steps', 'solutionSteps',
            'required_steps', 'stepsEn', 'format', 'table', 'tableEn',
            'matching', 'matchingEn', 'cloze', 'clozeEn', 'trueFalse', 'trueFalseEn',
            'ordering', 'orderingEn', 'labelling', 'labellingEn',
            'noteTaking', 'noteTakingEn', 'drawing', 'drawingEn',
            'stimulus', 'stimulusEn', 'code', 'codeEn',
            'staffNotation', 'staffNotationEn', 'image', 'year', 'marks',
            'options', 'optionsEn', 'correctIndex', 'correct_index',
            'answerIndex', 'answer_index', 'correctAnswer', 'correct_answer',
            'optionNotes', 'expected_seconds', 'suggestedMinutes', 'timeMinutes',
            'difficulty', 'level'
          ])
        ), '{}'::jsonb),
        'sel', r.sel_order
      )
      order by r.sel_order, r.is_pair
    ),
    '[]'::jsonb
  )
  from (
    select o.sel_order, false as is_pair, o.id, o.subject, o.topic, o.type,
           o.difficulty, o.data
    from ordered o
    union all
    select o.sel_order, true as is_pair, e.id, e.subject, e.topic, e.type,
           e.difficulty, e.data
    from ordered o
    join public.questions e
      on e.id = o.id || '_en'
     and e.published is true
     and e.grade = 'A'
     and e.subject = p_db_subject
  ) r;
$$;

revoke all on function public.sample_practice_questions(
  text, text, text[], text, text[], integer, text, text[], text[], text[], text, boolean
) from public, anon, authenticated;
grant execute on function public.sample_practice_questions(
  text, text, text[], text, text[], integer, text, text[], text[], text[], text, boolean
) to service_role;

-- 按 id 批量攞題（續做上一節、收藏 bundle、判分）：只回指定 id 連英文
-- 配對行，data 同樣白名單。p_ids 上限由 server 夾（≤80），SQL 再夾 80。
create or replace function public.practice_questions_by_ids(
  p_db_subject text,
  p_ids text[],
  p_topic_prefix text default null,
  p_exclude_topic_prefixes text[] default '{}'::text[]
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with wanted as (
    select distinct on (base_id) base_id, pos
    from (
      select regexp_replace(x.id, '_en$', '') as base_id, x.pos
      from unnest(coalesce(p_ids, '{}'::text[])) with ordinality as x(id, pos)
      where x.pos <= 80
    ) w
    order by base_id, pos
  ),
  rows_found as (
    select w.pos as sel_order, (q.id like '%\_en') as is_pair,
           q.id, q.subject, q.topic, q.type, q.difficulty, q.data
    from wanted w
    join public.questions q
      on (q.id = w.base_id or q.id = w.base_id || '_en')
     and q.published is true
     and q.grade = 'A'
     and q.subject = p_db_subject
     and (p_topic_prefix is null or starts_with(q.topic, p_topic_prefix))
     and not exists (
       select 1
       from unnest(coalesce(p_exclude_topic_prefixes, '{}'::text[])) as x
       where starts_with(q.topic, x)
     )
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', r.id, 'subject', r.subject, 'topic', r.topic,
        'type', r.type, 'difficulty', r.difficulty,
        'data', coalesce((
          select jsonb_object_agg(kv.key, kv.value)
          from jsonb_each(r.data) kv
          where kv.key = any (array[
            'content', 'question', 'stem', 'contentEn', 'language', 'pair_id',
            'topicZh', 'topic_label', 'topicEn', 'framework', 'frameworkZh',
            'frameworkEn', 'frameworkEmoji', 'explanation', 'explanationEn',
            'referenceAnswer', 'reference_answer', 'referenceAnswerEn', 'answer',
            'markingScheme', 'markingCriteria', 'marking_criteria', 'marking_scheme',
            'markingSchemeEn', 'markingCriteriaEn', 'steps', 'solutionSteps',
            'required_steps', 'stepsEn', 'format', 'table', 'tableEn',
            'matching', 'matchingEn', 'cloze', 'clozeEn', 'trueFalse', 'trueFalseEn',
            'ordering', 'orderingEn', 'labelling', 'labellingEn',
            'noteTaking', 'noteTakingEn', 'drawing', 'drawingEn',
            'stimulus', 'stimulusEn', 'code', 'codeEn',
            'staffNotation', 'staffNotationEn', 'image', 'year', 'marks',
            'options', 'optionsEn', 'correctIndex', 'correct_index',
            'answerIndex', 'answer_index', 'correctAnswer', 'correct_answer',
            'optionNotes', 'expected_seconds', 'suggestedMinutes', 'timeMinutes',
            'difficulty', 'level'
          ])
        ), '{}'::jsonb),
        'sel', r.sel_order
      )
      order by r.sel_order, r.is_pair
    ),
    '[]'::jsonb
  )
  from rows_found r;
$$;

revoke all on function public.practice_questions_by_ids(text, text[], text, text[])
  from public, anon, authenticated;
grant execute on function public.practice_questions_by_ids(text, text[], text, text[])
  to service_role;

create or replace function public.live_bank_counts_v3(
  p_excluded_ids text[] default '{}'::text[],
  p_hidden_topics jsonb default '[]'::jsonb
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_array(g.subject, g.topic, g.total, g.mc, g.text, g.long,
                        g.easy, g.medium, g.hard)
      order by g.subject, g.topic
    ),
    '[]'::jsonb
  )
  from (
    select
      q.subject,
      q.topic,
      count(*)::int as total,
      count(*) filter (where q.type = 'mc')::int as mc,
      count(*) filter (where q.type = 'text')::int as text,
      count(*) filter (where q.type = 'long')::int as long,
      count(*) filter (where q.difficulty = 'easy')::int as easy,
      count(*) filter (where q.difficulty = 'medium')::int as medium,
      count(*) filter (where q.difficulty = 'hard')::int as hard
    from public.questions q
    where q.published is true
      and q.grade = 'A'
      and q.id not like '%\_en'
      and not (q.id = any (coalesce(p_excluded_ids, '{}'::text[])))
      and not exists (
        select 1
        from jsonb_array_elements(coalesce(p_hidden_topics, '[]'::jsonb)) h
        where h ->> 0 = q.subject and h ->> 1 = q.topic
      )
    group by q.subject, q.topic
  ) g;
$$;

revoke all on function public.live_bank_counts_v3(text[], jsonb)
  from public, anon, authenticated;
grant execute on function public.live_bank_counts_v3(text[], jsonb) to service_role;

create or replace function public.set_text_counts(
  p_patterns jsonb,
  p_excluded_ids text[] default '{}'::text[]
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with pats as (
    select elem ->> 'id' as id, elem ->> 'pattern' as pattern
    from jsonb_array_elements(coalesce(p_patterns, '[]'::jsonb)) elem
    where elem ->> 'id' is not null and elem ->> 'pattern' is not null
  ),
  base as (
    select
      q.type,
      coalesce(q.data ->> 'content', q.data ->> 'question', q.data ->> 'stem', '') as content
    from public.questions q
    where q.subject = 'chinese'
      and q.topic = 'reading_classical'
      and q.published is true
      and q.grade = 'A'
      and q.id not like '%\_en'
      and q.type in ('mc', 'text', 'long')
      and not (q.id = any (coalesce(p_excluded_ids, '{}'::text[])))
  ),
  per_text as (
    select
      p.id,
      count(b.*) filter (where b.type = 'mc')::int as mc,
      count(b.*) filter (where b.type = 'text')::int as text,
      count(b.*) filter (where b.type = 'long')::int as long,
      count(b.*)::int as total
    from pats p
    left join base b on b.content ~ p.pattern
    group by p.id
  ),
  unclassified as (
    select
      count(*) filter (where b.type = 'mc')::int as mc,
      count(*) filter (where b.type = 'text')::int as text,
      count(*) filter (where b.type = 'long')::int as long,
      count(*)::int as total
    from base b
    where not exists (select 1 from pats p where b.content ~ p.pattern)
  )
  select jsonb_build_object(
    'texts', coalesce((
      select jsonb_object_agg(
        t.id,
        jsonb_build_object('mc', t.mc, 'text', t.text, 'long', t.long, 'total', t.total)
      )
      from per_text t
    ), '{}'::jsonb),
    'topicTotal', (select count(*)::int from base),
    'unclassified', (
      select jsonb_build_object('mc', u.mc, 'text', u.text, 'long', u.long, 'total', u.total)
      from unclassified u
    )
  );
$$;

revoke all on function public.set_text_counts(jsonb, text[])
  from public, anon, authenticated;
grant execute on function public.set_text_counts(jsonb, text[]) to service_role;
