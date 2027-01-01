# Phase 1 漏斗事件（2027-01-01）

本輪跟已批准嘅「只修 UX + 最小新匿名事件」，但對齊 **而家** 嘅產品棧，唔重建 2026-10-31 清單入面已經過時嘅做法。

## 點解唔再開 `funnel_counts` 表

2026-12-21 起，創辦人已批准 Vercel Web Analytics 固定清單事件（`lib/attribution.ts`）。練習入口點擊已有 `practice_start_click` + placement。再開一張第一方表會：

- 重複收集同一類漏斗訊號
- 要新 migration、新 API、再 bump 私隱版本
- 撞「最小新事件」同成本死鎖

因此 Phase 1 **沿用現有聚合事件**，只加三個 placement：

| placement | 邊度 |
|-----------|------|
| `dashboard_next` | Dashboard「今日一件事」 |
| `start_nav` | 頂欄／漢堡「開始練習」、Dashboard 頂欄繼續 |
| `continue` | 首頁 ContinueCard |

屬性仍然只有科目、登入狀態類別、來源類別。唔記帳戶、答案、解析（43a）。

## 導航

- 「練習」tab 維持 `/subjects`（2026-12-23 五格 IA；`/start` 已改寫去首頁）
- 「開始練習」維持 `/#quick-start`
- Dashboard／空狀態下一步改用 `resolveNextStep()`：未完成 → 續做；否則最近科；否則快選

## 回滾

- UX／placement：git revert
- 無新 schema
- `PRACTICE_COUNTS_ENABLED` 同練習完成率計數不變

## 驗收

- 新用戶可由首頁快選入題
- Dashboard 有「今日一件事」，續做未完成節
- 無 subject／題庫失敗／空池有明確下一步
- `npm test`／lint／typecheck／build
