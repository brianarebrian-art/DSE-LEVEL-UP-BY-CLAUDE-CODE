# DSE Level Up 題庫自我審查 pilot 報告

## 結論

本次 pilot 使用正式學生題庫的 20 條跨科 MC 題，來源是 `loadSubjectQuestions(skipUpgradeOverlay=true)`。結果未達自動發布條件，沒有題目寫入 `data/questions`、Supabase 或 live bank。

第二輪有 18 條完整輸出，全部取得 95–98 分，平均 96.67 分，並通過本次程式化 hard gates。另有 2 條沒有形成可解析的 JSON：English 題輸出為空，CSD 題輸出被截斷。有效率是 90%，不是 100%。

18 條「eligible」只代表通過本 pilot 的模型自評及格式閘。它們尚未完成正式題目 ID、已註冊 `topicId` 映射、repository `_gate.mjs`、全站去重、版權 provenance、build、Supabase release target mapping。全部題目仍停留在研究 draft。

## 執行設定

- 模型：`gpt-6-luna`
- 輸出：strict JSON schema
- 每題獨立呼叫，並行度 4
- 題目數：20
- 評分：課程對應 20、原創及版權 20、邏輯正確 20、難度真實性 15、隨機化及防背題 10、SEN 及情緒安全 5、用戶體驗 5、可驗證性 5
- 硬閘：答案唯一、課程範圍、版權安全、無歧義、安全及私隱、四選項有效、學術正確性
- 發布操作：沒有執行

## 結果

| 狀態 | 數量 | 判定 |
|---|---:|---|
| 完整 JSON、95 分或以上、hard gates 全過 | 18 | 只可進入下一個 structural gate |
| 輸出錯誤 | 2 | 直接阻塞，不得猜測或補寫 |
| 自動發布 | 0 | 正確決定 |

有效 18 條的分數分布是 95–98 分。分數是模型自評，未經獨立第二評審，因此不等於學術驗證完成。

兩條錯誤如下：

- English：模型輸出為空，沒有可審內容。
- CSD：輸出 JSON 未完整結束，無法解析。

## 錯誤重試結果

已按規則只重試 English 和 CSD，各一次。English 再次輸出不完整 JSON，維持 `ERROR`。CSD 產生完整題目，但總分只有 94，雖然模型標記 PASS，流水線按 95 分硬閘將它標記為 `REJECTED`。重試沒有增加任何可發布題目。

## Structural gate 結果

將 18 條第二輪 eligible draft 轉成 repository gate 格式後，只有 13 條通過，7 條退回。退回原因包括三條 topic 無法對應已註冊課題、經濟科題目使用未轉義貨幣 `$`、科技科正解比干擾項長 8 個視覺字，以及 English 和 CSD 沒有有效模型輸出。

13 條通過 structural gate 仍然只是 `eligible-for-independent-validation`。它們尚未寫入任何正式 bank，亦未進入 auto-promote。Structural gate 只證明格式、topic、術語及答案形狀符合 repository 客觀規則，不取代獨立學術驗證、版權 provenance 或全量 build／QA。

定向修正 7 條退回題後，再有 6 條通過 structural gate。最後一條 English 題透過封閉 topic 清單改為已註冊 `grammar`，因此 pilot 最終達到 20/20 structural pass。

Live-bank similarity dry-run 首輪為 19/20。M2 題目與現有題幹命中 92% 相似度，已退回重寫。重寫後改變函數結構及作答要求，重新通過 structural gate，並在第二次 dry-run 收 1、踢 0。Pilot 最終是 20/20 通過 live-bank dry-run；整個過程沒有寫入 bank。

第一次 dry-run 暴露 `auto-promote.mts` 的 ESM/CJS named-import 問題。已用 repository 現有的 `createRequire` pattern 修正，修正後才取得有效 similarity 結果。

第一輪曾出現 14 條 JSON 截斷錯誤。將 evidence 壓縮並把 output cap 提至 2200 後，錯誤降至 2 條。這證明主要工程問題是輸出可靠性，仍未達全量批次可接受的零錯誤標準。

## 發布前仍未完成的閘

1. 將每條 draft 轉換成唯一、穩定、不可碰撞的正式 ID。
2. 將模型輸出的 topic 轉成該科已註冊的 `topicId`，並拒絕孤兒課題。
3. 以 `_gate.mjs` 驗證四個相異選項、答案索引、術語紅線、LaTeX、貨幣符號及答案形狀。
4. 與完整 live bank 做題幹及正解相似度檢查，並保存被比較的對象及分數。
5. 保存來源 manifest、模型版本、prompt hash、input hash、output hash 及時間戳。
6. 完成課程對應和答案正確性的第二個獨立驗證器。單一模型自評不能作為唯一學術證據。
7. 通過 `npm run qa`、`npm test`、`typecheck`、`secret:scan`、build 及 release target mapping。
8. 解決現有 QA 的兩個 integration blocker，以及測試內兩個 stale UX assertions。

## 下一輪准入規則

下一輪只重試 English 和 CSD 的錯誤項，並加入 JSON parse retry；重試上限為每題一次。重試仍失敗就標記 `ERROR`，不補寫、不進 draft。

對 18 條有效 draft，先執行 structural conversion 和 `_gate.mjs`。任何 topic mapping、去重、選項形狀或安全閘失敗都退回。通過 structural gate 的題目仍只屬 `eligible-for-independent-validation`，不直接發布。

只有當 pilot 的輸出錯誤率降至 0%，所有題目完成 structural gate，並通過 build、QA、測試、provenance 和 release target mapping，才可以討論擴大批次。即使如此，先跑 50 題，不直接跑 26,620 題。

目前 20 題仍未達發布資格。下一道閘是獨立答案／課程核驗、版權 provenance evidence、全站 build 及 release target mapping。`auto-promote --dry` 通過只表示客觀機器閘及 live-bank 相似度沒有阻塞，不表示學術正確已完成。

## 檔案證據

- Pilot 輸入：[pilot-input-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-input-2026-12-09.json)
- 第二輪結果：[pilot-results-v2-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-results-v2-2026-12-09.json)
- 第一輪結果：[pilot-results-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-results-2026-12-09.json)
- 3 題 smoke：[pilot-smoke-results-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-smoke-results-2026-12-09.json)
- 錯誤重試輸入：[pilot-retry-input-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-retry-input-2026-12-09.json)
- 錯誤重試結果：[pilot-retry-results-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-retry-results-2026-12-09.json)
- Pilot 產生器：[create-self-review-pilot.mts](/home/ubuntu/work-dse-level-up-pipeline/scripts/qbank/pipeline/create-self-review-pilot.mts)
- Pilot 執行器：[run-self-review-pilot.mjs](/home/ubuntu/work-dse-level-up-pipeline/scripts/qbank/pipeline/run-self-review-pilot.mjs)
- Structural gate 結果：[pilot-structural-gate-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-structural-gate-2026-12-09.json)
- 20 題整合結果：[pilot-consolidated-20-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-consolidated-20-2026-12-09.json)
- Live similarity dry-run log：[pilot-live-dedup-2026-12-09.log](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-live-dedup-2026-12-09.log)
- Structural retry gate：[pilot-structural-retry-gate-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-structural-retry-gate-2026-12-09.json)
- Final retry gate：[pilot-final-retry-gate-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-final-retry-gate-2026-12-09.json)
- Last English retry gate：[pilot-last-retry-gate-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-last-retry-gate-2026-12-09.json)
- M2 dedup retry gate：[pilot-m2-dedup-retry-gate-2026-12-09.json](/home/ubuntu/work-dse-level-up-pipeline/data/loop-engineering/pilot-m2-dedup-retry-gate-2026-12-09.json)
