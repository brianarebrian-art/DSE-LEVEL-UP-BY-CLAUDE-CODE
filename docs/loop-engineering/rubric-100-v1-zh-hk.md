# rubric-100-v1 操作評分規格

- 方法版本：`rubric-100-v1`
- 政策日期：2026-12-03
- 時區：Asia/Hong_Kong
- 狀態：**未經驗證、未經教師審核**。AI 評分可以使用，但必須如此標示。人類審核仍是把等級視為已驗證、可作上架依據的必要條件。
- 本輪只寫預覽產物。沒有合併上架、沒有部署、沒有執行 `sync-questions --push`、沒有套用生產 Supabase migration。
- `data/loop-engineering/first-pass-abc/` 是 `first-pass-abc-v1` 的歷史。那些 A／B／C 不是本方法的分數，不得用作上架依據。

重跑：`npm run loop:rubric-100-v1`

只核對：`npm run loop:rubric-100-v1 -- --check`

## 1. 創辦人決定（2026-12-03）

先用本標準重新評核全部現有題目。未用本方法評完的題目，暫時維持可練習。已確認並已收起的 8 條 C 級題繼續收起。本輪不改載入器。

後續若套用「只上架已驗證 A、B 留倉、新 C 收起」，可能大幅收窄學生練習池。屆時必須量化影響並停下來請創辦人另批。本預覽若發現大量 C 或沒有 A，只報告，不收窄上架。

## 2. 評分對象

與 `first-pass-abc-v1` 相同的在練定義：所有 `isActive` 科目經 `loadSubjectQuestions` 伺服器路徑取出，靜態題庫合併機器閘與實名批次，套用難度覆寫，**預設不套用 #259 全庫升級 overlay**（只在明確 `skipUpgradeOverlay: false` 時回滾套用），再以 `withoutWithheld` 只留下 `published`。不讀雲端鏡像。題數必須與 `TOTAL_QUESTIONS` 一致，id 必須與 `getSubjectQuestions` 一致。

必須包含 `#274` 的 200 條必修數學 week58 草稿（id 前綴 `loop-w58-`，來源 `math-week58-served`）。該批仍為未驗證草稿。

已確認 C 共 8 條，已從練習池收起，本方法只記錄、不重做收起：

| 科目 | id |
|---|---|
| math | `math_fl_ns04` |
| math | `mb_n1_5_2` |
| chinese | `zh_ch_106` |
| chinese | `zh_ch_110` |
| chinese | `zh_ch_112` |
| chinese | `zh_ch_120` |
| english | `en_gr_1` |
| english | `en_gr_2` |

收起原因碼仍是 `DUPLICATE_STEM`。還原走既有 `withdraw.mts --undo`，與本分級方法分離。

產物只准寫 id、科目、題型、課題代號、各維分數、總分、等級、原因碼、方法版本。禁止題幹、官方試卷原文或全庫匯出。

## 3. 100 分、等級、即時不合格

| 維度 | 滿分 | 未驗證上限 |
|---|---:|---:|
| 課程對應準確度 | 20 | 16 |
| 題目原創性與版權合規 | 20 | 16 |
| 邏輯與答案正確性 | 20 | 14 |
| 難度提升真實性 | 15 | 9 |
| 隨機化與防背題設計 | 10 | 10 |
| SEN 友善與情緒安全 | 5 | 5 |
| 用戶體驗與臨場感 | 5 | 5 |
| 數據可驗證性 | 5 | 5 |

未驗證上限合計 **80**，低於 A 的 86。教師審核為 false 時，機器不把未驗證分數標成已驗證 A。難度維度在未有已驗證官方對照前永遠 `unverified`，最高 9／15，即使其他維度已有教師審核也不升到 10–15。禁止虛構考評局統計，禁止聲稱已驗證 +10%。

等級：

- **A（86–100）**：接近大綱典型要求。日後通過人類驗證後，才可以提供給學生。
- **B（71–85）**：具升級潛力。驗證升至 A 之前，日後政策可以留倉，不在本輪隱藏。
- **C（≤70）**：過易、重複、超綱、答案有瑕或教學價值低。本輪只進候選清單，不收起。

剛好 70 分判 C，原因碼 `score_70_banded_as_C`。

即時不合格（`copyright`、`security`、`privacy`、`ambiguity`、`wrong_answer`）覆蓋數字總分，等級 = C。原因寫入 `immediateFailReasons`。安全、私隱或版權問題若要升級到 Security & Leakage 或 Copyright Register，不在本預覽改那些登記；本輪只記分。

## 4. 禁止整科預設 B

不得：

- 把 `first-pass-abc-v1` 的 A／B／C 當作本方法的分數或起始值。
- 使用 `pending_subject_baseline`。
- 因該科沒有數學基準剖面而把整題或整科預設為 B。
- 借用數學卷別剖面去判其他科。
- 在八維未齊時用中位分填進 71–85。

八維獨立計分。某維證據不足則該維 `null`，整題 `ungraded`（證據未完成，仍然可練習），除非已有即時不合格。有即時不合格時，即使其他維未齊，亦判 C，本輪仍不上架。

## 5. 八維怎麼取證

分數是該維滿分以內的整數。下面的整數是本倉庫的機器操作化，不是教師判斷，也不是官方統計。

### 5.1 課程對應（上限 16）

輸入是科目、課題代號，以及 `docs/topic-syllabus-map-2027.md`（2026-09-26 AI 對照，可能過時）。對照沒有該課題，或科目圖缺失：`null`，原因 `syllabus_topic_unmapped`。不得改成整科 B。

| 對照 | 分數 | 原因碼 |
|---|---:|---|
| 必修，且沒有數學超綱訊號 | 16 | `syllabus_topic_compulsory_unverified_depth` |
| 選修 | 12 | `syllabus_topic_elective` |
| 前備 | 10 | `syllabus_topic_prerequisite` |
| 部分 | 6 | `syllabus_topic_partial` |
| 未見，或必修數學課題為 calculus／differentiation／integration | 0 | `off_syllabus_topic` |

數學超綱代號只用於科目 `math`。M1／M2 的微分與積分若對照表寫必修，不套用這條。

### 5.2 原創與版權（上限 16）

機器做內部題幹指紋（中文 `content` 與英文 `contentEn` 分開）與明顯來源旗標。倉庫內沒有已確認侵權登記時，通過檢查記 16，原因 `machine_internal_check_no_register`。這不是版權覆核通過。

題幹指紋重複：0，`duplicate_stem`。標成官方試題或登記命中：0，並即時不合格 `copyright`。否定句（例如寫明不是考評局試題）不當成命中。

### 5.3 邏輯與答案（上限 14）

結構完整、答案索引有效、有解析或評分準則：14，`structure_complete_correctness_unverified`。這不是教師確認答案正確。

選擇題答案索引無效、選項重複、缺題幹、缺選項、書寫題缺參考答案、id 重複或題型不明：0，並即時不合格 `ambiguity`。只缺解析、但答案仍可批改：8，`missing_explanation`，不即時不合格。

正確答案是否為唯一最長選項，不在本維當成錯答。最長選項閘（`scripts/qbank/_gate.mjs` 的 `SHAPE_MARGIN_LIMIT = 6`）維持開啟，本方法不放寬。

### 5.4 難度提升真實性（上限 9，永遠未驗證）

不用題庫 `easy`／`medium`／`hard`，不用數學卷別剖面，不宣稱 +10%。只看題幹結構：

| 觀察 | 分數 |
|---|---:|
| 題幹缺失 | 不評 |
| 很長但沒有條件、分題或要求說明 | 2 |
| 短選擇題，沒有條件、分題或要求說明 | 3 |
| 有題幹，未見上述兩端 | 5 |
| 有條件或要求說明 | 6 |
| 至少兩個分題，或書寫題分數至少 5 | 7 |
| 至少兩個分題，並且有條件或要求說明 | 8 |
| 至少三個分題、要求說明，而且分數至少 8 | 9 |

原因碼 `structure_proxy_unverified_not_official_plus10`。短題幹界限是去掉空白後少於 48；過長界限是 1500。

### 5.5 隨機化（滿分 10）

練習路徑會洗牌選擇題的呈現順序（`lib/practice/publicQuestion.ts`）。在這條路徑仍在時：

| 觀察 | 分數 |
|---|---:|
| 選擇題，題幹固定，只靠呈現洗牌 | 6 |
| 書寫題，沒有選項可洗 | 5 |
| 每個選項都有按儲存索引寫的 optionNotes | 8 |
| 另有參數或變體欄位 | 在上面再加 1，最高 10 |
| 正確答案在中文或英文選項裡是唯一最長 | 不高於 3 |
| 解析或題幹以選項位置指答案 | 1 |

完全看不出選項順序政策，而且沒有上述訊號：不評，`option_order_policy_unknown`。位置指稱只計「第 N 個選項」「A 選項」「the second option」這類，不把數學式的「第二項」當成選項。

### 5.6 SEN（滿分 5）

有做窄範圍用語檢查，而且沒有命中、也沒有缺圖或替代文字：4，不是 5。缺圖或圖沒有替代文字：2。命中針對讀者的侮辱或自害用語：0，並即時不合格 `security`。沒有做檢查：不評。

### 5.7 用戶體驗（滿分 5）

題幹可讀、算式括號平衡、沒有缺圖：4。缺圖：1。算式 `$` 不平衡，或題幹短於 8 字：2。經濟與 BAFS 的 `$` 當貨幣，不計成壞掉的算式。複製官方卷面不在本維加分，走版權即時不合格。

### 5.8 數據可驗證性（滿分 5）

沒有官方統計聲稱，亦沒有偵測到自相矛盾：3。有數字但機器沒有重算，同樣 3，原因 `numbers_not_recomputed`，不給滿分。虛構考評局統計：0，並即時不合格 `wrong_answer`。題幹寫明兩個互相衝突的已知數：0，並即時不合格 `ambiguity`。題幹缺失：不評。

## 6. 機器例子（沒有題幹）

結構完整的選擇題、課題屬必修、沒有重複、沒有即時不合格、難度代理 5、隨機化 6、SEN 4、體驗 4、數據 3：

16 + 16 + 14 + 5 + 6 + 4 + 4 + 3 = **68**，等級 **C**。

同一題若有兩個分題而且要求說明，難度代理改為 8，總分 **71**，等級 **B**。

這是未驗證機器分。不是教師判斷，沒有收起，也沒有隱藏 B。

## 7. 上架隔離

1. 即時不合格則 `grade = C`，`appliedToStudentPool = false`。
2. 否則有任何維度未評，`grade = ungraded`，維持可練習。
3. 否則總分套用 86／71／70 邊界。
4. 新的 C 只寫入 `immediate-c-candidates.json`，不寫入 `withdrawn.json`。
5. 已確認的 8 條維持收起。
6. 人類審核前，A／B／C 都是未驗證。不得計入已完成或 Published。

若日後只上架已驗證 A，或把未驗證 B 留倉、未驗證 C 收起，練習池會收窄。實數見下方彙總與 `summary.json` 的 `poolImpact`。本輪停在報告。

## 8. 產出

| 路徑 | 內容 |
|---|---|
| `lib/loop-engineering/rubric-100-v1.ts` | 計分、上限、禁止預設 B |
| `scripts/loop-engineering/build-rubric-100-v1.mts` | 重跑與 `--check` |
| `data/loop-engineering/rubric-100-v1/summary.json` | 題數、分科、原因碼、未驗證旗標、池子影響 |
| `data/loop-engineering/rubric-100-v1/grades/<科目>.json` | 逐題分，無題幹 |
| `data/loop-engineering/rubric-100-v1/ungraded.json` | 證據未完成 |
| `data/loop-engineering/rubric-100-v1/immediate-c-candidates.json` | 新候選 C |
| `app/dev/rubric-100-grades/page.tsx` | 內部預覽 |

預覽頁在 `VERCEL_ENV=production` 回 404。沒有 `VERCEL_ENV` 而 `NODE_ENV=production` 也回 404。`VERCEL_ENV=preview` 不回 404。頁面引用 `lib/loop-engineering/disclosure.ts` 的既有句子，不改那些句子，不進入學生導航。

回滾：刪除上述分級產物即可。載入器不讀這些檔。

## 9. 本提交彙總

實數來自 `npm run loop:rubric-100-v1`，不是估算。

| 分級 | 題數 |
|---|---:|
| A | 0 |
| B | 547 |
| C | 26073 |
| 未評 | 0 |

在練題 26620。week58 草稿 200，其中機器分 B 4、C 196，全部未經驗證。已驗證且教師審核的 A 是 0。

最常見總分是 68（12294 條），亦即上一節的齊全必修選擇題。全部 B 都是 71 分。沒有即時不合格把整庫判 C；C 來自總分不超過 70。8152 條的正確答案在中文或英文選項裡是唯一最長，隨機化維度因此不高於 3。169 條題幹指紋重複。這些都沒有從練習池移除。

若日後只上架已驗證 A，練習池會由 26620 變為 0。若未驗證 B 留倉、未驗證 C 收起，而未驗證 A 亦不上架，剩下的未評題是 0。兩種做法都會收窄至沒有題可練。本輪停止，不改上架。
