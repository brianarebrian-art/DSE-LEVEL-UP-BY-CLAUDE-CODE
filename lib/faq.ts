import { SESSION_SIZE, sessionMinutes } from '@/lib/entitlements'
import type { Topic } from '@/data/questions/types'

// Questions and answers shown on the page and repeated as FAQPage structured data
// (founders' reply 61a, 2026-10-09: "optimise the Q&A structure for AI answer engines").
// One source for both: structured data that differs from the visible text is a claim
// readers cannot check, and search engines may ignore or penalise it. The structured
// data carries the Chinese text, matching `inLanguage: 'zh-HK'` elsewhere on the site.
//
// Deliberately built from the site's own question bank only. The paper structure on the
// subject page (which exam parts cannot be practised here, whether the exam has multiple
// choice) comes from data/dse-paper-formats.ts, which is derived from HKEAA frameworks and
// may take no new uses after 2026-09-30 (CONTENT_PROVENANCE.md §3). Repeating it here as
// data for AI answer engines would be one, so it stays only where it already was.

export interface FaqEntry { qZh: string; qEn: string; aZh: string; aEn: string }
export interface FaqItem { q: string; a: string }

// Moved from components/FAQSection.tsx so /about can emit FAQPage data from the same text.
// AEO 24 條（2026-12-19 計劃第一批）：第一句直接答、邊界、更新日期，中英雙版。
// 可見文字同 FAQPage schema 同一來源，日期寫入答案本身保證一致。
export const ABOUT_FAQS: FaqEntry[] = [
  {
    qZh: 'DSE Level Up 係咩？', qEn: 'What is DSE Level Up?',
    aZh: 'DSE Level Up 係香港 HKDSE 溫習平台，25 科按課題練習，基本功能免費、冇廣告，掌握邏輯，唔係背答案。題目係原創題，唔係考評局試卷，亦唔會承諾你考到咩成績。（最後更新：2026-12-19）',
    aEn: 'DSE Level Up is a Hong Kong HKDSE revision platform with topic practice across 25 subjects, free core features and no ads: master the logic, do not memorise answers. Questions are original, not HKEAA papers, and no grade is guaranteed. (Last updated: 2026-12-19)',
  },
  {
    qZh: '基本功能係咪免費？', qEn: 'Are core features free?',
    aZh: '基本功能免費，冇廣告。訪客每日 1 節 10 題，登入後無限練習。收費項目只有列印練習卷，同未公開開賣嘅付費筆記。（最後更新：2026-12-19）',
    aEn: 'Core features are free with no ads. Visitors get one set of 10 questions a day; sign in for unlimited practice. The only paid items are printable practice papers and paid notes, which are not on public sale yet. (Last updated: 2026-12-19)',
  },
  {
    qZh: '有冇廣告？', qEn: 'Are there ads?',
    aZh: '冇廣告，基本功能免費，亦唔賣學生數據做廣告。平台收入嚟自列印練習卷，付費筆記未公開開賣。（最後更新：2026-12-19）',
    aEn: 'There are no ads, core features are free, and student data is not sold for advertising. Revenue comes from printable practice papers; paid notes are not on public sale yet. (Last updated: 2026-12-19)',
  },
  {
    qZh: '要唔要登入先可以練習？', qEn: 'Do I need to sign in to practise?',
    aZh: '唔使登入每日可以做 1 節 10 題；登入後無限練習，登入並同意後先同步進度，情緒記錄唔上雲。登入免費，唔會自動收費。（最後更新：2026-12-19）',
    aEn: 'Visitors get one set of 10 questions a day; sign in for unlimited practice. Progress syncs only after you sign in and agree, and mood records are never uploaded. Signing in is free and never charges you automatically. (Last updated: 2026-12-19)',
  },
  {
    qZh: '訪客每日可以做幾多題？', qEn: 'How many questions can a guest do each day?',
    aZh: '未登入每日可以做 1 節 10 題練習，登入後無限練習。基本功能免費、冇廣告。（最後更新：2026-12-19）',
    aEn: 'Without signing in you can do one set of 10 questions a day; sign in for unlimited practice. Core features are free with no ads. (Last updated: 2026-12-19)',
  },
  {
    qZh: '有幾多科可以按課題練習？', qEn: 'How many subjects have topic practice?',
    aZh: '25 科全部有按課題練習，題數即時查科目頁，唔寫死。聆聽、說話、SBA 同實作唔係筆試練習範圍，科目頁會如實標明。（最後更新：2026-12-19）',
    aEn: 'All 25 subjects have topic practice; check each subject page for live question counts, which are never hard-coded. Listening, speaking, SBA and practical work are outside written-paper practice and are labelled as such. (Last updated: 2026-12-19)',
  },
  {
    qZh: '題目係咪抄歷屆試題？', qEn: 'Are the questions copied from past papers?',
    aZh: '唔係，所有題目都係對照課程及評估指引獨立改寫嘅原創題。歷屆試題版權屬 HKEAA，官方試題請到 HKEAA 網站。（最後更新：2026-12-19）',
    aEn: 'No. Every item is an original rewrite aligned to the syllabus and assessment guide. Past papers are HKEAA copyright; get official papers from the HKEAA site. (Last updated: 2026-12-19)',
  },
  {
    qZh: '題目有冇註冊教師審定？', qEn: 'Have registered teachers reviewed the questions?',
    aZh: '未經註冊教師逐題審定，題目經自動檢查上線，呢點網站有寫明。發現題目有錯可以即刻回報，核實屬實會修正。（最後更新：2026-12-19）',
    aEn: 'Questions have not been reviewed one by one by registered teachers; they go live after automated checks, and the site says so plainly. Report any error and confirmed mistakes are fixed. (Last updated: 2026-12-19)',
  },
  {
    qZh: '答錯之後會點？', qEn: 'What happens after a wrong answer?',
    aZh: '答錯唔係失敗，唔會貼標籤，解析會即刻出現，先畀你第一步。冇紅色交叉、冇倒數、冇追問題，你可以揀錯因累積成錯誤模式。（最後更新：2026-12-19）',
    aEn: 'A wrong answer is not failure and never becomes a label; the explanation appears straight away, first step first. No red cross, no countdown, no follow-up question, and you can tag the cause to build your error patterns. (Last updated: 2026-12-19)',
  },
  {
    qZh: '進度存喺邊？', qEn: 'Where is my progress stored?',
    aZh: '進度預設存喺你部機。用 Google 登入並同意私隱政策後，進度、收藏、考試日選擇、偏好、寫作草稿同邏輯日誌備註會雲端同步，轉機都攞得返；時間囊唔上傳。我哋唔賣數據、唔落追蹤廣告。（最後更新：2026-12-20）',
    aEn: 'Progress is stored on your device by default. Sign in with Google and agree to the privacy policy to sync progress, saved items, exam-day choices, preferences, writing drafts and logic-log notes across devices; time capsules are not uploaded. We never sell data or run tracking ads. (Last updated: 2026-12-20)',
  },
  {
    qZh: '發現題目有錯點算？', qEn: 'What if I find a mistake in a question?',
    aZh: '每條題目解析下面都有回報掣，揀問題類別送出就得，會自動帶埋題號。我哋會對照課綱核實，屬實即修正。（最後更新：2026-12-19）',
    aEn: 'Every explanation has a report button; pick the kind of problem and send, and the question number goes with it. We verify against the syllabus and fix confirmed errors. (Last updated: 2026-12-19)',
  },
  {
    qZh: '有咩閱讀同舒適支援？', qEn: 'What reading and comfort support is there?',
    aZh: '有閱讀尺、易讀字體、字級行距字距同舒適模式，全部自選、預設關。手機頁頂嘅無障礙掣（閱讀設定）可以開關。呼吸練習喺呼吸空間，做題途中隨時可以休息。（最後更新：2026-12-29）',
    aEn: 'A reading ruler, easy-read font, text size and spacing controls and a comfort mode are available, all opt-in and off by default. Use the accessibility button at the top of the page on phones (Reading settings) to turn them on or off. Breathing exercises live in Breathing Space, and you can rest mid-session. (Last updated: 2026-12-29)',
  },
  {
    qZh: '列印練習卷點收費？', qEn: 'How much do printable practice papers cost?',
    aZh: '列印練習卷免費試 1 份，之後單份 HK$12、10 份套裝 HK$79。基本練習免費。收費項目係列印練習卷，同未公開開賣嘅付費筆記。（最後更新：2026-12-24）',
    aEn: 'Printable papers start with one free trial paper, then HK$12 single or HK$79 for a pack of 10. Core practice stays free. The paid items are printable practice papers and paid notes, which are not on public sale yet. (Last updated: 2026-12-24)',
  },
  {
    qZh: '免費試 1 份點運作？', qEn: 'How does the free trial paper work?',
    aZh: '每個帳戶可以免費試 1 份列印練習卷，唔使先俾錢。試完之後單份 HK$12、10 份 HK$79，推薦朋友雙方各送 5 份。（最後更新：2026-12-19）',
    aEn: 'Each account gets one free trial printable paper with no payment first. After that it is HK$12 single or HK$79 for 10, and referring a friend gives both sides 5 papers. (Last updated: 2026-12-19)',
  },
  {
    qZh: '推薦朋友有咩？', qEn: 'What does referring a friend give?',
    aZh: '推薦朋友雙方各送 5 份列印練習卷額度，朋友註冊後 48 小時內兌換就得。每個帳戶只可以兌換一次，每組碼最多成功兌換 20 次。（最後更新：2026-12-19）',
    aEn: 'Referring a friend gives both of you 5 printable paper credits when they redeem within 48 hours of signing up. One redemption per account; each code works up to 20 times. (Last updated: 2026-12-19)',
  },
  {
    qZh: '列印卷係咪考評局試卷？', qEn: 'Are the printable papers HKEAA papers?',
    aZh: '唔係，列印卷係 DSE Level Up 原創模擬練習卷，卷面有標明，唔係考評局試卷。官方試題請到 HKEAA 網站。（最後更新：2026-12-19）',
    aEn: 'No. Printable papers are original DSE Level Up mock practice papers, labelled as such, not HKEAA papers. Get official papers from the HKEAA site. (Last updated: 2026-12-19)',
  },
  {
    qZh: '免費筆記同付費筆記有咩分別？', qEn: 'What is the difference between free and paid notes?',
    aZh: '免費筆記係線上課題筆記，隨時睇同列印；付費筆記係逐課題 PDF 考試工具版，計劃價 HK$39 一課題、HK$99 三課題計劃價，跨科未開放。付費筆記測試員限定，未公開開賣，而家買唔到，冇公布開賣日期。（最後更新：2026-12-24）',
    aEn: 'Free notes are online topic notes you can read and print anytime; paid notes are per-topic PDF exam-tool editions, planned at HK$39 per topic or HK$99 for three topics as a planned price; mixing subjects is not open yet. Paid notes are tester-only, not on public sale yet, cannot be bought now, and no launch date has been announced. (Last updated: 2026-12-24)',
  },
  {
    qZh: '付費筆記而家買唔買得？', qEn: 'Can I buy paid notes now?',
    aZh: '測試員限定，未公開開賣，而家買唔到，亦冇公布開賣日期。計劃價 HK$39 一課題、HK$99 三課題計劃價，跨科未開放，免費筆記照舊免費睇。（最後更新：2026-12-24）',
    aEn: 'Paid notes are tester-only, not on public sale yet and cannot be bought now, with no launch date announced. Planned pricing is HK$39 per topic or HK$99 for three topics as a planned price; mixing subjects is not open yet. Free notes stay free. (Last updated: 2026-12-24)',
  },
  {
    qZh: 'DSE 數學課題練習點開始？', qEn: 'How do I start HKDSE maths topic practice?',
    aZh: '先揀一個課題做一節 10 題，睇解析第一步，唔好一開始就做晒成科。錯題揀錯因，之後返嚟做同一課題，睇自己係概念、審題定步驟出錯。（最後更新：2026-12-19）',
    aEn: 'Pick one topic and do a set of 10, reading the first step of each explanation instead of tackling the whole subject at once. Tag your mistake causes, then return to the same topic to see whether errors are concepts, misreading or working slips. (Last updated: 2026-12-19)',
  },
  {
    qZh: '英文閱讀點揾證據？', qEn: 'How do I find evidence in English reading?',
    aZh: '先睇題目問咩，返原文揾關鍵字附近嘅句子，答案要對得返原文證據。唔好靠印象揀，逐個選項問自己原文邊句支持。（最後更新：2026-12-19）',
    aEn: 'Read what the question asks, then find the sentences around its keywords in the passage; your answer must match that evidence. Do not choose from impression: ask which line supports each option. (Last updated: 2026-12-19)',
  },
  {
    qZh: '中文指定文言點溫？', qEn: 'How do I revise the prescribed Chinese classical texts?',
    aZh: '逐篇溫，先明主旨同關鍵字詞，再做嗰篇嘅課題練習。十二篇指定文言每篇有獨立入口，做完睇解析，唔好淨係背譯文。（最後更新：2026-12-19）',
    aEn: 'Revise text by text: grasp the theme and key vocabulary first, then do that text\'s topic practice. Each of the twelve prescribed classical texts has its own entry; read the explanations instead of only memorising translations. (Last updated: 2026-12-19)',
  },
  {
    qZh: '未揀中嘅題之後點覆盤？', qEn: 'How do I review after getting questions wrong?',
    aZh: '先分錯因係概念盲區、審題陷阱定步驟出錯，再睇解析第一步自己行一次。隔幾日做返同一課題，睇同類錯誤有冇再出現。（最後更新：2026-12-19）',
    aEn: 'First sort the cause: concept gap, misreading trap or working slip. Then follow the explanation\'s first step yourself, and redo the same topic a few days later to see if the same error returns. (Last updated: 2026-12-19)',
  },
  {
    qZh: '點練選擇題判斷？', qEn: 'How do I practise multiple-choice judgement?',
    aZh: '逐個選項揾排除理由，唔好淨係揾啱嗰個。做完睇解析點樣排除其他選項，判斷力就係咁練返嚟。（最後更新：2026-12-19）',
    aEn: 'Find a reason to eliminate each option instead of only hunting for the right one. Afterwards, read how the explanation rules the others out; that is how judgement is trained. (Last updated: 2026-12-19)',
  },
  {
    qZh: '考試前點用一頁速查？', qEn: 'How do I use a one-page quick reference before the exam?',
    aZh: '一頁速查只放公式、關鍵步驟同自己常犯錯誤，考前快速掃一次就夠。唔好考前先學新嘢，速查係提醒，唔係代替練習。（最後更新：2026-12-19）',
    aEn: 'Keep a one-page reference to formulae, key steps and your own common mistakes, and scan it once before the exam. Do not learn new material from it; it is a reminder, not a substitute for practice. (Last updated: 2026-12-19)',
  },
]
export function localiseFaq(items: FaqEntry[], en: boolean): FaqItem[] {
  return items.map((f) => ({ q: en ? f.qEn : f.qZh, a: en ? f.aEn : f.aZh }))
}

/** A topic that has at least one question; the subject page shows only these. */
export function hasQuestions(t: Topic): boolean {
  return (t.mcCount ?? t.count) > 0 || (t.writtenCount ?? 0) > 0
}

const n = (x: number) => x.toLocaleString('en-US')

/**
 * The questions shown at the foot of each subject page. Every figure comes from the
 * live bank (the same counts the page shows above), never from text written by hand.
 */
export function subjectFaq(
  s: { id: string; name: string; nameEn: string; mc: number; written: number; topics: Topic[] },
  en: boolean,
): FaqItem[] {
  const name = en ? s.nameEn : s.name
  const covered = s.topics.filter(hasQuestions).length
  const perSet = Math.min(SESSION_SIZE, s.mc)
  const minutes = sessionMinutes(perSet)

  const countA = en
    ? `There are ${n(s.mc)} multiple-choice${s.written > 0 ? ` and ${n(s.written)} written` : ''} questions across ${covered} topics. Each practice set draws ${perSet} multiple-choice questions and takes about ${minutes} minutes.`
    : `現有 ${n(s.mc)} 條選擇題${s.written > 0 ? `同 ${n(s.written)} 條書寫題` : ''}，分佈喺 ${covered} 個課題。每節練習抽 ${perSet} 條選擇題，大約 ${minutes} 分鐘。`

  return [
    { q: en ? `How many ${name} practice questions are there?` : `${name}有幾多條練習題？`, a: countA },
    {
      q: en ? 'Are these HKDSE past-paper questions?' : '題目係咪 DSE 歷屆試題？',
      a: en
        ? 'No. Every question is an original rewrite aligned to the curriculum and assessment guide, co-authored by DSE alumni with AI. Questions go live after automated checks and have not been reviewed by registered teachers. Past papers are HKEAA copyright; get them from the HKEAA website.'
        : '唔係。全部係對照課程及評估指引獨立改寫嘅原創題，由 DSE 舊生同 AI 協作編寫，經自動檢查上線，未經註冊教師審定。歷屆試題版權屬 HKEAA，請到 HKEAA 網站下載。',
    },
    {
      q: en ? 'Is it free? Do I need an account?' : '使唔使錢？要唔要登入？',
      a: en
        ? 'Core features are free, with no ads. Visitors get one set of 10 questions a day; sign in with Google for unlimited practice. Progress syncs only after you sign in and agree, and mood records are never uploaded. The paid items are printable practice papers (after one free trial paper) and paid notes, which are not on public sale yet.'
        : '基本功能免費，冇廣告。訪客每日可以做 1 節 10 題練習；用 Google 登入後無限練習，登入並同意後先同步進度去你其他裝置，情緒記錄唔上雲。收費項目係列印練習卷（免費試 1 份之後先收費），同未公開開賣嘅付費筆記。',
    },
  ]
}

/** schema.org FAQPage for items that are visible on the page at `url`. */
export function faqPageSchema(items: FaqItem[], url: string, inLanguage: string = 'zh-HK') {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    inLanguage,
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}
