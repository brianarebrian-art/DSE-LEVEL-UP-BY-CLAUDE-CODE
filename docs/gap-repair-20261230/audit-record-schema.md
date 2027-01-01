# Audit-record schema (interface contract with the Muse audit)

One record per paired question. Chinese and English versions are both covered on the same record (`pair_id`).

Code types: `lib/gap-repair/taxonomy.ts`, `lib/gap-repair/audit-record.ts`  
Validator: `lib/gap-repair/validate-audit-record.ts`

Muse audit output should land as JSON or JSONL of this shape under a path the owner names later, for example `docs/gap-repair-20261230/muse-audit/` (not created in this scaffolding). If Muse later ships a conflicting schema, record the conflict in `docs/gap-repair-20261230/report.md`. Do not silently change either side.

## Required fields

| Field | Type | Notes |
|---|---|---|
| `question_id` | string | Stable id of this language version or the pair's primary id |
| `pair_id` | string | Shared by the Chinese and English versions |
| `subject` | string | Subject slug |
| `topic` | string | Topic id |
| `paper` | string | Paper label |
| `component` | string | Component label |
| `section` | string | Section label; use `none` if the paper has no section |
| `task_form` | vocabulary | See below |
| `material_type` | vocabulary | See below |
| `compulsory_optional` | `compulsory` \| `optional` | |
| `elective_path` | string \| null | Path id, or null if not on an elective path |
| `item_set_id` | string \| null | Shared stimulus / set id |
| `subpart_count` | integer ≥ 1 | |
| `marks` | number > 0 | |
| `suggested_time_seconds` | integer ≥ 0 \| null | null = unknown |
| `official_weighting` | number \| null | Percent of subject; null = unknown. Never invent. |
| `material_dependency` | vocabulary | |
| `modality` | vocabulary | |
| `concept_diagnosis_only` | boolean | MC kept only to diagnose concepts where the official form is not MC |
| `conclusion` | vocabulary | |
| `findings` | string[] | Neutral wording. Must never contain the answer or the correct option. |
| `language_pair` | object | `{ zh: VersionSlice, en: VersionSlice }` covering both versions |

### `language_pair` slice

Each of `zh` and `en` carries: `question_id`, `task_form`, `marks`, `material_type`, `figure` (`{ present, alt }` or null).

## Controlled vocabulary

**task_form:** `multiple_choice`, `short_answer`, `structured`, `data_response`, `case`, `source_analysis`, `essay`, `writing`, `unseen_text_analysis`, `proof`, `full_working`, `listening`, `speaking`, `performance`, `creation`, `portfolio`, `fieldwork`, `project`, `practical`

**material_type:** `none`, `passage`, `data_table`, `graph`, `map`, `photo`, `artwork`, `score`, `audio`, `financial_statement`, `program_code`, `apparatus_diagram`, `other` (requires `material_type_note`)

**material_dependency:** `text_sufficient`, `figure_required`, `figure_enhancing`

**modality:** `written`, `listening`, `speaking`, `performance`, `creation`, `portfolio`, `fieldwork`, `project`, `practical`

**conclusion:** `pass`, `missing_label`, `wrong_label`, `true_form_gap`, `content_repair`, `immediate_fail`

## Validation rejects

1. Unknown vocabulary
2. Missing required fields
3. Answer tokens in metadata (`findings` and other metadata strings)
4. `figure_required` with no figure or no alt text
5. Bilingual pair mismatch in `task_form` or `marks`

## Student display rule

Audit metadata, findings, and conclusions are never shown to students. Students may see a task-form label and, where true, a concept-diagnosis label.
