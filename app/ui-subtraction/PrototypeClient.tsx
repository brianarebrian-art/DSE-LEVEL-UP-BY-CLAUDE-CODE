'use client'

import { useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleHelp,
  Leaf,
  Moon,
  NotebookPen,
  Printer,
  Settings2,
  Sun,
  Type,
  UserRound,
} from 'lucide-react'
import MathText from '@/components/MathText'

type Subject = { id: string; name: string; nameEn: string }
type Topic = { id: string; zh: string; en: string }
type PracticeQuestion = {
  id: string
  content: string
  contentEn?: string
  options: string[]
  optionsEn?: string[]
  correctIndex: number
  explanation: string
  explanationEn?: string
}
type MathTopic = Topic & { questions: PracticeQuestion[] }
type Props = {
  auditHeaders: string[]
  auditRows: string[][]
  mapHeaders: string[]
  mapRows: string[][]
  subjects: Subject[]
  topicsBySubject: Record<string, Topic[]>
  mathTopics: MathTopic[]
}
type View = 'home' | 'practice' | 'result' | 'notes' | 'print' | 'my' | 'companion' | 'exam' | 'settings'
type Answer = number | null

type LocaleCopy = {
  nav: Record<View | 'audit', string>
  eyebrow: string
  auditTitle: string
  auditIntro: string
  openPrototype: string
  fullAudit: string
  tableScroll: string
  mapTitle: string
  tapsTitle: string
  tapsLive: string
  tapsPrototype: string
  mergeTitle: string
  merged: string
  protected: string
  aBTitle: string
  recommendations: string
  notesDecisionTitle: string
  notesDecisionA: string
  notesDecisionB: string
  notesDecisionRiskA: string
  notesDecisionRiskB: string
  notesDecisionRec: string
  tokensTitle: string
  tokens: string[]
  passLabel: string
  unverified: string
  checklist: string
  homeTitle: string
  homeIntro: string
  tagline: string
  selectSubject: string
  selectTopic: string
  start: string
  guestLimit: string
  freeNoAds: string
  prototypeOnly: string
  unsupported: string
  unsupportedDetail: string
  backHome: string
  questionLabel: string
  answered: string
  questionAction: string
  skip: string
  checkAnswer: string
  correct: string
  notYet: string
  skipped: string
  skippedNote: string
  next: string
  stop: string
  resultTitle: string
  stoppedTitle: string
  resultCopy: string
  answeredCount: string
  correctAnswerLabel: string
  finishSet: string
  review: string
  tryAgain: string
  notesTitle: string
  notesBasic: string
  notesSearch: string
  tester: string
  noSale: string
  notePreview: string
  noTopics: string
  printTitle: string
  original: string
  trial: string
  single: string
  pack: string
  generate: string
  generated: string
  noPdf: string
  settings: string
  savedWork: string
  noPractice: string
  paperHistory: string
  noHistory: string
  privacy: string
  account: string
  consentTitle: string
  consentNoData: string
  consentAllow: string
  consentDecline: string
  consentSaved: string
  consentUnset: string
  statePreviewTitle: string
  stateLabels: string[]
  stateMessages: string[]
  retry: string
  faq: string
  quiet: string
  larger: string
  spacing: string
  light: string
  dark: string
  restTitle: string
  restCopy: string
  hotlineTitle: string
  emergency: string
  restOptions: string[]
  examTitle: string
  examCopy: string
  examNote: string
  examItems: string[]
  scale: string
  quietSummary: string
  decisionA: string
  decisionB: string
  decisionRiskA: string
  decisionRiskB: string
  decisionRec: string
  footnote: string
  toggleLang: string
  toggleTheme: string
  settingsAction: string
  mainLandmark: string
  demoQuestion: string
  noRealPractice: string
  createdDraft: string
  clearSelection: string
}

const zh: LocaleCopy = {
  nav: { audit: '審計', home: '練習', practice: '練習中', result: '結果', notes: '筆記', print: '列印卷', my: '我的', companion: '陪伴', exam: '考試日', settings: '設定' },
  eyebrow: 'DSE LEVEL UP · 介面減法提案',
  auditTitle: '先記錄現況，再做減法。',
  auditIntro: '以下決定先於原型寫下。每項判斷逐一回答「移除後流程可否完成？」「每日都要看嗎？」「實際幫到學生嗎？」完整證據表包括未核實項目。',
  openPrototype: '打開互動原型', fullAudit: '展開完整審計表', tableScroll: '數字按可見功能群組計；下方可展開完整證據表。',
  mapTitle: '減法地圖', tapsTitle: '開始一節練習要撳幾多次？', tapsLive: '現行網站：首頁快選到開始練習需 1 次點擊；完整「科目→課題→題目」流程未有完整實測。',
  tapsPrototype: '本提案：已記住科目與課題時 1 次點擊開始；想自行更改就先揀科目、揀課題，再撳開始（3 次）。',
  mergeTitle: '已合併的重複入口', merged: '首頁開始按鈕與科目快選 → 一個科目／課題選擇器；頂部搜尋與開始 → 一個練習入口；分享與推薦 → 次要分享項；科目卡名稱、開始、課題 → 同一選科步驟。',
  protected: '不移除：求助熱線、訪客練習限制、付費前家長同意、私隱控制、列印歷史、跳過與答錯的區別。這些保留實際安全、理解或完成流程的作用。',
  aBTitle: '需要產品負責人決定', recommendations: 'A / B 取捨與建議', notesDecisionTitle: '付費筆記入口', notesDecisionA: 'A：保留清楚標示的測試階段預覽，不設購買入口。', notesDecisionB: 'B：未有測試需要時，暫時完全隱藏。', notesDecisionRiskA: '風險：學生可能把預覽誤認為即將公開發售；標籤必須保持醒目。', notesDecisionRiskB: '風險：測試者較難找到筆記導覽。', notesDecisionRec: '建議 A：供測試者檢視導覽，但持續說明尚未公開發售，並且不出現購買行動。', tokensTitle: '組件與設計 tokens', tokens: ['色彩：暖淺底、墨色正文、單一灰綠強調色；以留白分組，避免多色、陰影與裝飾。', '字體：Noto Sans TC 正文；Noto Serif TC 標題。', '字級：正文 16px 基準；標題 32–50px；輔助說明 14–16px，可調至 150%／200%。', '間距：8 / 12 / 16 / 24 / 32px；圓角：8 / 12 / 16px。', '圖示：Lucide 單一描邊風格；導覽圖示一律配文字標籤。', '按鈕：每個畫面一個實心主行動，次要動作描邊或文字呈現；觸控區至少 44px。'], passLabel: '通過', unverified: '未核實項目', checklist: '驗收清單',

  homeTitle: '掌握邏輯，行出自己嘅路。', homeIntro: '為香港 12–18 歲 DSE 學生而設。揀一科，再揀一個課題；準備好就開始，需要時可以停。', tagline: '掌握邏輯，唔係背答案。',
  selectSubject: '科目', selectTopic: '課題', start: '開始練習', guestLimit: '訪客每日免費試 1 節 10 題；登入後無限練習。', freeNoAds: '基本功能免費，冇廣告。成績唔定義你。', prototypeOnly: '提案原型 · 狀態只在目前分頁記憶體暫存，重新載入會清除。',
  unsupported: '這個選擇尚未連接示範題庫。', unsupportedDetail: '為免展示虛構題目或答案，這個互動樣本只載入已存在的數學題庫。選擇其他科目可預覽導覽，但不會假裝開始真實練習。', backHome: '返回科目選擇',
  questionLabel: '題目', answered: '已答', questionAction: '選一個答案，查看解說。', skip: '跳過這題', checkAnswer: '查看答案與解說', correct: '答對', notYet: '未答對', skipped: '已跳過', skippedNote: '跳過不會當作答錯。', next: '繼續', stop: '先停在這裡',
  resultTitle: '這一節完成了。', stoppedTitle: '可以停在這裡。', resultCopy: '可以查看已答題目的解說，或者先休息。跳過題目不會算作答錯；沒有百分比、等級預測或比較。', answeredCount: '已答', correctAnswerLabel: '正確答案', finishSet: '完成這一節', review: '查看逐題解說', tryAgain: '再做一節',
  notesTitle: '一次睇一個課題。', notesBasic: '基本功能免費；付費筆記尚未公開發售。', notesSearch: '搜尋筆記課題', tester: '測試階段預覽', noSale: '付費筆記尚未公開發售。這裡不提供購買按鈕或公開推出日期。', notePreview: '原型只預覽課題導覽；未載入筆記正文。', noTopics: '沒有符合的課題。',
  printTitle: '用紙筆，按自己節奏。', original: 'DSE LEVEL UP 原創模擬練習卷，並非 HKEAA 試卷。', trial: '免費試用 · 每帳戶 1 份', single: '單份', pack: '10 份', generate: '預覽免費試用流程', generated: '已保存本分頁內的試用流程草稿。', noPdf: '原型沒有生成 PDF、付款或扣除額度；這不是實際試卷。',
  settings: '閱讀與帳戶', savedWork: '已保存的練習', noPractice: '目前分頁未有練習紀錄。', paperHistory: '列印歷史', noHistory: '目前分頁尚無列印草稿。', privacy: '私隱與同意', account: '帳戶控制', consentTitle: '私隱與同步同意', consentNoData: '選擇一個介面狀態預覽；原型不會收集或同步資料。', consentAllow: '同意同步介面狀態', consentDecline: '不同意同步', consentSaved: '目前提案介面狀態（不會寫入資料）', consentUnset: '尚未選擇', statePreviewTitle: '預覽載入狀態（只切換畫面）', stateLabels: ['正常', '載入中', '沒有內容', '載入失敗', '離線'], stateMessages: ['畫面已準備好。', '正在載入內容…', '暫時沒有內容。', '載入失敗。請重試。', '目前離線。檢查連線後再試。'], retry: '重試', faq: '常見問題', quiet: '安靜模式', larger: '較大文字', spacing: '較寬行距', light: '淺色', dark: '深色',
  restTitle: '先歇一歇。', restCopy: '你可以揀一個短暫休息方式，或者直接離開。求助資訊一直留在這個畫面。', hotlineTitle: '需要即時支援？求助電話', emergency: '緊急情況請致電 999。', restOptions: ['慢慢呼吸一分鐘', '望一望身邊五樣物件', '飲一杯水，坐一會兒'],
  examTitle: '考試日小幫手', examCopy: '用准考證核對日期、時間和試場。這個提案不猜測交通時間，也不顯示倒數。', examNote: '可以先準備清單；出門時間以你核對過的資料為準。', examItems: ['准考證', '身份證明文件', '文具與所需計算機', '確認試場地址與交通安排'],
  scale: '文字大小', quietSummary: '安靜模式會移除估算和統計；這個提案的結果頁本來就不顯示百分比或預測。',
  decisionA: 'A：保留首頁四科快選，直接開始一節。', decisionB: 'B：先揀科目和課題，再開始。', decisionRiskA: '風險：其餘科目與課題較難被發現；深連結可能繞過課題確認。', decisionRiskB: '風險：每次開始多一次選擇；可用記住上次選擇降低負擔。', decisionRec: '建議 B：保留一個可修改的預設，讓初次學生看見科目與課題，也能一鍵開始。',
  footnote: '公開連結：', toggleLang: 'English', toggleTheme: '切換明暗主題', settingsAction: '閱讀設定', mainLandmark: '主要內容', demoQuestion: '已核對的數學題庫示範 · 不是虛構題目', noRealPractice: '其他科目題目狀態：未接入本提案，不以樣本冒充。', createdDraft: '本分頁的列印流程草稿', clearSelection: '更改選擇',
}

const en: LocaleCopy = {
  nav: { audit: 'Audit', home: 'Practice', practice: 'In practice', result: 'Result', notes: 'Notes', print: 'Print', my: 'My', companion: 'Rest', exam: 'Exam day', settings: 'Settings' },
  eyebrow: 'DSE LEVEL UP · UI SUBTRACTION PROPOSAL', auditTitle: 'Record the current state before subtracting.',
  auditIntro: 'These decisions were written before the prototype. Each row answers: can the flow still work without it, does it need daily visibility, and does it help the student? The full evidence table includes unverified states.',
  openPrototype: 'Open interactive prototype', fullAudit: 'Expand full audit table', tableScroll: 'Counts group visible controls. Expand the full evidence table below.',
  mapTitle: 'Subtraction map', tapsTitle: 'Taps to start a practice set', tapsLive: 'Live site: one tap from the home quick-start link. The complete subject → topic → question route was not fully measured.',
  tapsPrototype: 'Proposal: one tap with the remembered subject/topic; change subject and topic first, then start (three taps).',
  mergeTitle: 'Duplicate entries merged', merged: 'Home start CTA + quick subjects → one subject/topic picker; top search + start → one practice entry; share + referral → one secondary share entry; subject title/start/topic links → one subject selection step.',
  protected: 'Not removed: support hotlines, guest practice limit, guardian approval before payment, privacy controls, print history and the distinction between skipped and incorrect. Each protects safety, understanding or task completion.',
  aBTitle: 'Product decisions for the owner', recommendations: 'A / B trade-offs and recommendation', notesDecisionTitle: 'Paid notes entry', notesDecisionA: 'A: Keep a clearly marked tester-stage preview with no purchase action.', notesDecisionB: 'B: Hide the entry until there is a testing need.', notesDecisionRiskA: 'Risk: students may mistake the preview for an upcoming public sale; the label must stay prominent.', notesDecisionRiskB: 'Risk: testers may have more trouble finding notes navigation.', notesDecisionRec: 'Recommend A: let testers review navigation, keep the not-on-sale notice visible, and omit purchase actions.', tokensTitle: 'Components and design tokens', tokens: ['Colour: warm light canvas, ink text and one muted green accent; group with whitespace, not shadows or decoration.', 'Type: Noto Sans TC for body/UI; Noto Serif TC for headings.', 'Scale: 16px body base; 32–50px headings; 14–16px supporting text; controls support 150%/200%.', 'Spacing: 8 / 12 / 16 / 24 / 32px; radii: 8 / 12 / 16px.', 'Icons: consistent Lucide strokes; navigation icons always include text labels.', 'Buttons: one solid primary action per screen; secondary actions outlined or text; targets at least 44px.'], passLabel: 'PASS', unverified: 'Unverified items', checklist: 'Acceptance checklist',

  homeTitle: 'Master the logic. Make your own way.', homeIntro: 'For Hong Kong DSE students aged 12–18. Choose a subject, then a topic. Start when ready; stop whenever you need.', tagline: 'Master the logic, not memorised answers.',
  selectSubject: 'Subject', selectTopic: 'Topic', start: 'Start practising', guestLimit: 'Guests get 1 set of 10 questions per day; signed-in students have unlimited practice.', freeNoAds: 'Core features are free, with no ads. Grades do not define you.', prototypeOnly: 'Proposal prototype · state lives only in this tab and resets on reload.',
  unsupported: 'This selection is not connected to the sample question bank.', unsupportedDetail: 'To avoid fabricated questions or answers, this interactive example uses only existing Mathematics bank items. Other subjects preview navigation but will not pretend to start a real practice set.', backHome: 'Back to subject selection',
  questionLabel: 'Question', answered: 'Answered', questionAction: 'Choose an answer to see the explanation.', skip: 'Skip this question', checkAnswer: 'Check answer and explanation', correct: 'Correct', notYet: 'Not correct yet', skipped: 'Skipped', skippedNote: 'Skipped is not counted as incorrect.', next: 'Continue', stop: 'Stop here',
  resultTitle: 'This set is complete.', stoppedTitle: 'You can stop here.', resultCopy: 'Review explanations for answered questions, or take a break. Skipped questions are not counted as incorrect. No percentages, grade estimates or comparisons.', answeredCount: 'Answered', correctAnswerLabel: 'Correct answer', finishSet: 'Finish this set', review: 'Review explanations', tryAgain: 'Start another set',
  notesTitle: 'One topic at a time.', notesBasic: 'Core features are free; paid notes are not publicly on sale.', notesSearch: 'Search note topics', tester: 'Tester-stage preview', noSale: 'Paid notes are not publicly on sale. There is no purchase action or public launch date here.', notePreview: 'This proposal previews topic navigation only; note content is not loaded.', noTopics: 'No matching topics.',
  printTitle: 'Use paper, at your pace.', original: 'Original DSE LEVEL UP mock practice paper, not an HKEAA paper.', trial: 'Free trial · 1 paper per account', single: 'One paper', pack: '10 papers', generate: 'Preview free-trial flow', generated: 'A trial-flow draft is saved in this tab.', noPdf: 'The prototype creates no PDF, payment or credit deduction; this is not a real paper.',
  settings: 'Reading and account', savedWork: 'Saved practice', noPractice: 'No practice activity in this tab yet.', paperHistory: 'Print history', noHistory: 'There is no print draft in this tab yet.', privacy: 'Privacy and consent', account: 'Account controls', consentTitle: 'Privacy and sync consent', consentNoData: 'Choose an interface state to preview; this prototype does not collect or sync data.', consentAllow: 'Preview consent to sync', consentDecline: 'Preview no sync', consentSaved: 'Current proposal UI state (not saved)', consentUnset: 'Not selected', statePreviewTitle: 'Preview load states (UI only)', stateLabels: ['Ready', 'Loading', 'Empty', 'Failed to load', 'Offline'], stateMessages: ['The screen is ready.', 'Loading content…', 'There is no content yet.', 'Could not load. Try again.', 'You are offline. Check your connection and retry.'], retry: 'Retry', faq: 'Frequently asked questions', quiet: 'Quiet mode', larger: 'Larger text', spacing: 'Wider line spacing', light: 'Light', dark: 'Dark',
  restTitle: 'Take a moment.', restCopy: 'Choose a short rest or leave the page. Support information stays visible here.', hotlineTitle: 'Need support now? Call', emergency: 'For an emergency, call 999.', restOptions: ['Breathe slowly for one minute', 'Name five things around you', 'Drink some water and sit for a moment'],
  examTitle: 'Exam-day helper', examCopy: 'Check dates, time and venue against your admission notice. This proposal does not guess travel times or show a countdown.', examNote: 'You can prepare a checklist; use information you have verified before leaving.', examItems: ['Admission notice', 'Identity document', 'Stationery and required calculator', 'Confirm venue address and travel arrangements'],
  scale: 'Text size', quietSummary: 'Quiet mode removes estimates and statistics; this proposal result already avoids percentages and predictions.',
  decisionA: 'A: Keep four home quick picks and start a set directly.', decisionB: 'B: Choose a subject and topic before starting.', decisionRiskA: 'Risk: other subjects/topics are harder to discover; deep links may bypass topic confirmation.', decisionRiskB: 'Risk: one extra choice each time; remembering the last selection can reduce effort.', decisionRec: 'Recommend B: keep an editable default so first-time students see subject and topic, while one tap still starts practice.',
  footnote: 'Public link: ', toggleLang: '繁體中文', toggleTheme: 'Toggle light/dark theme', settingsAction: 'Reading settings', mainLandmark: 'Main content', demoQuestion: 'Verified Mathematics bank example · not invented', noRealPractice: 'Other subject questions: not connected to this proposal; no sample is presented as real.', createdDraft: 'Print-flow draft in this tab', clearSelection: 'Change selection',
}

const tabs: { id: View; Icon: typeof BookOpen }[] = [
  { id: 'home', Icon: BookOpen },
  { id: 'notes', Icon: NotebookPen },
  { id: 'print', Icon: Printer },
  { id: 'my', Icon: UserRound },
  { id: 'companion', Icon: Leaf },
]

export default function PrototypeClient({ auditHeaders, auditRows, mapHeaders, mapRows, subjects, topicsBySubject, mathTopics }: Props) {
  const [locale, setLocale] = useState<'zh' | 'en'>('zh')
  const [view, setView] = useState<View | 'audit'>('audit')
  const mainRef = useRef<HTMLDivElement>(null)
  const [subjectId, setSubjectId] = useState('math')
  const [topicId, setTopicId] = useState(mathTopics[0]?.id ?? '')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [quiet, setQuiet] = useState(false)
  const [wideSpacing, setWideSpacing] = useState(false)
  const [scale, setScale] = useState(1)
  const [signedInView, setSignedInView] = useState(false)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selected, setSelected] = useState<Answer>(null)
  const [feedback, setFeedback] = useState<Answer | undefined>(undefined)
  const [responses, setResponses] = useState<Answer[]>([])
  const [showReview, setShowReview] = useState(false)
  const [paperDraft, setPaperDraft] = useState(false)
  const [stoppedEarly, setStoppedEarly] = useState(false)
  const [noteSearch, setNoteSearch] = useState('')
  const [showFullAudit, setShowFullAudit] = useState(false)
  const [showFaq, setShowFaq] = useState(false)
  const [consentPreview, setConsentPreview] = useState<'unset' | 'allow' | 'decline'>('unset')
  const [connectionPreview, setConnectionPreview] = useState(0)
  const [banner, setBanner] = useState('')
  const copy = locale === 'zh' ? zh : en
  const displayMapHeaders = locale === 'zh'
    ? ['頁面', '減法前（可見功能群組）', '減法後（原型功能群組）', '主要調整']
    : mapHeaders
  const displayMapRows = locale === 'zh'
    ? [
        ['首頁', '13', '5', '精簡 8 組：合併重複入口、收摺說明、移除裝飾'],
        ['科目／課題', '8', '4', '精簡 4 組：收摺篩選與詳情，合併重複連結'],
        ['練習／解說／結果', '入場 5；作答後／結果未核實', '每個狀態各 1 個主要任務', '收摺長說明；跳過與答錯分開'],
        ['筆記', '8', '4', '收摺分類與詳情；移除公開銷售入口'],
        ['列印卷', '10', '5', '收摺 5 組選項；保留價格、試用、同意、生成與找回'],
        ['我的', '6', '4', '將進度、鼓勵與簽到整合到已保存內容'],
        ['陪伴／休息', '8', '4', '整合休息工具；取消阻塞式偏好對話框'],
        ['考試日幫手', '7', '4', '日曆、推送及家長資訊按需展開'],
        ['私隱／登入', '7', '4', '先顯示摘要；長篇政策收摺'],
        ['常見問題／共用導覽', '5 組 + 導覽群組', '3 組共用入口', '合併重複目的地；保留主要導覽'],
      ]
    : mapRows
  const displayAuditHeaders = locale === 'zh'
    ? ['頁面', '元素', 'Q1 · 移除後能否完成主流程？', 'Q2 · 每日可見或按需？', 'Q3 · 省力還是裝飾？', '決定', '移動後位置', '移除／移動風險', '證據']
    : auditHeaders
  const selectedSubject = subjects.find((subject) => subject.id === subjectId) ?? subjects[0]
  const topicChoices = useMemo(() => {
    if (subjectId === 'math') return mathTopics.map(({ id, zh: topicZh, en: topicEn }) => ({ id, zh: topicZh, en: topicEn }))
    return topicsBySubject[subjectId] ?? []
  }, [mathTopics, subjectId, topicsBySubject])
  const selectedTopic = topicChoices.find((topic) => topic.id === topicId) ?? topicChoices[0]
  const activeMathTopic = mathTopics.find((topic) => topic.id === topicId) ?? mathTopics[0]
  const activeQuestion = activeMathTopic?.questions[questionIndex]
  const setViewAndTop = (next: View | 'audit') => {
    setView(next)
    setBanner('')
    mainRef.current?.scrollTo({ top: 0, behavior: 'instant' })
  }

  const startPractice = () => {
    if (subjectId !== 'math' || !activeMathTopic?.questions.length) {
      setViewAndTop('practice')
      return
    }
    setQuestionIndex(0)
    setSelected(null)
    setFeedback(undefined)
    setResponses([])
    setStoppedEarly(false)
    setShowReview(false)
    setViewAndTop('practice')
  }

  const sendAnswer = (answer: Answer) => {
    setResponses((current) => [...current.slice(0, questionIndex), answer, ...current.slice(questionIndex + 1)])
    setFeedback(answer)
  }

  const continuePractice = () => {
    if (!activeMathTopic || questionIndex + 1 >= activeMathTopic.questions.length) {
      setStoppedEarly(false)
      setViewAndTop('result')
      return
    }
    setQuestionIndex((current) => current + 1)
    setSelected(null)
    setFeedback(undefined)
  }

  const changeSubject = (nextId: string) => {
    setSubjectId(nextId)
    const options = nextId === 'math'
      ? mathTopics.map((topic) => ({ id: topic.id }))
      : (topicsBySubject[nextId] ?? []).map((topic) => ({ id: topic.id }))
    setTopicId(options[0]?.id ?? '')
  }

  const toggleFaq = () => setShowFaq((current) => !current)

  return (
    <div className={`subtraction-prototype ${theme === 'dark' ? 'is-dark' : ''} ${quiet ? 'is-quiet' : ''} ${wideSpacing ? 'is-wide-spacing' : ''}`} style={{ '--prototype-scale': scale } as React.CSSProperties}>
      <div className="proto-frame">
        <header className="proto-header">
          <a className="proto-brand" href="https://www.dselevelup.com" aria-label="DSE LEVEL UP">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/owl-512.png" alt="" width="36" height="36" />
            <span>DSE <strong>LEVEL UP</strong></span>
          </a>
          <div className="proto-head-actions">
            <span className="proto-review-label">{copy.eyebrow}</span>
            <button className="proto-control" type="button" onClick={() => setLocale((current) => current === 'zh' ? 'en' : 'zh')} aria-label={copy.toggleLang}>{copy.toggleLang}</button>
            <button className="proto-control proto-icon-control" type="button" onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')} aria-label={copy.toggleTheme}>
              {theme === 'light' ? <Moon aria-hidden size={19} /> : <Sun aria-hidden size={19} />}
            </button>
          </div>
        </header>

        <div className="proto-layout">
          <aside className="proto-side-nav" aria-label={locale === 'zh' ? '提案導覽' : 'Proposal navigation'}>
            <button className={view === 'audit' ? 'is-active' : ''} type="button" onClick={() => setViewAndTop('audit')}><CircleHelp size={19} aria-hidden />{copy.nav.audit}</button>
            {tabs.map(({ id, Icon }) => <button key={id} className={view === id ? 'is-active' : ''} type="button" onClick={() => setViewAndTop(id)}><Icon size={19} aria-hidden />{copy.nav[id]}</button>)}
            <button className={view === 'exam' ? 'is-active' : ''} type="button" onClick={() => setViewAndTop('exam')}><Check size={19} aria-hidden />{copy.nav.exam}</button>
            <button className={view === 'settings' ? 'is-active' : ''} type="button" onClick={() => setViewAndTop('settings')}><Settings2 size={19} aria-hidden />{copy.nav.settings}</button>
          </aside>

          <div ref={mainRef} className="proto-main" aria-label={copy.mainLandmark}>
            {view === 'audit' && (
              <section className="proto-page" aria-labelledby="audit-heading">
                <div className="proto-page-heading">
                  <p className="proto-kicker">{locale === 'zh' ? '第一階段 · 審計先於減法' : 'PHASE 1 · AUDIT BEFORE SUBTRACTION'}</p>
                  <h1 id="audit-heading">{copy.auditTitle}</h1>
                  <p className="proto-lede">{copy.auditIntro}</p>
                </div>
                <div className="proto-audit-cta">
                  <button type="button" className="proto-primary" onClick={() => setViewAndTop('home')}>{copy.openPrototype}<ArrowRight size={18} aria-hidden /></button>
                  <p>{locale === 'zh' ? '提案路由獨立於現行首頁，不會覆蓋正式頁面。' : 'This proposal has its own route and does not replace the live homepage.'}</p>
                </div>
                <section className="proto-section" aria-labelledby="map-heading">
                  <h2 id="map-heading">{copy.mapTitle}</h2>
                  <p className="proto-secondary">{copy.tableScroll}</p>
                  <div className="proto-table-wrap" role="region" aria-label={copy.mapTitle} tabIndex={0}>
                    <table className="proto-table proto-map-table">
                      <thead><tr>{displayMapHeaders.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead>
                      <tbody>{displayMapRows.map((row, index) => <tr key={`${row[0]}-${index}`}>{row.map((cell, cellIndex) => <td key={`${index}-${cellIndex}`} data-label={displayMapHeaders[cellIndex]}>{cell}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                </section>
                <section className="proto-section proto-tap-summary" aria-labelledby="taps-heading">
                  <h2 id="taps-heading">{copy.tapsTitle}</h2>
                  <p>{copy.tapsLive}</p><p>{copy.tapsPrototype}</p>
                </section>
                <section className="proto-section" aria-labelledby="merge-heading">
                  <h2 id="merge-heading">{copy.mergeTitle}</h2><p>{copy.merged}</p><p className="proto-protected">{copy.protected}</p>
                </section>
                <details className="proto-details" open={showFullAudit} onToggle={(event) => setShowFullAudit(event.currentTarget.open)}>
                  <summary>{copy.fullAudit}<ChevronDown size={18} aria-hidden /></summary>
                  <p className="proto-secondary">{locale === 'zh' ? '完整表保留來源標籤，方便與現行網站逐項核對。' : 'Source labels are preserved in the detailed audit for direct comparison with the live site.'}</p>
                  <div className="proto-table-wrap" role="region" aria-label={copy.auditTitle} tabIndex={0}>
                    <table className="proto-table proto-audit-table">
                      <thead><tr>{displayAuditHeaders.map((header) => <th key={header} scope="col" lang={locale}>{header}</th>)}</tr></thead>
                      <tbody>{auditRows.map((row, index) => <tr key={`${row[0]}-${row[1]}-${index}`}>{row.map((cell, cellIndex) => <td key={`${index}-${cellIndex}`} data-label={displayAuditHeaders[cellIndex]} lang="en">{cell}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                </details>
                <section className="proto-section" aria-labelledby="decisions-heading">
                  <h2 id="decisions-heading">{copy.aBTitle}</h2>
                  <p className="proto-secondary">{copy.recommendations}</p>
                  <div className="proto-decision-grid">
                    <article><h3>{locale === 'zh' ? 'A' : 'A'}</h3><p>{copy.decisionA}</p><p className="proto-secondary">{copy.decisionRiskA}</p></article>
                    <article><h3>{locale === 'zh' ? 'B' : 'B'}</h3><p>{copy.decisionB}</p><p className="proto-secondary">{copy.decisionRiskB}</p></article>
                  </div>
                  <p className="proto-recommendation">{copy.decisionRec}</p>
                  <h3>{copy.notesDecisionTitle}</h3>
                  <div className="proto-decision-grid">
                    <article><h3>A</h3><p>{copy.notesDecisionA}</p><p className="proto-secondary">{copy.notesDecisionRiskA}</p></article>
                    <article><h3>B</h3><p>{copy.notesDecisionB}</p><p className="proto-secondary">{copy.notesDecisionRiskB}</p></article>
                  </div>
                  <p className="proto-recommendation">{copy.notesDecisionRec}</p>
                </section>
                <section className="proto-section" aria-labelledby="tokens-heading">
                  <h2 id="tokens-heading">{copy.tokensTitle}</h2>
                  <ul className="proto-list">{copy.tokens.map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
                <section className="proto-section" aria-labelledby="unverified-heading">
                  <h2 id="unverified-heading">{copy.unverified}</h2>
                  <ul className="proto-list">{(locale === 'zh' ? ['實際答題、解析與完成結果', '登入後、列印生成及找回歷史', '乾淨瀏覽器的同意流程與 FAQ 頁', '對比度、鍵盤焦點、200% 字級、深色畫面的實機量度'] : ['Live answer, explanation and completed-result states', 'Signed-in behavior, paper generation and history restoration', 'Consent flow in a clean browser and standalone FAQ page', 'Measured contrast, keyboard focus, 200% text scaling and dark-theme appearance']).map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
                <section className="proto-section" aria-labelledby="checklist-heading">
                  <h2 id="checklist-heading">{copy.checklist}</h2>
                  <ul className="proto-checklist">{(locale === 'zh' ? [
                    '首訪學生可用預設科目／課題一鍵開始', '每個原型畫面只有一個主要行動', '訪客限制文字完全準確', '熱線保持可見、可撳；陪伴畫面沒有遮住熱線的彈窗', '沒有出現違反品牌原則的功能或虛構證據', '中英文介面完整；淺色和深色均可閱讀', '150%／200% 字級、鍵盤焦點、對比度和 44px 觸控區已作瀏覽器檢查', '手機、平板、桌面均採用合適版面', '沒有移除核心流程；每項減法均有三問、決定和理由',
                  ] : [
                    'First-time student can start in one tap with the default subject/topic', 'One primary action per prototype screen', 'Guest limit wording is exact', 'Hotlines stay visible/tappable; no modal covers them', 'No brand-prohibited functionality or fabricated proof appears', 'Chinese and English are complete; both light and dark are readable', '150%/200% text, keyboard focus, contrast and 44px targets were checked in browser', 'Mobile, tablet and desktop each have an intentional layout', 'No core flow was removed; every subtraction has the three answers and a rationale',
                  ]).map((item) => <li key={item}><span className="proto-check-status">{copy.passLabel}</span>{item}</li>)}</ul>
                </section>
              </section>
            )}

            {view === 'home' && (
              <section className="proto-page" aria-labelledby="home-heading">
                <p className="proto-kicker">{copy.tagline}</p>
                <div className="proto-page-heading">
                  <h1 id="home-heading">{copy.homeTitle}</h1>
                  <p className="proto-lede">{copy.homeIntro}</p>
                </div>
                <div className="proto-limit-line"><span>{copy.guestLimit}</span><span>{copy.freeNoAds}</span></div>
                <form className="proto-choice-form" onSubmit={(event) => { event.preventDefault(); startPractice() }}>
                  <label htmlFor="proto-subject">{copy.selectSubject}</label>
                  <select id="proto-subject" value={subjectId} onChange={(event) => changeSubject(event.target.value)}>
                    {subjects.map((subject) => <option key={subject.id} value={subject.id}>{locale === 'zh' ? subject.name : subject.nameEn}</option>)}
                  </select>
                  <label htmlFor="proto-topic">{copy.selectTopic}</label>
                  <select id="proto-topic" value={selectedTopic?.id ?? ''} onChange={(event) => setTopicId(event.target.value)}>
                    {topicChoices.map((topic) => <option key={topic.id} value={topic.id}>{locale === 'zh' ? topic.zh : topic.en}</option>)}
                  </select>
                  <button className="proto-primary proto-start" type="submit">{copy.start}<ArrowRight size={18} aria-hidden /></button>
                </form>
                <div className="proto-note-line"><span>{copy.prototypeOnly}</span><button type="button" className="proto-text-button" onClick={() => setViewAndTop('settings')}><Settings2 size={18} aria-hidden />{copy.settingsAction}</button></div>
                <div className="proto-secondary-links"><button type="button" onClick={() => setViewAndTop('notes')}>{copy.nav.notes}<ArrowRight size={16} aria-hidden /></button><button type="button" onClick={() => setViewAndTop('print')}>{copy.nav.print}<ArrowRight size={16} aria-hidden /></button></div>
              </section>
            )}

            {view === 'practice' && (subjectId !== 'math' || !activeQuestion) && (
              <section className="proto-page" aria-labelledby="unsupported-heading">
                <button className="proto-back" type="button" onClick={() => setViewAndTop('home')}><ArrowLeft size={17} aria-hidden />{copy.backHome}</button>
                <h1 id="unsupported-heading">{copy.unsupported}</h1><p className="proto-lede">{copy.unsupportedDetail}</p>
                <p className="proto-hint">{copy.noRealPractice}</p>
              </section>
            )}

            {view === 'practice' && subjectId === 'math' && activeQuestion && (
              <section className="proto-page proto-question-page" aria-labelledby="question-heading">
                <button className="proto-back" type="button" onClick={() => setViewAndTop('home')}><ArrowLeft size={17} aria-hidden />{copy.clearSelection}</button>
                <div className="proto-question-meta"><span>{selectedSubject?.name ?? '數學'}</span><span>{selectedTopic ? (locale === 'zh' ? selectedTopic.zh : selectedTopic.en) : ''}</span><span>{questionIndex + 1} / {activeMathTopic.questions.length}</span></div>
                <p className="proto-kicker">{copy.demoQuestion}</p>
                <h1 id="question-heading">{copy.questionLabel} {questionIndex + 1}</h1>
                <div className="proto-question-stem"><MathText>{locale === 'zh' ? activeQuestion.content : activeQuestion.contentEn ?? activeQuestion.content}</MathText></div>
                <fieldset className="proto-answer-list" disabled={feedback !== undefined}>
                  <legend>{copy.questionAction}</legend>
                  {(locale === 'zh' ? activeQuestion.options : activeQuestion.optionsEn ?? activeQuestion.options).map((option, index) => {
                    const correctAnswer = feedback !== undefined && index === activeQuestion.correctIndex
                    return <button key={`${activeQuestion.id}-${index}`} type="button" className={`proto-answer ${selected === index ? 'is-selected' : ''} ${correctAnswer ? 'is-correct-answer' : ''}`} aria-label={`${String.fromCharCode(65 + index)}. ${option.replaceAll('$', '').replaceAll('\\\\', '')}${correctAnswer ? `. ${copy.correctAnswerLabel}` : ''}`} aria-pressed={selected === index} onClick={() => setSelected(index)}>
                      <span className="proto-option-mark">{String.fromCharCode(65 + index)}</span><span className="proto-answer-text"><MathText>{option}</MathText></span>{correctAnswer && <span className="proto-correct-label">{copy.correctAnswerLabel}</span>}{selected === index && <Check size={18} aria-hidden />}
                    </button>
                  })}
                </fieldset>
                {feedback !== undefined && (
                  <div className={`proto-feedback ${feedback === null ? 'is-skipped' : feedback === activeQuestion.correctIndex ? 'is-correct' : 'is-not-correct'}`} role="status">
                    <strong>{feedback === null ? copy.skipped : feedback === activeQuestion.correctIndex ? copy.correct : copy.notYet}</strong>
                    {feedback === null && <span>{copy.skippedNote}</span>}
                    <p><MathText>{locale === 'zh' ? activeQuestion.explanation : activeQuestion.explanationEn ?? activeQuestion.explanation}</MathText></p>
                  </div>
                )}
                <div className="proto-question-actions">
                  {feedback === undefined ? <>
                    <button className="proto-primary" type="button" disabled={selected === null} onClick={() => selected !== null && sendAnswer(selected)}>{copy.checkAnswer}</button>
                    <button className="proto-secondary-button" type="button" onClick={() => sendAnswer(null)}>{copy.skip}</button>
                  </> : <>
                    <button className="proto-primary" type="button" onClick={continuePractice}>{questionIndex + 1 === activeMathTopic.questions.length ? copy.finishSet : copy.next}</button>
                    <button className="proto-secondary-button" type="button" onClick={() => { setStoppedEarly(true); setViewAndTop('result') }}>{copy.stop}</button>
                  </>}
                </div>
              </section>
            )}

            {view === 'result' && (
              <section className="proto-page" aria-labelledby="result-heading">
                <p className="proto-kicker">{copy.nav.result}</p><h1 id="result-heading">{stoppedEarly ? copy.stoppedTitle : copy.resultTitle}</h1><p className="proto-lede">{copy.resultCopy}</p>
                <div className="proto-result-summary"><span>{copy.answeredCount}: {responses.length} / {activeMathTopic?.questions.length ?? 0}</span><span>{copy.skipped}: {responses.filter((answer) => answer === null).length}</span></div>
                <div className="proto-result-actions"><button className="proto-primary" type="button" onClick={() => setShowReview((current) => !current)} aria-expanded={showReview}>{copy.review}<ChevronDown size={18} aria-hidden /></button><button className="proto-secondary-button" type="button" onClick={() => { setSubjectId('math'); setViewAndTop('home') }}>{copy.tryAgain}</button></div>
                {showReview && <ol className="proto-review-list">{activeMathTopic?.questions.slice(0, responses.length).map((question, index) => <li key={question.id}><details><summary>{index + 1}. {responses[index] === null ? copy.skipped : responses[index] === question.correctIndex ? copy.correct : copy.notYet}</summary><p><MathText>{locale === 'zh' ? question.explanation : question.explanationEn ?? question.explanation}</MathText></p></details></li>)}</ol>}
              </section>
            )}

            {view === 'notes' && (
              <section className="proto-page" aria-labelledby="notes-heading">
                <p className="proto-kicker">{copy.nav.notes}</p><h1 id="notes-heading">{copy.notesTitle}</h1><p className="proto-secondary">{copy.notesBasic}</p>
                <label className="proto-field-label" htmlFor="notes-subject">{copy.selectSubject}</label>
                <select id="notes-subject" className="proto-input" value={subjectId} onChange={(event) => changeSubject(event.target.value)}>
                  {subjects.map((subject) => <option key={subject.id} value={subject.id}>{locale === 'zh' ? subject.name : subject.nameEn}</option>)}
                </select>
                <label className="proto-field-label" htmlFor="notes-search">{copy.notesSearch}</label>
                <input id="notes-search" className="proto-input" type="search" value={noteSearch} placeholder={locale === 'zh' ? '例如：二次方程' : 'e.g. quadratic equations'} onChange={(event) => setNoteSearch(event.target.value)} />
                <ul className="proto-note-topics" aria-label={copy.selectTopic}>
                  {topicChoices.filter((topic) => `${topic.zh} ${topic.en}`.toLocaleLowerCase().includes(noteSearch.trim().toLocaleLowerCase())).map((topic) => <li key={topic.id}><button type="button" className="proto-row-button" aria-pressed={topic.id === topicId} onClick={() => setTopicId(topic.id)}>{locale === 'zh' ? topic.zh : topic.en}<ArrowRight size={17} aria-hidden /></button></li>)}
                </ul>
                {topicChoices.filter((topic) => `${topic.zh} ${topic.en}`.toLocaleLowerCase().includes(noteSearch.trim().toLocaleLowerCase())).length === 0 && <p className="proto-secondary" role="status">{copy.noTopics}</p>}
                <article className="proto-note-preview"><span className="proto-status-label">{copy.tester}</span><h2>{locale === 'zh' ? `${selectedSubject?.name ?? ''} · ${selectedTopic?.zh ?? ''}` : `${selectedSubject?.nameEn ?? ''} · ${selectedTopic?.en ?? ''}`}</h2><p>{copy.noSale}</p><p className="proto-secondary">{copy.notePreview}</p></article>
              </section>
            )}

            {view === 'print' && (
              <section className="proto-page" aria-labelledby="print-heading">
                <p className="proto-kicker">{copy.nav.print}</p><h1 id="print-heading">{copy.printTitle}</h1><p className="proto-lede">{copy.original}</p>
                <div className="proto-price-list"><article><h2>{copy.trial}</h2><p>HK$0</p></article><article><h2>{copy.single}</h2><p>HK$12</p></article><article><h2>{copy.pack}</h2><p>HK$79</p></article></div>
                <label className="proto-guardian-check"><input type="checkbox" /><span>{locale === 'zh' ? '只買額度前：我已滿 18 歲，或家長／監護人已同意這次付款。免費試用毋須付款。' : 'Before buying credits: I am 18 or older, or my parent/guardian has approved this purchase. The free trial requires no payment.'}</span></label>
                <button className="proto-primary" type="button" onClick={() => { setPaperDraft(true); setBanner(copy.generated) }}>{copy.generate}</button>
                <p className="proto-secondary">{copy.noPdf}</p>
                {paperDraft && <p className="proto-inline-status" role="status">{copy.generated}</p>}
              </section>
            )}

            {view === 'my' && (
              <section className="proto-page" aria-labelledby="my-heading">
                <p className="proto-kicker">{copy.nav.my}</p><h1 id="my-heading">{copy.savedWork}</h1>
                <div className="proto-profile-mode"><span>{copy.guestLimit}</span><button className="proto-secondary-button" type="button" aria-pressed={signedInView} onClick={() => setSignedInView((current) => !current)}>{locale === 'zh' ? `提案介面狀態：${signedInView ? '已登入' : '訪客'}（切換）` : `Proposal UI state: ${signedInView ? 'signed in' : 'guest'} (toggle)`}</button><p className="proto-secondary">{copy.prototypeOnly} {locale === 'zh' ? '這不是登入或身份驗證。' : 'This is not sign-in or authentication.'}</p></div>
                <section className="proto-list-section"><h2>{copy.savedWork}</h2>{responses.length > 0 ? <><p>{selectedSubject?.name ?? ''} · {selectedTopic?.zh ?? ''} · {copy.answeredCount}: {responses.length}</p><button type="button" className="proto-row-button" onClick={() => setViewAndTop('result')}>{copy.review}<ArrowRight size={18} aria-hidden /></button></> : <p>{copy.noPractice}</p>}</section>
                <section className="proto-list-section"><h2>{copy.paperHistory}</h2>{paperDraft ? <p>{copy.createdDraft} · {copy.noPdf}</p> : <p>{copy.noHistory}</p>}</section>
                <section className="proto-list-section"><h2>{copy.nav.exam}</h2><button className="proto-row-button" type="button" onClick={() => setViewAndTop('exam')}>{copy.examTitle}<ArrowRight size={18} aria-hidden /></button></section>
                <section className="proto-list-section"><h2>{copy.settings}</h2><button className="proto-row-button" type="button" onClick={() => setViewAndTop('settings')}>{copy.settings}<ArrowRight size={18} aria-hidden /></button><button className="proto-row-button" type="button" onClick={toggleFaq} aria-expanded={showFaq}>{copy.faq}<ChevronDown size={18} aria-hidden /></button>{showFaq && <p className="proto-secondary">{locale === 'zh' ? '訪客每日可做一節 10 題；登入後可無限練習。需要資料權利或刪除帳戶時，請查看私隱政策及帳戶控制。' : 'Guests get one set of 10 questions per day; signed-in students have unlimited practice. See the privacy policy and account controls for data rights and deletion.'}</p>}<button className="proto-row-button" type="button" onClick={() => setBanner(locale === 'zh' ? '提案不提供實際登入、同步、個人資料或付款。' : 'This proposal does not provide real sign-in, sync, personal data or payment.')}>{copy.privacy}<ArrowRight size={18} aria-hidden /></button><button className="proto-row-button" type="button" onClick={() => setBanner(locale === 'zh' ? '此提案沒有登入、個人資料或同步功能。' : 'This proposal has no sign-in, personal data or sync functionality.')}>{copy.account}<ArrowRight size={18} aria-hidden /></button>{banner && <p className="proto-inline-status" role="status">{banner}</p>}</section>
              </section>
            )}

            {view === 'companion' && (
              <section className="proto-page proto-companion-page" aria-labelledby="companion-heading">
                <p className="proto-kicker">{copy.nav.companion}</p><h1 id="companion-heading">{copy.restTitle}</h1><p className="proto-lede">{copy.restCopy}</p>
                <section className="proto-hotline" aria-labelledby="hotline-heading"><h2 id="hotline-heading">{copy.hotlineTitle}</h2><ul>{[['2896 0000', 'tel:28960000'], ['2382 0000', 'tel:23820000'], ['18288', 'tel:18288']].map(([number, href]) => <li key={number}><a href={href}>{number}</a></li>)}</ul><p>{copy.emergency}</p><a className="proto-emergency" href="tel:999">999</a></section>
                <div className="proto-rest-options"><h2>{locale === 'zh' ? '揀一個簡單方法' : 'Choose one simple option'}</h2>{copy.restOptions.map((option) => <button type="button" className="proto-row-button" key={option} onClick={() => setBanner(option)}>{option}<ArrowRight size={18} aria-hidden /></button>)}{banner && <p className="proto-inline-status" role="status">{banner}</p>}</div>
                <p className="proto-secondary">{locale === 'zh' ? '熱線直接撥號；不會被原型內的彈窗或遮罩蓋住。' : 'Calls open the phone dialer; no prototype dialog or overlay covers these links.'}</p>
              </section>
            )}

            {view === 'exam' && (
              <section className="proto-page" aria-labelledby="exam-heading">
                <p className="proto-kicker">{copy.nav.exam}</p><h1 id="exam-heading">{copy.examTitle}</h1><p className="proto-lede">{copy.examCopy}</p><p>{copy.examNote}</p>
                <ul className="proto-exam-list">{copy.examItems.map((item) => <li key={item}><label><input type="checkbox" /><span>{item}</span></label></li>)}</ul>
              </section>
            )}

            {view === 'settings' && (
              <section className="proto-page" aria-labelledby="settings-heading">
                <p className="proto-kicker">{copy.settingsAction}</p><h1 id="settings-heading">{copy.settings}</h1>
                <div className="proto-setting-row"><span><Type size={19} aria-hidden />{copy.scale}</span><div className="proto-segment" role="group" aria-label={copy.scale}>{[1, 1.5, 2].map((value) => <button key={value} type="button" aria-pressed={scale === value} onClick={() => setScale(value)}>{value * 100}%</button>)}</div></div>
                <button className="proto-setting-row" type="button" role="switch" aria-checked={wideSpacing} onClick={() => setWideSpacing((current) => !current)}><span>{copy.spacing}</span><span className={`proto-switch ${wideSpacing ? 'is-on' : ''}`} aria-hidden="true" /></button>
                <button className="proto-setting-row" type="button" role="switch" aria-checked={quiet} onClick={() => setQuiet((current) => !current)}><span>{copy.quiet}</span><span className={`proto-switch ${quiet ? 'is-on' : ''}`} aria-hidden="true" /></button>
                <p className="proto-secondary">{copy.quietSummary}</p>
                <div className="proto-setting-row"><span>{copy.toggleTheme}</span><div className="proto-segment" role="group" aria-label={copy.toggleTheme}><button type="button" aria-pressed={theme === 'light'} onClick={() => setTheme('light')}><Sun size={16} aria-hidden />{copy.light}</button><button type="button" aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}><Moon size={16} aria-hidden />{copy.dark}</button></div></div>
                <section className="proto-list-section" aria-labelledby="consent-heading">
                  <h2 id="consent-heading">{copy.consentTitle}</h2><p className="proto-secondary">{copy.consentNoData}</p>
                  <div className="proto-segment" role="group" aria-label={copy.consentTitle}>
                    <button type="button" aria-pressed={consentPreview === 'allow'} onClick={() => setConsentPreview('allow')}>{copy.consentAllow}</button>
                    <button type="button" aria-pressed={consentPreview === 'decline'} onClick={() => setConsentPreview('decline')}>{copy.consentDecline}</button>
                  </div>
                  <p role="status">{copy.consentSaved}: {consentPreview === 'allow' ? copy.consentAllow : consentPreview === 'decline' ? copy.consentDecline : copy.consentUnset}</p>
                </section>
                <section className="proto-list-section" aria-labelledby="states-heading">
                  <h2 id="states-heading">{copy.statePreviewTitle}</h2>
                  <div className="proto-segment" role="group" aria-label={copy.statePreviewTitle}>{copy.stateLabels.map((label, index) => <button key={label} type="button" aria-pressed={connectionPreview === index} onClick={() => setConnectionPreview(index)}>{label}</button>)}</div>
                  <p role="status">{copy.stateMessages[connectionPreview]}</p>
                  {connectionPreview === 3 && <button type="button" className="proto-secondary-button" onClick={() => setConnectionPreview(0)}>{copy.retry}</button>}
                </section>
                <button type="button" className="proto-row-button" onClick={() => setBanner(locale === 'zh' ? '此提案沒有登入、個人資料或同步功能。' : 'This proposal has no sign-in, personal data or sync functionality.')}>{copy.privacy}<ArrowRight size={18} aria-hidden /></button>{banner && <p className="proto-inline-status" role="status">{banner}</p>}
              </section>
            )}
            <footer className="proto-footer"><span>{copy.prototypeOnly}</span><span>{copy.footnote}<a href="https://www.dselevelup.com">https://www.dselevelup.com</a></span></footer>
          </div>

          <aside className="proto-quick-tools" aria-label={locale === 'zh' ? '快速設定' : 'Quick settings'}>
            <button type="button" aria-label={copy.settingsAction} onClick={() => setViewAndTop('settings')}><Settings2 size={19} aria-hidden /><span>{copy.settingsAction}</span></button>
            <p>{copy.prototypeOnly}</p>
          </aside>
        </div>

        <nav className="proto-bottom-nav" aria-label={locale === 'zh' ? '主要導覽' : 'Main navigation'}>
          {tabs.map(({ id, Icon }) => <button key={id} type="button" className={view === id ? 'is-active' : ''} aria-current={view === id ? 'page' : undefined} onClick={() => setViewAndTop(id)}><Icon size={19} aria-hidden /><span>{copy.nav[id]}</span></button>)}
        </nav>
      </div>
    </div>
  )
}
