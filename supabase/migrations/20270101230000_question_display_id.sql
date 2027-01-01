-- 20270101230000_question_display_id.sql
-- 題目獨一無二編號（何善恒 Brian 2027-01-01 批准預覽部署）：
-- 格式 DLU-<科目代碼>-<六位數字>，中英一對共用一號，顯示喺題目右上角。
-- 編號永不更改、永不重用；下架題編號退役。新題由觸發器順序派號，
-- 英文配對行跟主行同號。編號唔含答案、難度或正確選項資料。

alter table public.questions add column if not exists display_id text;

create or replace function public.question_subject_code(p_subject text, p_topic text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_subject = 'math' and p_topic like 'm1\_%' then 'M1'
    when p_subject = 'math' and p_topic like 'm2\_%' then 'M2'
    else case p_subject
      when 'math' then 'MATH'
      when 'physics' then 'PHY'
      when 'chemistry' then 'CHEM'
      when 'biology' then 'BIO'
      when 'english' then 'ENG'
      when 'chinese' then 'CHI'
      when 'bafs' then 'BAFS'
      when 'ict' then 'ICT'
      when 'economics' then 'ECON'
      when 'citizenship' then 'CSD'
      when 'chinese_history' then 'CHIST'
      when 'history' then 'HIST'
      when 'geography' then 'GEOG'
      when 'chinese_literature' then 'CLIT'
      when 'literature_in_english' then 'ELIT'
      when 'ethics_and_religious_studies' then 'ERS'
      when 'tourism_and_hospitality' then 'THM'
      when 'health_management_and_social_care' then 'HMSC'
      when 'design_and_applied_technology' then 'DAT'
      when 'visual_arts' then 'VA'
      when 'music' then 'MUS'
      when 'physical_education' then 'PE'
      when 'technology_and_living' then 'TL'
      else upper(left(regexp_replace(p_subject, '[^a-z]', '', 'g'), 6))
    end
  end
$$;

-- 回填：按科目代碼分組、主行 id 順序派號；英文行跟主行。
with base as (
  select
    id,
    public.question_subject_code(subject, topic) as code,
    row_number() over (
      partition by public.question_subject_code(subject, topic)
      order by id
    ) as n
  from public.questions
  where id not like '%\_en'
),
assigned as (
  select id, 'DLU-' || code || '-' || lpad(n::text, 6, '0') as display_id
  from base
)
update public.questions q
set display_id = a.display_id
from assigned a
where q.display_id is null
  and regexp_replace(q.id, '_en$', '') = a.id;

-- 主行唯一；英文行同號所以唔入唯一索引。
create unique index if not exists questions_display_id_base_unique
  on public.questions (display_id)
  where id not like '%\_en';

create or replace function public.assign_question_display_id()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_code text;
  v_next integer;
  v_partner text;
begin
  if tg_op = 'UPDATE' then
    if old.display_id is not null and new.display_id is distinct from old.display_id then
      raise exception 'display_id is immutable';
    end if;
    return new;
  end if;
  if new.display_id is not null then
    return new;
  end if;
  -- 英文配對行跟主行；主行遲到時英文行先派號，主行之後跟返。
  select display_id into v_partner
  from public.questions
  where id = case
    when new.id like '%\_en' then regexp_replace(new.id, '_en$', '')
    else new.id || '_en'
  end;
  if v_partner is not null then
    new.display_id := v_partner;
    return new;
  end if;
  v_code := public.question_subject_code(new.subject, new.topic);
  perform pg_advisory_xact_lock(hashtext('display_id:' || v_code));
  select coalesce(max(substring(display_id from '([0-9]{6})$')::integer), 0) + 1
    into v_next
  from public.questions
  where display_id like 'DLU-' || v_code || '-%';
  new.display_id := 'DLU-' || v_code || '-' || lpad(v_next::text, 6, '0');
  return new;
end;
$$;

drop trigger if exists questions_display_id_guard on public.questions;
create trigger questions_display_id_guard
  before insert or update of display_id on public.questions
  for each row execute function public.assign_question_display_id();
