# 披露文案（定稿）

狀態：2026-11-27（香港時間）定稿。正本是 `lib/loop-engineering/disclosure.ts`。本頁收錄的句子必須與程式常數相同。預覽元件 `components/loop/LoopDisclosurePreview.tsx` 只讀這些常數，不另寫一套。

2026-12-03 起，`wiredToProductionUi` 為開啟。練習開始畫面與成績頁讀這份定稿。學生作答仍然不用作校準或 AI。難度不是已驗證的官方文憑試加百分之十。

## (a) 預測等級

出示位置：與預測等級同一個畫面，不可只放在別的頁。

預測等級是 DSE Level Up 的非官方平台估算，並不是香港考試及評核局的評級，也不能代替文憑試成績。每次出示預測等級，必須在同一個畫面標明這是非官方平台估算。

## (b) 題庫來源

本題庫由 DSE Level Up 自編，不是香港考試及評核局的試題，未經考評局許可或認可，亦未經 HKDSE 學科教師審核。

## (c) 難度

題目難度不是已驗證的官方文憑試難度，也不是已核實的「比文憑試難百分之十」。本平台沒有宣稱這些題目已達到該標準。

## 預覽題標示

未經 HKDSE 學科教師審核

## 掛接位置

2026-12-03 已掛上練習開始畫面或成績頁。元件是 `components/practice/StudentBankDisclosure.tsx`，只讀本檔對應的程式常數。

| 掛接點 | 元件 | 位置 |
|---|---|---|
| `app/result/ResultPageClient.tsx` | 預測等級披露 | 與預測等級同一個畫面，不可只放在別的頁 |
| `app/practice/` 的練習開始畫面 | 題庫來源、難度與預測等級披露 | 學生開始作答前能看見 |

可復用元件：`components/loop/LoopDisclosurePreview.tsx`。預覽路由 `/dev/loop-disclosure` 在 `VERCEL_ENV=production` 時回 404，所以不會出現在 dselevelup.com 或 www.dselevelup.com。沒有 `VERCEL_ENV` 而 `NODE_ENV=production` 時同樣 404。`VERCEL_ENV=preview` 可以顯示。

## API 句子

| 位置 | 現況 |
|---|---|
| `app/api/practice/grade/route.ts` 的 `predictionDisclaimer` | 讀本頁 (a) 的中文定稿 |
| `app/api/practice/session/route.ts` 的 `disclaimer` | 仍是較短的非官方練習卷句。學生畫面的定稿在練習頁與成績頁 |

## 學生作答

不啟用。不得把學生答案用於難度校準或 AI。真實學生實測的問卷在 `prompts/questionnaire-blocked.md`，狀態是「待批准」。
