-- 20261212153000_questions_catalog_indexes.sql
-- 為公開題池查詢（published = true AND grade = 'A'）建立複合部分索引，
-- 避免 /api/practice/catalog 冷啟動分頁 ORDER BY id ASC 全表掃描及 OFFSET 退化。
-- 注意：Supabase migration 在 transaction 內執行，故不使用 CONCURRENTLY。

CREATE INDEX IF NOT EXISTS questions_published_a_subject_id_idx
  ON public.questions (subject, id)
  WHERE published = true AND grade = 'A';

CREATE INDEX IF NOT EXISTS questions_published_a_subject_topic_id_idx
  ON public.questions (subject, topic, id)
  WHERE published = true AND grade = 'A';
