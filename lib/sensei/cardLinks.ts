// 知識卡 → 課題練習深連結（2026-12-16 完善查概念）。
// 以前查到卡只去科目筆記頁，學生要自己再搵課題。而家直接去對應課題練習。
// 課題 id 對齊 app/subjects/topicCatalog.ts；lib/__tests__/sensei-card-links.test.mts 核對存在。
import type { KnowledgeCard } from '@/data/sensei/types'

const PRACTICE_TOPIC_BY_CARD: Record<string, string> = {
  // 數學
  'ma-discriminant': 'quadratic_equations',
  'ma-sum-product-roots': 'quadratic_equations',
  'ma-complete-square': 'quadratic_equations',
  'ma-quadratic-inequality': 'inequalities_linear_programming',
  'ma-identity-vs-equation': 'more_polynomials',
  'ma-factor-remainder': 'more_polynomials',
  'ma-log-laws': 'exp_log_functions',
  'ma-transformations': 'more_graphs_functions',
  'ma-absolute-value': 'more_equations',
  'ma-substitution': 'more_equations',
  'ma-s-central': 'measures_of_dispersion',
  'ma-s-sd': 'measures_of_dispersion',
  'ma-s-sd-transform': 'measures_of_dispersion',
  'ma-s-boxplot': 'measures_of_dispersion',
  'ma-s-cumulative': 'measures_of_dispersion',
  'ma-s-correlation': 'uses_and_abuses_of_statistics',
  'ma-s-sampling': 'uses_and_abuses_of_statistics',
  'ma-s-misleading': 'uses_and_abuses_of_statistics',
  'ma-s-mutually-exclusive': 'more_about_probability',
  'ma-s-conditional': 'more_about_probability',
  // 經濟
  'ec-g-demand-shift': 'market_and_price',
  'ec-g-supply-shift': 'market_and_price',
  'ec-g-both-shift': 'market_and_price',
  'ec-g-price-ceiling': 'efficiency_equity_and_the_role_of_government',
  'ec-g-price-floor': 'efficiency_equity_and_the_role_of_government',
  'ec-g-tax-incidence': 'efficiency_equity_and_the_role_of_government',
  'ec-g-elasticity-revenue': 'market_and_price',
  'ec-g-external-cost': 'efficiency_equity_and_the_role_of_government',
  'ec-g-subsidy': 'efficiency_equity_and_the_role_of_government',
  'ec-g-reading': 'market_and_price',
  'ec-public-good': 'efficiency_equity_and_the_role_of_government',
  'ec-free-rider': 'efficiency_equity_and_the_role_of_government',
  'ec-entrepreneurship': 'basic_economic_concepts',
  'ec-opportunity-cost': 'basic_economic_concepts',
  'ec-marginal': 'basic_economic_concepts',
  'ec-ppc': 'basic_economic_concepts',
  'ec-price-elasticity': 'market_and_price',
  'ec-surplus': 'efficiency_equity_and_the_role_of_government',
  'ec-market-failure': 'efficiency_equity_and_the_role_of_government',
  'ec-externality': 'efficiency_equity_and_the_role_of_government',
  // 中國語文
  'zh-c-cilei': 'reading_classical',
  'zh-c-jushi': 'reading_classical',
  'zh-c-duoyi': 'reading_classical',
  'zh-c-xuci': 'reading_classical',
  'zh-c-gujin': 'reading_classical',
  'zh-lunren-li': 'reading_classical',
  'zh-yuwo-benxin': 'reading_classical',
  'zh-xiaoyaoyou-youdai': 'reading_classical',
  'zh-quanxue-biyu': 'reading_classical',
  'zh-lianpo-xianguo': 'reading_classical',
  'zh-chushibiao-fencun': 'reading_classical',
  'zh-shishuo-biaozhun': 'reading_classical',
  'zh-yueyanglou-xianyou': 'reading_classical',
  'zh-liuguolun-jiegu': 'reading_classical',
  'zh-crosstext-kunjing': 'reading_classical',
  'zh-w-shenti': 'p2_writing_essay',
  'zh-w-liyi': 'p2_writing_essay',
  'zh-w-jiegou': 'p2_writing_essay',
  'zh-w-lizheng': 'p2_writing_essay',
  'zh-w-juti': 'p2_writing_essay',
  // 英國語文（卷二寫作卡對應 Part B；卷三綜合任務題庫未有對應課題，只去科目練習）
  'en-reg-audience': 'p2_writing_partb',
  'en-reg-contractions': 'p2_writing_partb',
  'en-reg-phrasal': 'p2_writing_partb',
  'en-reg-hedging': 'p2_writing_partb',
  'en-reg-letter': 'p2_writing_partb',
  'en-reg-speech': 'p2_writing_partb',
  'en-reg-cohesion': 'p2_writing_partb',
  'en-reg-overgeneral': 'p2_writing_partb',
  'en-reg-variety': 'p2_writing_partb',
  'en-reg-mixed': 'p2_writing_partb',
}

export function practiceHrefForCard(card: KnowledgeCard): string {
  const topic = PRACTICE_TOPIC_BY_CARD[card.id]
  return topic
    ? `/practice?subject=${encodeURIComponent(card.subject)}&topic=${encodeURIComponent(topic)}`
    : `/practice?subject=${encodeURIComponent(card.subject)}`
}

export function hasPracticeTopic(card: KnowledgeCard): boolean {
  return card.id in PRACTICE_TOPIC_BY_CARD
}

export const CARD_PRACTICE_TOPICS = PRACTICE_TOPIC_BY_CARD
