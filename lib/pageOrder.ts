// 學生主瀏覽循環 —— PageNav 嘅【單一來源】。
//
// ══ 點解要有呢張表 ══
// 「每頁加 Forward／Backward」如果靠逐個 page.tsx 手動加 <PageNav>，就變成
// 一張要人記得去維護嘅清單。新開一條 route 冇人加，個 nav 就靜靜哋冇咗 ——
// 冇錯誤訊息、冇測試紅、冇人發現。2026-09-18 一日之內同一個模式撞到三次
//（/about 嘅 FAQ 講緊一個已剷除嘅鎖九日、守住佢嗰條測試兩個窿都對唔中、
// 手寫 token 表寫咗四個 repo 根本冇嘅變數），所以呢度唔行清單，行單一來源：
//
//   · PageNav 讀呢張表，唔喺表入面就自己收起 —— 零個 page.tsx 要改
//   · scripts/guard-nav.mjs 反向核：app/ 每一條 route 要麼喺 PAGE_ORDER，
//     要麼 immersive，要麼喺 EXCLUDED 並且寫低理由。三樣都唔係就 exit 1。
//
// 即係話新開一條 route 會即刻令 `npm run qa` 紅，逼人決定佢排第幾 ——
// 而唔係靜靜哋冇咗導航。
//
// ══ 點解係呢六條 ══
// 唔係揀出嚟嘅，係全站三條持久導航嘅交集（2026-09-18 實測）：
//   Navbar    /subjects /dashboard /bookmarks /notes（＋首頁 logo）
//   BottomNav /subjects /dashboard /bookmarks /account
//   Sidebar   /subjects /dashboard /bookmarks /relax
// 學生本身已經喺呢幾頁之間行，PageNav 只係加一條線性路徑，唔係發明新流程。
//
// ⚠️ /relax 出現喺 Sidebar，但佢係 IMMERSIVE_ROUTES —— 所以【唔喺】呢張表。
//    理由見下面對 immersive 嘅處理。

/** 有序循環。最後一條嘅「下一頁」返到第一條。 */
export const PAGE_ORDER = [
  '/',
  '/subjects',
  '/dashboard',
  '/bookmarks',
  '/notes',
  '/account',
] as const

/**
 * 刻意唔畀 PageNav 嘅 route，每條都要寫低理由。
 *
 * ⚠️ 2026-12-14 起全站學生頁固定頂欄／底欄，IMMERSIVE_ROUTES 只剩
 *    /founder（自帶 Shell）。練習／列印／呼吸空間等頁唔再靠 immersive
 *    自動豁免，要喺下面逐條 EXCLUDED 寫明理由：做題同陪伴頁底部加前／後
 *    頁掣，會將「隨時可以走去第二度」嘅念頭擺返喺學生眼前。
 */
export const EXCLUDED: Record<string, string> = {
  // 唔係畀學生嘅
  '/admin': '管理後台，唔應該有學生導航',
  '/admin/quality': '管理品質後台，有權限守衛，不屬學生導航',
  '/calm-demo': '僅 development 可用的 UI 示範，production／preview 回 404，不屬學生導航',
  '/dev/answer-cards': '開發工具頁',
  '/dev/long-session': '開發工具頁',
  '/dev/loop-disclosure': '披露文案預覽，正式環境回 404，不屬學生導航',
  '/dev/loop-week58': '第 5–8 星期升級草稿預覽，正式環境回 404，學生練習不經此頁',
  '/dev/first-pass-grades': '首輪分級預覽，正式環境回 404，不屬學生導航',
  '/dev/rubric-100-grades': '100 分預覽分級，正式環境回 404，不屬學生導航',
  '/sentry-example-page': '開發時確認 Sentry。production 回 404，不屬於學生導航',
  '/local-audit': '本地審核進度預覽，不屬學生瀏覽循環，亦唔加前／後頁導航',
  '/local-forms': '本地題型預覽，不屬學生瀏覽循環，亦唔加前／後頁導航',
  '/dev/research': '匿名問卷預覽，正式環境回 404，不屬學生導航，不收集個人資料',
  '/dev/research/review': '創辦人檢視預覽回應，正式環境回 404，不屬學生導航',
  '/dev/research/review/[id]': '單份預覽回應，正式環境回 404，不屬學生導航',
  '/dev/research/s/[surveyId]': '匿名問卷連結，正式環境回 404，不屬學生導航',
  '/dev/research/s/[surveyId]/thanks': '預覽問卷收到頁，正式環境回 404，不屬學生導航',

  // 流程中途，有自己嘅去向
  '/(auth)/sign-in': '登入流程，中途插入循環會令人半路走咗',
  '/(auth)/sign-up': '註冊流程，同上',
  '/result': '一節練習嘅終點頁，本身已經帶住下一步',
  '/sign-in-error': '登入失敗落腳頁（auth.ts pages.error），本身帶住返去練習的連結',
  '/waiting': '情緒支援落腳頁，唔應該喺呢度催人去下一頁',

  // 動態詳情頁：由上層列表入，返回路徑係返上層
  '/cantonese/[sceneId]': '動態詳情頁，返回路徑係返 /cantonese',
  '/cantonese/learn': '廣東話學習方法頁，由 /cantonese 入，返回路徑係返 /cantonese',
  '/notes/[subject]': '動態詳情頁，返回路徑係返 /notes',
  '/notes/[subject]/[topic]': '課題筆記詳情，由科目筆記進入，內建麵包屑返回上層與練習入口',
  '/source-lab/[id]': '動態詳情頁，返回路徑係返 /source-lab',
  '/subjects/[subject]': '動態詳情頁，返回路徑係返 /subjects',
  '/subject/[subject]/[topic]/[id]': '動態題目詳解頁，由搜尋引擎或分享進入，內建麵包屑導航與練習入口',

  // Footer 資訊／法務頁：由 Footer 直達，唔屬瀏覽循環
  '/about': 'Footer 資訊頁',
  '/guardians': 'Footer 資訊頁（家長指南）',
  '/privacy': 'Footer 法務頁',
  '/terms': 'Footer 法務頁',
  '/transparency': 'Footer 資訊頁',
  '/feedback': 'Footer 資訊頁：匿名意見，由頁尾進入，唔屬主瀏覽循環',

  // 支線功能頁：由 /subjects 或各自入口入，唔喺主循環
  //
  // /cantonese 刻意不入 PAGE_ORDER。本檔開頭寫明循環是
  // Navbar、BottomNav、Sidebar 的交集，而 /cantonese 不在任何一條持久導航內。
  // 2026-09-26 曾由「不考之地」進入；2026-11-20 創辦人刪除該區。
  // 頁面保留，但不放首頁當眼卡，頁內不再連回已刪除的區。
  '/cantonese': '新來港日常廣東話（業餘班、非正規生活支援）。獨立路由，不屬任何科目，不放首頁當眼位置',
  '/capsule': '支線功能頁',
  '/concept-net': '支線功能頁',
  '/review/trace': '先備回溯練習，由進度頁進入，不加入主循環',
  '/exam-day': '支線功能頁',
  '/logic-log': '支線功能頁',
  '/reading': '支線功能頁',
  '/source-lab': '支線功能頁',
  '/writing': '支線功能頁',
  '/dse-maths': '教學科目入口，由首頁學習導覽進入，使用課題連結而非個人進度循環',
  '/dse-english': '教學科目入口，由首頁學習導覽進入，使用技能連結而非個人進度循環',
  '/dse-maths/quadratic-equations': '固定語言教學稿，使用麵包屑、相關章節及練習入口',
  '/dse-english/writing-format': '固定語言教學稿，使用麵包屑、相關技能及自評入口',
  '/dse-maths/question-types/quadratic-discriminant': '原創題型解析稿，返回數學筆記及相關練習',
  '/dse-physics/motion-equations': '物理教學稿，使用麵包屑、相關筆記及科目練習入口',
  // 主流程／陪伴頁（2026-12-22 分類）：唔加前／後頁導航打擾
  '/practice': '練習主流程，做題中唔加前／後頁導航打擾',
  '/paper-warrior': '列印練習卷主流程，組卷同付款中途唔加前／後頁導航打擾',
  '/answer-sheet': '紙筆對答案流程頁，由卷號入，對答案中途唔加前／後頁導航打擾',
  '/notes-pack': '已合併入 /notes 嘅轉址頁，保留舊連結，本身唔渲染內容',
  '/notes-pack/my': '已購筆記頁，由結帳成功或筆記頁入，屬交易流程唔入瀏覽循環',
  '/guardians/report': '家長月度報告（noindex），由家長指南入，唔屬學生瀏覽循環',
  '/accessibility': 'Footer 資訊頁（無障礙說明），由頁尾直達，唔屬瀏覽循環',
  '/relax': '呼吸空間陪伴頁，唔喺呢度催人去下一頁',
  '/relax/breathing': '呼吸練習陪伴子頁，唔加前／後頁導航打擾',
  '/relax/grounding': '接地練習陪伴子頁，唔加前／後頁導航打擾',
  '/relax/solo': '獨處充電陪伴子頁，唔加前／後頁導航打擾',
  '/relax/group': '官方帳戶同熱線深連結落腳頁，站外群組連結已移除，唔屬瀏覽循環',
}

export type OrderedRoute = (typeof PAGE_ORDER)[number]

/** pathname 喺循環入面嘅位置；唔喺就 -1。 */
export function orderIndex(pathname: string | null): number {
  if (!pathname) return -1
  // 尾斜線正規化：Next.js 預設唔帶，但外部連結／手動輸入可能帶。
  const p = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  return (PAGE_ORDER as readonly string[]).indexOf(p)
}


/**
 * 每頁底部的「下一步」（UX 循環 LOOP 34；第二份 loop prompt §23）。
 *
 * 以前 PageNav 按 PAGE_ORDER 出「上一頁：首頁／下一頁：我的進度」—— 那是網站的頁面樹，
 * 不是學生想做的事。改為按頁面給兩個去處：第一個一律是繼續練習（/start 按本機紀錄決定去哪），
 * 第二個是這一頁之後最常要做的事。PAGE_ORDER 仍然是「哪些頁有這一行」的單一來源，
 * scripts/guard-nav.mjs 照舊要求每條 route 分類。
 */
export interface IntentLink { href: string; zh: string; en: string }
const PRACTISE: IntentLink = { href: '/#quick-start', zh: '繼續練習', en: 'Keep practising' }
export const INTENT_LINKS: Record<(typeof PAGE_ORDER)[number], readonly [IntentLink, IntentLink]> = {
  '/': [PRACTISE, { href: '/subjects', zh: '揀其他科目', en: 'Choose another subject' }],
  '/subjects': [PRACTISE, { href: '/bookmarks', zh: '查看錯題', en: 'Review saved questions' }],
  '/dashboard': [{ ...PRACTISE, zh: '再做 10 題', en: 'Ten more questions' }, { href: '/bookmarks', zh: '查看錯題', en: 'Review saved questions' }],
  '/bookmarks': [{ ...PRACTISE, zh: '再做 10 題', en: 'Ten more questions' }, { href: '/dashboard', zh: '睇進度', en: 'See progress' }],
  '/notes': [PRACTISE, { href: '/subjects', zh: '揀科目', en: 'Choose a subject' }],
  '/account': [PRACTISE, { href: '/dashboard', zh: '睇進度', en: 'See progress' }],
}

export function intentLinks(pathname: string | null): readonly [IntentLink, IntentLink] | null {
  const i = orderIndex(pathname)
  return i < 0 ? null : INTENT_LINKS[PAGE_ORDER[i]]
}
