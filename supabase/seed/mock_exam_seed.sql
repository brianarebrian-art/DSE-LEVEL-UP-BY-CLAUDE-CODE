-- Safe pilot fixtures only. Configurations are inactive until an authorized admin
-- verifies current HKEAA material, question rights and the approved live blueprint.
insert into public.mock_exam_subjects (id, code, name_zh, name_en, is_active)
values
  ('10000000-0000-4000-8000-000000000001', 'MATH_CORE', '數學（必修）', 'Mathematics Compulsory Part', false),
  ('10000000-0000-4000-8000-000000000002', 'ECON', '經濟', 'Economics', false)
on conflict (code) do update set name_zh = excluded.name_zh, name_en = excluded.name_en;

insert into public.mock_exam_papers
  (id, subject_id, paper_code, title_zh, framework_version, total_questions, duration_minutes, section_rules, is_active)
values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'MATH_CORE_P2', '數學（必修）卷二 MC 動態模擬卷', 'internal-test-2026-12-pending-official-check', 45, 75,
   '{"configuration_status":"產品自訂模擬卷設定／待核","official_alignment_verified":false,"sections":{"section_a":{"count":30,"difficulties":{"easy":9,"medium":15,"hard":6}},"section_b":{"count":15,"difficulties":{"easy":2,"medium":8,"hard":5}}}}'::jsonb, false),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'ECON_P1', '經濟卷一 MC 動態模擬卷', 'product-custom-pending-verification-2026-12', 40, 60,
   '{"configuration_status":"產品自訂模擬卷設定／待核","official_alignment_verified":false,"sections":{"other":{"count":40,"difficulties":{"easy":12,"medium":20,"hard":8}}}}'::jsonb, false)
on conflict (paper_code) do update set
  title_zh = excluded.title_zh,
  framework_version = excluded.framework_version,
  total_questions = excluded.total_questions,
  duration_minutes = excluded.duration_minutes,
  section_rules = excluded.section_rules,
  is_active = false;

insert into public.mock_exam_paper_versions (id, paper_id, version_label, rules_snapshot)
values
 ('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','v1-pending','{"total_questions":45,"duration_minutes":75,"official_alignment_verified":false}'::jsonb),
 ('30000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000002','v1-pending','{"total_questions":40,"duration_minutes":60,"official_alignment_verified":false}'::jsonb)
on conflict (paper_id, version_label) do nothing;

insert into public.mock_exam_topics (id, subject_id, code, name_zh, name_en)
values
 ('40000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','algebra','代數','Algebra'),
 ('40000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','geometry','幾何','Geometry'),
 ('40000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000002','supply_demand','供求','Supply and Demand'),
 ('40000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000002','market','市場','Markets')
on conflict (subject_id, code) do update set name_zh = excluded.name_zh, name_en = excluded.name_en;

-- Original synthetic examples for plumbing tests only, never eligible for live papers.
insert into public.mock_exam_questions
  (id, subject_id, paper_code, topic_id, section, difficulty, score, question_version,
   question_text, question_format, explanation, rights_status, review_status, is_active)
values
 ('50000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','MATH_CORE_P2','40000000-0000-4000-8000-000000000001','section_a','easy',1,1,
  '範例（非正式題目）：若 x + 3 = 7，則 x 等於多少？','text','以等式兩邊同減 3，得 x = 4。','original','draft',false),
 ('50000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002','ECON_P1','40000000-0000-4000-8000-000000000003','other','easy',1,1,
  '範例（非正式題目）：在其他條件不變下，某商品需求增加通常會令均衡價格如何變化？','text','需求曲線右移時，均衡價格一般上升；此例僅示範資料結構。','original','draft',false)
on conflict (id) do nothing;

insert into public.mock_exam_question_options
 (question_id, question_version, option_id, option_label_original, option_text, is_correct)
values
 ('50000000-0000-4000-8000-000000000001',1,'math-demo-opt-a','A','2',false),
 ('50000000-0000-4000-8000-000000000001',1,'math-demo-opt-b','B','3',false),
 ('50000000-0000-4000-8000-000000000001',1,'math-demo-opt-c','C','4',true),
 ('50000000-0000-4000-8000-000000000001',1,'math-demo-opt-d','D','5',false),
 ('50000000-0000-4000-8000-000000000002',1,'econ-demo-opt-a','A','下降',false),
 ('50000000-0000-4000-8000-000000000002',1,'econ-demo-opt-b','B','上升',true),
 ('50000000-0000-4000-8000-000000000002',1,'econ-demo-opt-c','C','不變',false),
 ('50000000-0000-4000-8000-000000000002',1,'econ-demo-opt-d','D','必定為零',false)
on conflict (question_id, question_version, option_id) do update set
 option_label_original = excluded.option_label_original,
 option_text = excluded.option_text,
 is_correct = excluded.is_correct;
