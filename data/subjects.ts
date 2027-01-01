export type Priority = 'P0' | 'P1' | 'P2' | 'P3' | 'P4'
export type SubjectCategory = 'core' | 'extended' | 'elective'

export interface SubjectMeta {
  id: string
  name: string // 中文全名
  nameEn: string
  short: string // 短標籤（中）
  shortEn: string // 短標籤（英）
  /** @deprecated Cleared 2026-10-30 — site-wide emoji ban; use SubjectMark. */
  emoji: string
  category: SubjectCategory
  priority: Priority
  hasMC: boolean
  isActive: boolean
  /** 'coming-soon' = 成科未開放：卡／科目頁／練習入口一律如實顯示未上線，唔靠題量推斷、唔寫死日期。缺省即已上線。（音樂 2026-12-12 已上線。） */
  status?: 'live' | 'coming-soon'
  launchDate?: string // 「即將推出」預計上線日期
  description: string
  descriptionEn: string
  accent: string // tailwind 顏色名（amber / blue / green ...）
}

// description / descriptionEn 是學生看到的文字：/subjects 卡片、科目頁導語，以及搜尋結果的
// meta description。只寫課題與練習內容，不寫內部排期或營運判斷。
// 2026-09-29 移除「冷門科目、後期補上」「小眾但忠實用戶」「最易改寫」「MC 易自動批改」等
// 內部備註；迴歸鎖：lib/__tests__/subject-copy.test.mts。
export const subjects: SubjectMeta[] = [
  // ── P0：核心必爭 ──
  {
    id: 'math',
    name: '數學（必修部分）',
    nameEn: 'Mathematics (Compulsory)',
    short: '數學',
    shortEn: 'Math',
    emoji: '',
    category: 'core',
    priority: 'P0',
    hasMC: true,
    isActive: true,
    description: '二次方程、函數、數列、坐標幾何、概率與統計。逐類題型拆解考核重點，換了數字可以再練。',
    descriptionEn: 'Quadratics, functions, sequences, coordinate geometry, probability and statistics. Each question type is broken down, with new numbers to practise on.',
    accent: 'sage',
  },
  {
    id: 'm2',
    name: '數學 M2（代數與微積分）',
    nameEn: 'Mathematics Extended M2',
    short: 'M2',
    shortEn: 'M2',
    emoji: '',
    category: 'extended',
    priority: 'P0',
    hasMC: true,
    isActive: true,
    description: '微積分、矩陣、向量、數學歸納法。',
    descriptionEn: 'Calculus, matrices, vectors and mathematical induction.',
    accent: 'moss',
  },
  {
    id: 'm1',
    name: '數學 M1（微積分與統計）',
    nameEn: 'Mathematics Extended M1',
    short: 'M1',
    shortEn: 'M1',
    emoji: '',
    category: 'extended',
    priority: 'P0',
    hasMC: true,
    isActive: true,
    description: '微積分應用、二項分佈、常態分佈。',
    descriptionEn: 'Applications of calculus, binomial and normal distributions.',
    accent: 'moss',
  },

  // ── P1：理科核心 + 英文 ──
  {
    id: 'physics',
    name: '物理',
    nameEn: 'Physics',
    short: '物理',
    shortEn: 'Physics',
    emoji: '',
    category: 'elective',
    priority: 'P1',
    hasMC: true,
    isActive: true,
    description: '力學、電學、波動、熱學。',
    descriptionEn: 'Mechanics, electricity, waves and heat.',
    accent: 'mist',
  },
  {
    id: 'chemistry',
    name: '化學',
    nameEn: 'Chemistry',
    short: '化學',
    shortEn: 'Chemistry',
    emoji: '',
    category: 'elective',
    priority: 'P1',
    hasMC: true,
    isActive: true,
    description: '摩爾、酸鹼、氧化還原、化學鍵。',
    descriptionEn: 'Moles, acids and bases, redox and bonding.',
    accent: 'clay',
  },
  {
    id: 'biology',
    name: '生物',
    nameEn: 'Biology',
    short: '生物',
    shortEn: 'Biology',
    emoji: '',
    category: 'elective',
    priority: 'P1',
    hasMC: true,
    isActive: true,
    description: '細胞、遺傳、生態、人體系統。',
    descriptionEn: 'Cells, genetics, ecology and human body systems.',
    accent: 'sage',
  },
  {
    id: 'english',
    name: '英國語文',
    nameEn: 'English Language',
    short: '英文',
    shortEn: 'English',
    emoji: '',
    category: 'core',
    priority: 'P1',
    hasMC: true,
    isActive: true,
    description: 'Grammar、Vocabulary、Reading。',
    descriptionEn: 'Grammar, vocabulary and reading.',
    accent: 'rose',
  },

  // ── P2：必修中文 + 熱門選修 ──
  {
    id: 'chinese',
    name: '中國語文',
    nameEn: 'Chinese Language',
    short: '中文',
    shortEn: 'Chinese',
    emoji: '',
    category: 'core',
    priority: 'P2',
    hasMC: true,
    isActive: true,
    description: '字詞、成語、病句、修辭、文言、閱讀理解。',
    descriptionEn: 'Vocabulary, idioms, faulty sentences, rhetoric, classical Chinese and reading comprehension.',
    accent: 'rose',
  },
  {
    id: 'bafs',
    name: '企業、會計與財務概論',
    nameEn: 'BAFS',
    short: 'BAFS',
    shortEn: 'BAFS',
    emoji: '',
    category: 'elective',
    priority: 'P2',
    hasMC: true,
    isActive: true,
    description: '會計基礎、財務報表、財務比率、成本、商業概念。',
    descriptionEn: 'Accounting basics, financial statements, ratios, costing and business concepts.',
    accent: 'clay',
  },
  {
    id: 'ict',
    name: '資訊及通訊科技',
    nameEn: 'ICT',
    short: 'ICT',
    shortEn: 'ICT',
    emoji: '',
    category: 'elective',
    priority: 'P2',
    hasMC: true,
    isActive: true,
    description: '數字系統、程式編寫、數據庫、網絡。',
    descriptionEn: 'Number systems, programming, databases and networking.',
    accent: 'mist',
  },
  {
    id: 'economics',
    name: '經濟',
    nameEn: 'Economics',
    short: '經濟',
    shortEn: 'Econ',
    emoji: '',
    category: 'elective',
    priority: 'P2',
    hasMC: true,
    isActive: true,
    description: '微觀（需求供應、彈性、市場結構）與宏觀（國民收入、通脹、國際貿易）。',
    descriptionEn: 'Micro (demand–supply, elasticity, market structures) and macro (national income, inflation, trade).',
    accent: 'sage',
  },
  {
    id: 'csd',
    name: '公民與社會發展',
    nameEn: 'Citizenship & Social Development',
    short: '公民',
    shortEn: 'CSD',
    emoji: '',
    category: 'core',
    priority: 'P2',
    hasMC: true,
    isActive: true,
    description: '三大主題：「一國兩制」下的香港、改革開放以來的國家、互聯相依的當代世界。重議題分析與多角度論證。',
    descriptionEn: 'Three themes: Hong Kong under One Country Two Systems, the nation since reform and opening-up, and the interconnected contemporary world. Emphasises issue analysis and multi-perspective reasoning.',
    accent: 'mist',
  },

  // ── P3：人文科目 ──
  {
    id: 'chinese-history',
    name: '中國歷史',
    nameEn: 'Chinese History',
    short: '中史',
    shortEn: 'Chi Hist',
    emoji: '',
    category: 'elective',
    priority: 'P3',
    hasMC: true,
    isActive: true,
    launchDate: '2026 年 11 月',
    description: '歷代政治、文化、制度演變。',
    descriptionEn: 'Politics, culture and institutional change across dynasties.',
    accent: 'clay',
  },
  {
    id: 'history',
    name: '歷史',
    nameEn: 'History',
    short: '歷史',
    shortEn: 'History',
    emoji: '',
    category: 'elective',
    priority: 'P3',
    hasMC: true,
    isActive: true,
    launchDate: '2026 年 11 月',
    description: '20 世紀亞洲與世界局勢。',
    descriptionEn: '20th-century Asia and the wider world.',
    accent: 'stone',
  },
  {
    id: 'geography',
    name: '地理',
    nameEn: 'Geography',
    short: '地理',
    shortEn: 'Geog',
    emoji: '',
    category: 'elective',
    priority: 'P3',
    hasMC: true,
    isActive: true,
    description: '板塊、河流地貌、氣候、城市發展、地圖技巧。',
    descriptionEn: 'Plate tectonics, river landforms, climate, urban development and map skills.',
    accent: 'stone',
  },
  {
    id: 'chinese-literature',
    name: '中國文學',
    nameEn: 'Chinese Literature',
    short: '中文學',
    shortEn: 'Chi Lit',
    emoji: '',
    category: 'elective',
    priority: 'P3',
    hasMC: true,
    isActive: true,
    launchDate: '2027 年第一季',
    description: '文學賞析、創作、文體分析。',
    descriptionEn: 'Literary appreciation, creative writing and genre analysis.',
    accent: 'rose',
  },
  {
    id: 'english-literature',
    name: '英語文學',
    nameEn: 'Literature in English',
    short: '英文學',
    shortEn: 'Eng Lit',
    emoji: '',
    category: 'elective',
    priority: 'P3',
    hasMC: true,
    isActive: true,
    launchDate: '2027 年第一季',
    description: '詩歌、小說、戲劇賞析。',
    descriptionEn: 'Appreciation of poetry, prose and drama.',
    accent: 'rose',
  },
  {
    id: 'ethics-religious',
    name: '倫理與宗教',
    nameEn: 'Ethics & Religious Studies',
    short: '倫宗',
    shortEn: 'E&RS',
    emoji: '',
    category: 'elective',
    priority: 'P3',
    hasMC: true,
    isActive: true,
    description: '規範倫理理論、應用倫理、道德推理，及基督宗教與佛教傳統的教義與倫理回應。',
    descriptionEn: 'Normative ethical theories, applied ethics, moral reasoning, and the teachings and ethical responses of the Christian and Buddhist traditions.',
    accent: 'stone',
  },

  // ── P4：冷門科目 ──
  {
    id: 'ths',
    name: '旅遊與款待',
    nameEn: 'Tourism & Hospitality',
    short: 'THS',
    shortEn: 'THS',
    emoji: '',
    category: 'elective',
    priority: 'P4',
    hasMC: true,
    isActive: true,
    launchDate: '2027 年',
    description: '旅遊業、款待業營運與服務。',
    descriptionEn: 'Tourism and hospitality operations and service.',
    accent: 'mist',
  },
  {
    id: 'health-management',
    name: '健康管理與社會關懷',
    nameEn: 'Health Management & Social Care',
    short: '健社',
    shortEn: 'HMSC',
    emoji: '',
    category: 'elective',
    priority: 'P4',
    hasMC: true,
    isActive: true,
    launchDate: '2027 年',
    description: '健康概念、社會關懷、照顧服務。',
    descriptionEn: 'Health concepts, social care and caring services.',
    accent: 'rose',
  },
  {
    id: 'design-tech',
    name: '設計與應用科技',
    nameEn: 'Design & Applied Technology',
    short: 'DAT',
    shortEn: 'DAT',
    emoji: '',
    category: 'elective',
    priority: 'P4',
    hasMC: true,
    isActive: true,
    launchDate: '2027 年',
    description: '設計流程、結構、材料與工藝。',
    descriptionEn: 'Design process, structures, materials and craft.',
    accent: 'stone',
  },
  {
    id: 'visual-arts',
    name: '視覺藝術',
    nameEn: 'Visual Arts',
    short: '視藝',
    shortEn: 'VA',
    emoji: '',
    category: 'elective',
    priority: 'P4',
    hasMC: true,
    isActive: true,
    launchDate: '2027 年',
    description: '藝術評賞、創作實踐。',
    descriptionEn: 'Art appreciation and creative practice.',
    accent: 'rose',
  },
  {
    id: 'music',
    name: '音樂',
    nameEn: 'Music',
    short: '音樂',
    shortEn: 'Music',
    emoji: '',
    category: 'elective',
    priority: 'P4',
    hasMC: true,
    isActive: true,
    description: '西洋與中國音樂、指定曲目知識題（無音頻，非聆聽練習）、創作與演奏知識。',
    descriptionEn: 'Western and Chinese music and set-work knowledge questions (no audio; not listening practice), plus composing and performing knowledge.',
    accent: 'stone',
  },
  {
    id: 'pe',
    name: '體育',
    nameEn: 'Physical Education',
    short: '體育',
    shortEn: 'PE',
    emoji: '',
    category: 'elective',
    priority: 'P4',
    hasMC: true,
    isActive: true,
    launchDate: '2027 年',
    description: '運動科學、人體解剖、體育文化。',
    descriptionEn: 'Sports science, human anatomy and physical culture.',
    accent: 'sage',
  },
  {
    id: 'technology-living',
    name: '科技與生活',
    nameEn: 'Technology and Living',
    short: '科生',
    shortEn: 'Tech&Living',
    emoji: '',
    category: 'elective',
    priority: 'P4',
    hasMC: true,
    isActive: true,
    launchDate: '2027 年',
    description: '食物科學與營養、膳食計劃、食物安全、纖維布料與時尚設計、消費與可持續。',
    descriptionEn: 'Food science and nutrition, meal planning, food safety, fibres and fashion design, and sustainable consumption.',
    accent: 'clay',
  },
]

export function getSubject(id: string): SubjectMeta | undefined {
  return subjects.find((s) => s.id === id)
}

/**
 * Search-result description for a subject page (2026-09-29).
 * The bare topic list was only 10–20 characters for most subjects, which search
 * engines tend to replace with arbitrary page text. Every claim here is checked:
 * all live questions carry an explanation (subject-copy.test.mts), and the site has
 * no ads or paid tier (charter §1.3).
 */
export function subjectMetaDescription(s: SubjectMeta): string {
  if (s.status === 'coming-soon') {
    return `${s.name}：${s.description}開放後會喺呢度公佈，唔好當而家有練習。`
  }
  return `${s.name}免費 MC 練習：${s.description}每題附解析，無廣告。`
}

export function isComingSoon(s: SubjectMeta): boolean {
  return s.status === 'coming-soon'
}

export function getActiveSubjects(): SubjectMeta[] {
  return subjects.filter((s) => s.isActive)
}

export const priorityLabels: Record<Priority, { label: string; desc: string }> = {
  P0: { label: 'P0 · 核心必爭', desc: '最多考生、最易改寫、即時批改' },
  P1: { label: 'P1 · 理科核心', desc: '理科生核心 + 必修英文，MC 易自動批改' },
  P2: { label: 'P2 · 必修與熱門選修', desc: '必修中文 + 熱門選修科' },
  P3: { label: 'P3 · 人文科目', desc: '需大量內容改寫的人文與文學科' },
  P4: { label: 'P4 · 其他選修', desc: '冷門科目、後期逐步補上' },
}

export const priorityOrder: Priority[] = ['P0', 'P1', 'P2', 'P3', 'P4']
