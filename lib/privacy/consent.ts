// 私隱政策同意 —— 版本、文案摘要、client 端狀態。
//
// ══ 設計判斷（2026-09-09，Phase 2；Phase 1 報告見 docs/PHASE1-privacy-consent-gate.md）══
//
// 【選項 B】唔同意 ≠ 用唔到網站。
// 同意書真正授權嘅係「你嘅資料離唔離開部機」，唔係「你用唔用得呢個網站」。
// 全站唔使登入都做得晒所有題目（憲章 §3 全部功能免費、無門檻），所以將同意
// 同「用唔用得」綁埋，會喺 sign-in 頁豎一道牆，趕走最需要幫嘅嗰批學生。
//
// 實作上呢點靠一個位成立：SyncProvider 只喺 `consent === 'granted'` 先同步。
// 唔同意 → localStorage 一個字都冇少，練習、雷達圖、SEN 設定全部照行。
//
// 【POLICY_VERSION 係全份設計最重要嗰樣嘢】
// 冇版本號，同意紀錄就淨係證明到「佢撳過個掣」，證明唔到佢究竟同意咗乜。
// 文案改咗而版本號冇 bump，舊紀錄會靜靜哋扮成「佢同意過新版」。
// 呢個判斷同已剷走嗰張 `consent_logs`（0013_plus_payment.sql 檔頭）一模一樣 ——
// 嗰啲理由今日一樣成立，所以照抄。
// 迴歸鎖：lib/__tests__/privacy-consent.test.mts 會 hash 私隱頁文案，
// 改咗而版本號冇 bump 就 fail build。

/**
 * 私隱政策版本。**改 /privacy 文案就要 bump 呢個。**
 *
 * v1 —— 2026-09-09 首版。內容基準：2026-09-08 §16.E 修訂之後嘅 /privacy，
 * 即係已經包含「未完成嗰節連你揀咗邊個選項」同「錯因自診」會上雲。
 *
 * v2 —— 2026-09-11。新增一項上傳：【你開過 app 嘅日期】（一日一行，
 * migration 0018 重建嘅 user_sessions）。同時明文寫低「未登入唔會記錄你嚟過」。
 *
 * ⚠️ 呢次一定要 bump，唔可以只更新指紋：新增咗一個【採集類別】，
 * 而唔係執錯字。一個喺 v1 撳過同意嘅學生，從來冇見過「會記低你開過 app 嘅日期」
 * 呢句 —— 攞佢張舊同意書去蓋新採集，就係本檔頭講嗰個「舊紀錄靜靜哋扮成同意咗新版」。
 *
 * 2026-10-02.v1 —— 刪走「心情記錄」：練習頁心情小卡已刪（創辦人 2026-10-02 決定，
 * 憲章 §7.2.1），網站唔再記錄心情。只係少收一樣嘢，冇新增採集；
 * 創辦人揀咗照規矩 bump，令登入學生睇過新版先再同意。
 *
 * 2026-10-02.v2 —— 新增一項：Vercel Web Analytics（網站整體瀏覽量，唔用 cookie）。
 * 創辦人 2026-10-02 決定安裝。屬新增採集類別，所以一定要 bump。
 *
 * 2026-10-04.v1 —— 新增一項：題目問題報告（題號、問題類別、介面語言、時間；
 * 不記帳戶、IP、裝置）。審計 #7，創辦人 2026-10-04 回覆「a」。屬新增採集類別，所以 bump。
 *
 * 2026-10-04.v2 —— 逐句對住代碼同資料庫重新核實（審計 #8，創辦人回覆 1a）：
 * 核實日期改為 2026-10-04；同步設定刪去已不同步的「平靜鎖」；「開過 app 的日期」
 * 寫明亦記錄當日首次開啟時間（user_sessions.first_seen）；打氣牆資料的實際刪除日期
 * （2026-09-09）；刪帳號涉及的表由 7 改為 5。練習答錯的題重新記錄（不問錯因，創辦人回覆 7a），
 * 錯題紀錄的說明跟住改。並會加入完卷意見問卷（創辦人回覆 5a）。
 *
 * 2026-10-08.v1 —— 新增「數練習次數」：每日每科練習開始及完成的總數（不記帳戶、IP、裝置、
 * 時間、題目或答案；migration 0023）。創辦人 2026-10-08 回覆 40a、42a（按現有規則 bump，
 * 登入學生會再見一次同意視窗）、43a（不數打開解析）。屬新增採集類別，所以 bump。
 *
 * 2026-10-22.v1 —— 新增 Sentry 錯誤監察披露（非分析、不開 Session Replay、預設不送姓名／電郵）。
 * 屬新增第三方錯誤遙測類別，所以 bump；登入學生會再見一次同意視窗。
 *
 * 2026-10-23.v1 —— 私隱頁加一條去使用條款的連結。沒有新增採集類別。
 * 指紋閘要求文案一改就 bump，所以登入學生會再見一次同意視窗。
 *
 * 2026-10-29.v1 —— Speed Insights／安全日誌披露與 G-A3 登入文案對齊私隱頁。
 * 指紋閘要求文案一改就 bump；登入學生會再見一次同意視窗。
 *
 * 2026-11-06.v1 —— 新增「匿名意見」：/feedback 自願送出嘅情景選擇同短句
 * （general_feedback.payload；不記帳戶、電郵、IP）。屬新增採集類別，所以 bump。
 *
 * 2026-11-20.v1 —— 「數練習次數」改為只喺已登入時送出（未登入唔打 practice-count，
 * 慳 Fluid Active CPU）；表內仍只存日／科聚合、唔記帳戶。屬採集範圍收窄＋文案改，
 * 指紋閘要求 bump。
 *
 * 2026-11-20.v2 —— 再收窄：未登入唔再寫入題目問題報告、完卷兩條問題、匿名意見。
 * 登入後保存嘅列仍然唔記帳戶、電郵、IP。冇新增欄位。指紋閘要求 bump。
 *
 * 2026-12-11.v1 —— 私隱頁文案修訂（登入／收費講法矛盾修正）。指紋閘要求 bump，
 * 登入學生會再見一次同意視窗。
 *
 * 2026-12-14.v2 —— 列印卷收費日期改為 2026 年 12 月 15 日開始。
 * 指紋閘要求 bump，登入學生會再見一次同意視窗。
 *
 * 2026-12-16.v1 —— D12：跨境處理明示（東京／海外供應商）＋家長同意
 * 紀錄（只存聲明版本同確認時間）。屬披露範圍修訂，指紋閘要求 bump。
 *
 * 2026-12-20.v1 —— 雲端同步三批（何善恒 Brian 批准 B）：新增考試日選擇
 * （含出發／目的地名同備忘文字）、筆記收藏、主題／語言／計時／音效／
 * 安靜模式／休息日／複習完成等偏好，同埋學生文字：寫作草稿、邏輯日誌
 * 備註，會存 server 作跨裝置同步。屬新增採集類別，一定要 bump：
 * 未同意新版之前，SyncProvider 唔會上傳任何舊草稿／日誌。
 *
 * 2026-12-21.v1 —— 聚合量度擴充（何善恒 Brian 批准 A 量度優先）：
 * Vercel Web Analytics 新增固定清單事件（練習開始／答題序／完成／
 * 明確離開、登入提示出現／明確次要行動擱置），只帶入口位置、科目、
 * 形式、登入狀態類別同即時 referrer 來源類別，唔儲存 referrer，
 * 唔記答案或付款；分享連結停用 UTM。屬新增採集類別，所以 bump。
 *
 * 2026-12-22.v1 —— 方案 B cohort 量度（何善恒 Brian 批准整預覽）：
 * 新增雜湊代碼、首次開始／完成完整練習日期、7 日內有冇再練習，
 * 保留最多 30 日。屬新增個人資料採集類別，一定要 bump 同重新同意；
 * 未同意現行版本之前，server 唔寫 cohort。
 *
 * 2026-12-30.v1 —— 免費試入口量度（何善恒 Brian 批准部署最小改動包）：
 * Vercel Web Analytics 固定清單新增 print_entry_click，只帶入口位置、
 * 科目、登入狀態類別同即時 referrer 來源類別，唔記帳戶、答案或付款。
 * 屬新增採集類別，所以 bump 同重新同意。
 *
 * 2026-12-30.v2 —— 我的列印卷歷史（何善恒 Brian 批准真歷史表）：
 * 生成列印卷後存卷號、規格、題目快照同生成時間入帳戶，關頁再入
 * 搵得返。未同意現行版本唔寫歷史，生成照常。屬新增採集類別，bump。
 *
 * 2027-01-01.v1 —— 匿名意見披露補上可以留空嘅「舒服唔舒服」同「口碑」。
 * 仍然要登入先保存，唔記帳戶、電郵、IP，亦唔記分數。披露文案改咗，所以 bump。
 */
export const POLICY_VERSION = '2027-01-01.v1'

/** 同意狀態。`unknown` = 未問過或者查緊。 */
export type ConsentState = 'unknown' | 'granted' | 'declined'

/**
 * 同意書要答嘅三條問題。
 *
 * 用戶群係 12–18 歲 —— 唔可以係一幅法律 wall of text。每條一句講完。
 * 完整條文喺 /privacy，呢度係摘要，兩邊唔可以講唔同嘢。
 */
export interface ConsentPoint {
  zh: string
  en: string
}

export const CONSENT_POINTS: { q: ConsentPoint; a: ConsentPoint }[] = [
  {
    q: { zh: '我哋會攞你啲咩？', en: 'What do we take?' },
    a: {
      zh: '你嘅練習進度、逐個課題嘅答對率、未做完嗰份卷（連你每題揀咗邊個選項）、你答錯嘅題（連你揀嘅選項同正解）、你揀嘅錯因、收藏、考試日選擇（包括出發同目的地名、備忘文字）、主題語言等偏好，同埋你寫嘅寫作草稿同邏輯日誌備註文字。另外，同意後會用雜湊代碼記錄你首次開始同完成完整練習嘅日期，同 7 日內有冇再練習，最多保留 30 日，只用嚟計總數。時間囊同最近一次結果唔會上傳。你生成嘅列印卷會存入「我的列印卷」歷史（卷號、規格同題目快照），等你關咗頁都搵得返；未同意就唔存。',
      en: 'Your practice progress, accuracy per topic, any unfinished set (including which option you picked), wrong answers (your option and the correct one), causes you picked, saved items, exam-day choices (including place names and memo text), theme and language preferences, and the text of your writing drafts and logic-log notes. After you agree, a hashed code also records the dates you first started and first finished a full practice set and whether you practised again within 7 days, kept for at most 30 days and used only for totals. Time capsules and your latest result are not uploaded. Papers you generate are saved to your printable-paper history (code, specification and question snapshot) so you can reopen them after closing the page; nothing is saved before you agree.',
    },
  },
  {
    q: { zh: '攞嚟做咩？', en: 'What is it for?' },
    a: {
      zh: '一個用途：令你換部機都接得返。手機做到一半，返到屋企用 iPad 繼續 —— 就係為咗呢件事，冇第二個用途。',
      en: 'One purpose: so you can pick up where you left off on another device. Half a set on your phone, finish it on your iPad at home — that is the whole reason, and there is no second use.',
    },
  },
  {
    q: { zh: '邊個睇到？', en: 'Who can see it?' },
    a: {
      zh: '淨係你自己。唔會畀學校、老師、補習社、家長或者任何第三方，亦唔會攞你同其他學生比較或者排名。',
      en: 'Only you. Never your school, teacher, tutor, parents or any third party, and never used to compare or rank you against other students.',
    },
  },
]

/** 唔同意會點 —— 要講到明明白白，唔可以令人以為做過嘅嘢會冇咗。 */
export const DECLINE_NOTE = {
  zh: '唔同意都照用得晒成個網站 —— 所有題目、所有科目、所有功能，一樣都唔會少。分別只係你嘅進度淨係留喺呢部機，唔會跟你去第二部機。你隨時可以喺「我嘅帳戶」度改。',
  en: 'Declining still gives you the entire site — every question, every subject, every feature, nothing withheld. The only difference is that your progress stays on this device instead of following you to another one. You can change this any time from your account page.',
}

/** 本機記住「今次已經問過」，避免同一個 session 彈完又彈。 */
export const CONSENT_LOCAL_KEY = 'dse_consent_asked'
