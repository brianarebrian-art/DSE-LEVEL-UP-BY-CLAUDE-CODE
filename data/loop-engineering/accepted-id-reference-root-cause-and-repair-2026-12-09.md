# 2,967 條 accepted ID reference 根因分析及修復方案

## 結論

2,967 條 accepted reference 不是單一「題目遺失」問題，而是 workflow 結果 schema 不一致：`acceptedItems[]` 在部分 round 只保存 slot／ID，完整題目留在同一檔案的 `items[]`；另一部分 round 的完整 item 沒有 `status: accepted`；round 13 更把答案放在巢狀 `question.answer`，令下游 audit 讀不到答案欄位。

所有 reference 目前只可留在 evidence quarantine。修復前不得寫入 `public.questions`，不得更新 `published=true`，亦不得將 `acceptedItems[]` 的數量當成正式可發布題數。

## 實際分布

| 分類 | 數量 | 判斷 |
|---|---:|---|
| accepted reference 總數 | 2,967 | `acceptedItems[]` 不是統一的完整題目 schema |
| 可用 slot／ID 對回同一 round `items[]` | 2,967 | 沒有 unmatched reference；具備機械回填路徑 |
| 完整題面及答案可直接讀取 | 1,121 | 仍要重新跑正式 hard gates、duplicate gate 及 release audit |
| 完整題面存在，但 item 沒有 `status: accepted` | 1,800 | `acceptedItems[]` 可作來源宣告，但必須產生明確 provenance，不可猜測 status |
| round 13 答案藏於 `question.answer` | 46 | 可透過 schema normalization 回填；回填前不得發布 |

1,121 + 1,800 + 46 = 2,967。上述分類按目前 JSON 實際欄位統計，不代表任何一條已通過正式發布閘門。

受影響的 round 是：13、17、18、44、45、57、58、80、89、90、96、97、104、107、113、114、120、122、123、125。Round 17、18、44、57、80、104、107、113、114 主要屬於完整 item 存在但缺 `status`；round 13 屬於巢狀欄位 schema；round 45、58、89、90、96、97、120、122、123、125 多數可以直接由 slot 對回完整 item。

## 根因

### 1. accepted manifest 與題目 payload 被分開保存

部分 workflow 把 `acceptedItems[]` 當成 accepted ID manifest，只保存 slot 或 ID；完整題面、答案、報告證據則放在 `items[]`。下游若只讀 `acceptedItems[]`，就會得到 ID 而不是題目。

**影響：** accepted 數量被高估，release loader 無法取得題面；若直接轉 Supabase，會形成空題、缺答案或錯誤 mapping。

### 2. accepted reference 與 item status 沒有一致契約

1,800 條 reference 對應的 `items[]` 有題目、答案、報告欄位及 A 級，但 item 沒有 `status: accepted`。這屬於 provenance 欄位缺失，不可以由程式自行補寫成原始事實。

**影響：** audit 無法分辨「accepted manifest 的正式判斷」與「只生成但未接受的 item」。如果盲目補 status，會繞過 workflow 的原始決策紀錄。

### 3. 題目欄位 schema 漂移

round 13 的題面放在 `question` object；答案、分值及 marking scheme 亦在巢狀 object 內。現有 audit 只檢查 top-level `question`、`answer` 或 `correctAnswer`，因此將可讀答案錯判為缺答案。

**影響：** 同一題在不同 round 的 loader 行為不同；validator 可能漏驗答案、分值、卷別或評分準則。

### 4. 生成結果未先經主線 canonicalization

workflow 直接把不同子任務的輸出匯入結果檔，未在主線統一欄位名稱、status、answer shape、question type、report evidence 及 hard-gate representation。這是流程設計問題，不是單純 JSON 格式問題。

## 修復方案

### Phase 0：立即隔離

1. 將 2,967 條標記為 `reference_recovery_pending`。
2. 禁止這批題目進入 `public.questions`。
3. 禁止設定 `published=true`。
4. 不刪除原始 workflow JSON；保留作 raw evidence。

### Phase 1：建立 canonicalizer

逐條以 `acceptedItems[]` 的 reference 對應同 round `items[]` 的 `slot` 或 `id`。只接受唯一精確匹配；沒有匹配、出現多個匹配或 slot 跨 round 匹配，立即 Quarantined。

canonical record 必須包含：

- `sourceRunId`、`sourceRound`、`sourceFileSha256`
- `sourceReference`、`slot`
- `questionText`
- `options` 或 `responseType`
- `answer`
- `explanation` 或 `markScheme`
- `subject`、`topicId`、`questionType`
- `reportSubject`、`reportPaper`、`reportQuestionType`、`reportSkill`、`reportPages`
- `score`、`qualityGrade`
- `sourceStatus`、`derivedStatus`
- `hardGates`、`evidence`

所有巢狀答案先轉到 canonical `answer`，但要保留 `rawItem` hash 及原始路徑，例如 `question.answer`。不可覆寫 raw evidence。

### Phase 2：重建 provenance，不猜測

對 1,800 條缺 `status` 的 item，只有在以下兩個條件同時成立時，才可寫入 `derivedStatus=accepted_by_manifest`：

- reference 在該檔案 `acceptedItems[]` 出現；
- reference 唯一對應該 round 的 item slot／ID。

不得把 `derivedStatus` 改名成原始 `status: accepted`。這樣可以保留「workflow manifest 接受」與「item 本身漏寫 status」的差異。

### Phase 3：重新跑正式 gates

Canonicalization 完成後，所有 2,967 條重新跑完整檢查：

1. 研究報告卷別、題型、能力及頁碼 hard gate。
2. 答案正確性、唯一答案、資料充分及 marking scheme。
3. A/B/C 評分規則，A 仍須 86–100。
4. 題面及答案 deterministic duplicate gate。
5. repository duplicate、live-bank similarity、topic 及 answer-shape gate。
6. 版權、敏感資料、SEN／公平性及格式檢查。
7. 只保留正式 release audit 可追溯的題目。

任何一項 fail 都輸出 `Quarantined` 或 `Needs Revision`，不可因原始 reference 已列入 accepted 就自動放行。

### Phase 4：寫入 Supabase 的條件

只有 canonical record 完成以上 gates，並通過主線 release manifest，才可寫入 `public.questions`。寫入時必須保存 `pipeline_version`、`source_round`、`source_slot`、`qualityGrade` 及 evidence hash。先以 transaction 或 staging 匯入，再做 count、schema、duplicate、published 狀態及 rollback 檢查。

## 必須修正的 workflow contract

所有新 round 必須只接受一種輸出契約：

- `items[]`：每項必須是完整題目 object，不得是 ID。
- `acceptedItems[]`：每項必須是完整題目 object，或明確宣告為 `acceptedSlots[]`；兩者不可混用。
- `status`：每個 item 必須明確為 `accepted`、`rejected`、`error` 或 `quarantined`。
- `answer`：必須是 canonical top-level 欄位；巢狀答案只可作 raw input。
- `hardGates`：統一為結構化 pass/fail object，不能混用空 list、布林 dictionary 及字串 list。
- `reportPages`：不得使用 `TO_BE_MAPPED`、空值或猜測頁碼通過 accepted。
- 結果檔必須自帶 `schemaVersion`、`sourceManifestSha256`、`acceptedCount`、`rejectedCount` 及 `contentObjectCount`。

## 驗收標準

修復成功前，audit 必須同時達到：

- accepted reference 2,967 條全部有唯一 source item；
- canonical 題目 object 數量與 accepted manifest 一致；
- 零 missing question、answer、report alignment 或 provenance；
- `derivedStatus` 與原始 `status` 分開保存；
- duplicate question hash 為零；
- hard-gate fail 為零；
- 未通過 release audit 的題目數可逐條列出；
- Supabase 寫入前有 checkpoint、manifest hash 及 rollback evidence。

目前只完成診斷，未完成 canonicalization、重新驗證或 Supabase release。