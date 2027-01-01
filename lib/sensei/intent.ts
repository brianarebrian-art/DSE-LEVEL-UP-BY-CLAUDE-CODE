// ============================================================================
// lib/sensei/intent.ts —— 意圖識別（純規則，零機器學習、零套件、零向量搜索）
// ----------------------------------------------------------------------------
// 學生打一句嘢，我哋純字串比對搵出最相關嘅知識卡。
// 2026-12-16 完善查概念：
//   - 英文查詢搵到中文關鍵字卡（別名表 + 英文內容詞比對），唔再只限英文卡
//   - 簡體字輸入自動對應繁體關鍵字（判别式 → 判別式）
//   - 部分詞命中（判別 → 判別式），但門檻守住：唔相干仍然係 miss
//   - 全形／標點／大小寫唔影響命中
// ⚠️ 呢度【唔會生成任何內容】。搵唔到卡就老實講搵唔到 —— 唔准砌一個答案出嚟。
// ============================================================================
import type { KnowledgeCard } from '@/data/sensei/types'

/** 常見簡體 → 繁體（只覆蓋知識卡關鍵字會出現嘅字，唔做全表轉換）。 */
const SIMPLIFIED_TO_TRADITIONAL: Record<string, string> = {
  别: '別', 词: '詞', 义: '義', 语: '語', 论: '論', 劝: '勸', 学: '學', 乐: '樂',
  楼: '樓', 记: '記', 师: '師', 说: '說', 国: '國', 审: '審', 题: '題', 结构: '結構',
  例证: '例證', 供给: '供給', 价格: '價格', 税: '稅', 弹性: '彈性', 总: '總',
  收益: '收益', 外部: '外部', 补贴: '補貼', 读图: '讀圖', 共用品: '共用品',
  搭便车: '搭便車', 企业: '企業', 机会: '機會', 边际: '邊際', 生产: '生產',
  曲线: '曲線', 需求: '需求', 消费者: '消費者', 剩余: '剩餘', 市场: '市場',
  失灵: '失靈', 两: '兩', 积: '積', 顶点: '頂點', 极: '極', 值: '值',
  不等式: '不等式', 恒: '恆', 因式: '因式', 余: '餘', 对数: '對數', 函数: '函數',
  图像: '圖像', 变换: '變換', 绝对: '絕對', 换元: '換元', 平均数: '平均數',
  中位数: '中位數', 众数: '眾數', 标准: '標準', 数据: '數據', 统计: '統計',
  累积: '累積', 频数: '頻數', 相关: '相關', 抽样: '抽樣', 偏差: '偏差',
  误导: '誤導', 互斥: '互斥', 独立: '獨立', 条件: '條件', 机率: '機率',
  概率: '概率', 实根: '實根', 抛物线: '拋物線', 交点: '交點', 变化: '變化',
  移动: '移動', 同时: '同時', 上限: '上限', 下限: '下限', 归宿: '歸宿',
  职能: '職能', 可能: '可能', 改变: '改變',
}

function toTraditional(s: string): string {
  let out = s
  for (const [from, to] of Object.entries(SIMPLIFIED_TO_TRADITIONAL)) {
    if (from !== to && out.includes(from)) out = out.split(from).join(to)
  }
  return out
}

/** 剝走標點同空白，令「共用品，係咩？」同「共用品係咩」一樣；全形轉半形。 */
export function normalise(s: string): string {
  return toTraditional(s.normalize('NFKC').toLowerCase())
    .replace(/[\s，。、；：！？,.;:!?\"'「」『』（）()《》〈〉【】\[\]·・\-—_/\\|]/g, '')
}

/**
 * 英文別名 → 卡片關鍵字（搜尋用，唔係內容）。
 * 英文介面學生打 discriminant，要搵到關鍵字係「判別式」嘅卡。
 */
const ENGLISH_ALIASES: Record<string, string[]> = {
  discriminant: ['判別式'],
  'free rider': ['搭便車'],
  'public good': ['共用品'],
  'public goods': ['共用品'],
  'opportunity cost': ['機會成本'],
  elasticity: ['彈性'],
  'price elasticity': ['需求價格彈性', '彈性'],
  externality: ['外部性', '外部成本'],
  'external cost': ['外部成本'],
  quadratic: ['二次方程'],
  logarithm: ['對數'],
  'log laws': ['對數定律'],
  'standard deviation': ['標準差'],
  'conditional probability': ['條件機率'],
  probability: ['機率'],
  'price ceiling': ['價格上限'],
  'price floor': ['價格下限'],
  subsidy: ['補貼'],
  'tax incidence': ['稅項歸宿'],
  surplus: ['盈餘'],
  'market failure': ['市場失靈'],
  marginal: ['邊際'],
  'supply shift': ['供給改變'],
  'demand shift': ['需求改變'],
  'box plot': ['箱形圖'],
  median: ['中位數'],
  mode: ['眾數'],
  mean: ['平均數'],
  correlation: ['相關'],
  'sampling bias': ['抽樣偏差'],
  'mutually exclusive': ['互斥'],
  'completing the square': ['完成平方'],
  vertex: ['頂點'],
  'factor theorem': ['因式定理'],
  'remainder theorem': ['餘式定理'],
  'absolute value': ['絕對值'],
  substitution: ['換元法'],
  'cumulative frequency': ['累積頻數'],
  'production possibility': ['生產可能性曲線'],
  entrepreneurship: ['企業家職能'],
  'sum of roots': ['兩根之和'],
  'product of roots': ['兩根之積'],
  identity: ['恆等式'],
  inequality: ['不等式'],
  transformation: ['圖像變換'],
  register: ['register'],
  paraphrase: ['paraphrasing'],
  paraphrasing: ['paraphrasing'],
  trends: ['trends', 'data'],
  supply: ['供給曲線'],
  demand: ['需求曲線'],
  // 廣東話／口語講法 → 卡片用詞
  '需求移動': ['需求改變'],
  '供給移動': ['供給改變'],
  '供求': ['需求曲線', '供給曲線'],
  '搭便車': ['搭便車'],
  '免費搭車': ['搭便車'],
  '配方法': ['完成平方'],
  '會移動': ['平移'],
  '曲線移動': ['平移'],
  '平均': ['平均數'],
  '中位': ['中位數'],
}

const ENGLISH_STOPWORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'what', 'why', 'how', 'do', 'does', 'in', 'of',
  'to', 'and', 'or', 'for', 'with', 'between', 'difference', 'explain', 'me',
  'i', 'my', 'can', 'when', 'which', 'this', 'that', 'it', 'on', 'at', 'by',
])

function englishTokens(s: string): string[] {
  return s.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !ENGLISH_STOPWORDS.has(w))
}

/** 中文雙字組，用嚟計部分命中（判別 → 判別式）。 */
function cjkBigrams(s: string): string[] {
  const chars = [...s].filter((c) => /[\u4e00-\u9fff]/.test(c))
  const out: string[] = []
  for (let i = 0; i + 1 < chars.length; i++) out.push(chars[i] + chars[i + 1])
  return out
}

export interface Match {
  card: KnowledgeCard
  score: number
  hits: string[]
}

export function rankCards(input: string, cards: readonly KnowledgeCard[], limit = 3): Match[] {
  const q = normalise(input)
  if (!q) return []
  const qTokens = englishTokens(input)
  const qBigrams = new Set(cjkBigrams(q))

  // 英文別名展開：discriminant → 判別式，再用中文關鍵字比對。
  const aliasTerms: string[] = []
  const lower = input.toLowerCase()
  for (const [en, zhTerms] of Object.entries(ENGLISH_ALIASES)) {
    if (lower.includes(en)) aliasTerms.push(...zhTerms)
  }

  const out: Match[] = []
  for (const card of cards) {
    const hits: string[] = []
    let score = 0
    let strong = false

    const topic = normalise(card.topic)
    if (topic && q.includes(topic)) { score += 8; hits.push(card.topic); strong = true }
    if (card.subTopic && q.includes(normalise(card.subTopic))) { score += 4; hits.push(card.subTopic); strong = true }

    for (const kw of card.keywords) {
      const k = normalise(kw)
      // 英文關鍵字要成詞命中，唔可以俾 photosynthesis 命中 synthesis。
      const latin = /^[a-z0-9 ]+$/.test(kw.toLowerCase())
      const matchedKw = latin
        ? new RegExp(`(^|[^a-z])${k}([^a-z]|$)`).test(q)
        : Boolean(k && q.includes(k))
      if (matchedKw) { score += 4; hits.push(kw); strong = true }
    }
    // 部分詞：學生打「判別」「搭便」都應該搵到，唔使打足全名。
    if (q.length >= 2 && /[\u4e00-\u9fff]/.test(q)) {
      if (topic.includes(q) || card.keywords.some((kw) => normalise(kw).includes(q))) {
        score += 3; if (!hits.length) hits.push(card.topic); strong = true
      }
    }
    for (const term of aliasTerms) {
      const t = normalise(term)
      // 別名同課題名完全相同最重，避免 opportunity cost 排咗 PPC 卡第一。
      const tier = topic === t ? 8
        : card.keywords.some((kw) => normalise(kw) === t) ? 6
        : topic.includes(t) || card.keywords.some((kw) => normalise(kw).includes(t)) ? 3
        : 0
      if (tier > 0 && !hits.includes(term)) { score += tier; hits.push(term); strong = true }
    }

    // 英文內容詞比對：至少兩個不同詞命中先計，單一泛詞（graph）唔足以出卡。
    if (qTokens.length) {
      const enText = [card.topic, card.conceptEn ?? '', card.exampleEn ?? '', card.keywords.join(' ')]
        .join(' ').toLowerCase()
      const enWords = new Set(englishTokens(enText))
      const matched = qTokens.filter((w) => enWords.has(w))
      if (matched.length >= 2) {
        score += Math.min(matched.length, 4)
        hits.push(...matched.slice(0, 3))
        strong = true
      }
    }

    // 中文部分命中：查詢雙字組同課題／關鍵字重疊。只作輔助排序，
    // 冇強命中嗰陣要至少兩個雙字組重疊先出卡，守住 miss 唔亂出。
    if (qBigrams.size) {
      const cardText = [card.topic, card.subTopic ?? '', ...card.keywords].join('')
      const cardBigrams = new Set(cjkBigrams(normalise(cardText)))
      let overlap = 0
      for (const b of qBigrams) if (cardBigrams.has(b)) overlap++
      if (overlap > 0) {
        score += Math.min(overlap, 3)
        if (overlap >= 2) strong = true
        if (!hits.length && overlap >= 2) hits.push(card.topic)
      }
    }

    if (strong && score > 0) out.push({ card, score, hits: [...new Set(hits)] })
  }

  return out
    .sort((a, b) => b.score - a.score || a.card.id.localeCompare(b.card.id))
    .slice(0, limit)
}
