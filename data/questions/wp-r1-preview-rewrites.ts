// WP-R1 preview rewrites.
// Applied when a bank module finishes building its array. Practice loaders are
// not changed. Merging this branch would change the bundled question text.
// These rewrites are not a verified DSE +10% claim and are not teacher-reviewed.
import { WP_R1_IDS } from './wp-r1-ids'

export interface WpR1StemQuestion {
  id: string
  content?: string
  contentEn?: string
  options?: string[]
  optionsEn?: string[]
  correctIndex?: number
  explanation?: string
  explanationEn?: string
}

type Patch = Pick<WpR1StemQuestion, 'content' | 'contentEn' | 'options' | 'optionsEn' | 'correctIndex' | 'explanation' | 'explanationEn'>

const rewritten = new WeakSet<object>()

/** Ids whose stems were replaced during bank construction. */
export const wpR1RewrittenIds = new Set<string>()

function fail(id: string, detail: string): never {
  throw new Error(`WP-R1 rewrite failed for ${id}: ${detail}`)
}

function mathGroups(stem: string): string[] {
  return [...stem.matchAll(/\$([^$]+)\$/g)].map((m) => m[1])
}

function takeGroups(stem: string, id: string, count: number): string[] {
  const groups = mathGroups(stem)
  if (groups.length !== count) fail(id, `expected ${count} math groups, found ${groups.length}`)
  return groups
}

const ACID_EN: Record<string, string> = {
  '鹽酸': 'hydrochloric acid',
  '硝酸': 'nitric acid',
  '氫溴酸': 'hydrobromic acid',
}

const MEDIUM_EN: Record<string, string> = {
  '玻璃': 'glass',
  '塑膠': 'plastic',
  '水晶': 'quartz',
  '樹脂': 'resin',
}

const TRAIT_EN: Record<string, string> = {
  '圓粒': 'round seeds',
  '紅花': 'red flowers',
  '高莖': 'tall stems',
  '黑毛': 'a black coat',
}

function chemistry(id: string): Patch {
  const m = /^cb_ab1_(\d+)_(.+)$/.exec(id)
  if (!m) fail(id, 'acid id')
  const k = m[1]
  const acid = m[2]
  const en = ACID_EN[acid]
  if (!en) fail(id, `unknown acid ${acid}`)
  return {
    content: `實驗室有一瓶${acid}，測得其中氫離子濃度為 $10^{-${k}}$ mol/dm³。該溶液的 pH 值是多少？`,
    contentEn: `A school laboratory has a bottle of ${en}. The hydrogen ion concentration in it is $10^{-${k}}$ mol/dm³. What is the pH of this solution?`,
  }
}

function optics(q: WpR1StemQuestion): Patch {
  const label = q.id.split('_').slice(3).join('_')
  const en = MEDIUM_EN[label]
  if (!en) fail(q.id, `unknown medium ${label}`)
  const speed = q.content?.match(/速率為 \$([^$]+)\$ m\/s/)
  if (!speed) fail(q.id, 'speed not found')
  return {
    content: `一束光在${label}中的速率為 $${speed[1]}$ m/s。真空中的光速為 $3 \\times 10^{8}$ m/s。求這種${label}的折射率。`,
    contentEn: `A beam of light travels at $${speed[1]}$ m/s in ${en}. The speed of light in a vacuum is $3 \\times 10^{8}$ m/s. Find the refractive index of this ${en}.`,
  }
}

function genetics(id: string): Patch {
  const rest = id.slice('biob_gl2_'.length)
  const allDominant = rest.endsWith('_子代全為顯性')
  const half = rest.endsWith('_子代顯性與隱')
  if (!allDominant && !half) fail(id, 'outcome')
  const trait = rest.slice(0, allDominant ? -'_子代全為顯性'.length : -'_子代顯性與隱'.length)
  const traitEn = TRAIT_EN[trait]
  if (!traitEn) fail(id, `unknown trait ${trait}`)
  const outcomeZh = allDominant ? '子代全部表現顯性' : '子代之中顯性與隱性各佔一半'
  const outcomeEn = allDominant
    ? 'every offspring shows the dominant trait'
    : 'half of the offspring show the dominant trait and half show the recessive trait'
  return {
    content: `有一株植株表現顯性的${trait}，但未知它是純合還是雜合。將它與隱性純合植株測交，結果${outcomeZh}。由此可以推斷甚麼？`,
    contentEn: `A plant shows the dominant form of ${traitEn}, but it is unknown whether that plant is homozygous. It is test-crossed with a homozygous recessive plant, and ${outcomeEn}. Which conclusion follows?`,
  }
}

function cardiac(q: WpR1StemQuestion): Patch {
  const stroke = q.content?.match(/(\d+) 毫升/)
  const hr = q.content?.match(/(\d+) 次/)
  if (!stroke || !hr) fail(q.id, 'cardiac numbers')
  if (q.id.startsWith('biob_hb1_')) {
    return {
      content: `一名靜坐的成年人，心搏量為 ${stroke[1]} 毫升，心率為每分鐘 ${hr[1]} 次。心輸出量是多少公升／分鐘？`,
      contentEn: `An adult sitting quietly has a stroke volume of ${stroke[1]} mL and a heart rate of ${hr[1]} beats per minute. What is the cardiac output in litres per minute?`,
    }
  }
  if (q.id.startsWith('biob2_ch1_')) {
    return {
      content: `一名剛完成緩步的成年人，心搏量為 ${stroke[1]} 毫升，心率為每分鐘 ${hr[1]} 次。心輸出量是多少公升／分鐘？`,
      contentEn: `An adult has just finished a slow walk. The stroke volume is ${stroke[1]} mL and the heart rate is ${hr[1]} beats per minute. What is the cardiac output in litres per minute?`,
    }
  }
  fail(q.id, 'cardiac prefix')
}

function arithmetic(q: WpR1StemQuestion): Patch {
  const [a, d, n] = takeGroups(q.content ?? '', q.id, 3)
  if (q.id.startsWith('math_seq_ap_')) {
    return {
      content: `書架由第一層起，每層書本數構成等差數列，首項為 $${a}$ 本，公差為 $${d}$ 本。第 $${n}$ 層有多少本？`,
      contentEn: `Starting from the first shelf, the number of books on each shelf forms an arithmetic sequence with first term $${a}$ and common difference $${d}$. How many books are on shelf $${n}$?`,
    }
  }
  return {
    content: `某等差數列的首項是 $${a}$，公差是 $${d}$。求這個數列的第 $${n}$ 項。`,
    contentEn: `The first term of an arithmetic progression is $${a}$ and the common difference is $${d}$. Find term number $${n}$.`,
  }
}

function geometric(q: WpR1StemQuestion): Patch {
  const [a, r, n] = takeGroups(q.content ?? '', q.id, 3)
  if (q.id.startsWith('math_seq_gp_')) {
    return {
      content: `培養皿中的細菌數量按等比數列增加，首項為 $${a}$，公比為 $${r}$。第 $${n}$ 項是多少？`,
      contentEn: `The number of bacteria in a culture dish increases in a geometric sequence with first term $${a}$ and common ratio $${r}$. What is term $${n}$?`,
    }
  }
  return {
    content: `一等比數列的首項為 $${a}$，公比為 $${r}$。它的第 $${n}$ 項等於多少？`,
    contentEn: `A geometric progression has first term $${a}$ and common ratio $${r}$. What is the value of term $${n}$?`,
  }
}

function quadraticSum(q: WpR1StemQuestion): Patch {
  const eq = q.content?.match(/\$([^$]*?= 0)\$/)
  if (!eq) fail(q.id, 'equation')
  if (q.id.startsWith('mp_k3_')) {
    return {
      content: `方程 $${eq[1]}$ 的兩根為 $\\alpha$ 與 $\\beta$。不求兩根，直接計算 $\\alpha^2 + \\beta^2$。`,
      contentEn: `The equation $${eq[1]}$ has roots $\\alpha$ and $\\beta$. Find $\\alpha^2 + \\beta^2$ without solving for the roots.`,
    }
  }
  return {
    content: `已知 $\\alpha$ 與 $\\beta$ 是方程 $${eq[1]}$ 的根。$\\alpha^2 + \\beta^2$ 等於多少？`,
    contentEn: `Given that $\\alpha$ and $\\beta$ are the roots of $${eq[1]}$, what is $\\alpha^2 + \\beta^2$?`,
  }
}

function minimum(q: WpR1StemQuestion): Patch {
  const eq = q.content?.match(/\$f\(x\)\s*=\s*([^$]+)\$/)
  if (!eq) fail(q.id, 'quadratic expression')
  const body = eq[1]
  if (q.id.startsWith('m1_h2_')) {
    return {
      content: `開口向上的拋物線由 $f(x) = ${body}$ 描述。它的最小值是多少？`,
      contentEn: `A parabola opening upwards is given by $f(x) = ${body}$. What is its minimum value?`,
    }
  }
  if (q.id.startsWith('m2_camin_')) {
    // Keep the Chinese stem. These two items share a digit-only family with
    // unrewritten siblings, and that family mixes medium and hard labels.
    // A new Chinese skeleton would move them out and stale the override file.
    return {
      content: q.content,
      contentEn: `Find the minimum value of the quadratic $f(x) = ${body}$.`,
    }
  }
  return {
    content: `函數 $f(x) = ${body}$ 在頂點取得最小值。該最小值是多少？`,
    contentEn: `The quadratic $f(x) = ${body}$ reaches its minimum at the vertex. What is that minimum value?`,
  }
}

function linearSystem(q: WpR1StemQuestion): Patch {
  const block = q.content?.match(/\\begin\{cases\}[\s\S]*?\\end\{cases\}/)
  if (!block) fail(q.id, 'system')
  const system = block[0]
  if (q.id.startsWith('m2_h1_')) {
    return {
      content: `用克拉瑪法則解 $${system}$，求 $x$。`,
      contentEn: `Use Cramer's rule to solve $${system}$ for $x$.`,
    }
  }
  return {
    content: `下列聯立方程有唯一解：$${system}$。$x$ 的值是多少？`,
    contentEn: `The simultaneous equations $${system}$ have a unique solution. What is the value of $x$?`,
  }
}

function irrational(id: string): Patch {
  if (id === 'math_fl_ns08') {
    return {
      content: '下列各式化簡之後，哪一個必定仍然是無理數？',
      contentEn: 'After simplifying, which of the following expressions must still be an irrational number?',
    }
  }
  return {
    content: '下列四個數之中，哪一個必定是無理數？',
    contentEn: 'Which one of the following four numbers must be irrational?',
  }
}

function specialZones(id: string): Patch {
  if (id === 'csd_rf_47') {
    return {
      content: '從政策設計看，改革開放初期的經濟特區主要承擔哪一種角色？',
      contentEn: 'In terms of policy design, which role did the special economic zones mainly take on in the early years of reform and opening-up?',
    }
  }
  return {
    content: '設立深圳等經濟特區，對改革開放初期的中國而言，最主要的作用是甚麼？',
    contentEn: 'For China in the early reform period, what was the main purpose of setting up special economic zones such as Shenzhen?',
  }
}

function opportunityCost(id: string): Patch {
  if (id === 'econ_oc_1') {
    return {
      content: '陳同學星期六下午只能選擇一項：到書店整理書籍（可得 \\$180）、參加免費的社區步行導覽，或替補習社批改短文（可得 \\$260）。若選擇社區步行導覽，機會成本是多少？',
      contentEn: 'On Saturday afternoon, Chan can choose only one activity: sorting books at a bookshop for \\$180, joining a free guided community walk, or marking short essays for a tutorial centre for \\$260. If Chan joins the walk, what is the opportunity cost?',
      options: ['\\$260', '\\$180', '\\$440', '\\$0'],
      optionsEn: ['\\$260', '\\$180', '\\$440', '\\$0'],
      correctIndex: 0,
      explanation: '機會成本是被放棄的替代方案之中價值最高的一項。批改短文可得 \\$260，高於整理書籍的 \\$180，所以機會成本是 \\$260。把兩項收入相加，或因為導覽不收費而當作零，都不符合定義。',
      explanationEn: 'Opportunity cost is the highest-valued alternative given up. Marking essays pays \\$260, which is more than \\$180 for sorting books, so the opportunity cost is \\$260. Adding the two amounts, or answering zero because the walk is free, does not match the definition.',
    }
  }
  return {
    content: '星期日下午，林同學只能三選一：替鄰居照料盆栽（可得 \\$320）、留在家中休息（沒有金錢收入），或到實驗室擔任兼職（可得 \\$275）。若選擇留在家中休息，機會成本是多少？',
    contentEn: 'On Sunday afternoon, Lin can choose only one of three activities: looking after a neighbour\'s potted plants for \\$320, resting at home with no money earned, or taking a part-time shift in a laboratory for \\$275. If Lin rests at home, what is the opportunity cost?',
    options: ['\\$320', '\\$275', '\\$595', '\\$0'],
    optionsEn: ['\\$320', '\\$275', '\\$595', '\\$0'],
    correctIndex: 0,
    explanation: '機會成本只計算所放棄的最佳替代方案。照料盆栽可得 \\$320，高於實驗室兼職的 \\$275，所以機會成本是 \\$320。兩項收入之和，以及零，都不是機會成本。',
    explanationEn: 'Opportunity cost counts only the best alternative given up. Looking after the plants pays \\$320, which is more than \\$275 for the laboratory shift, so the opportunity cost is \\$320. The sum of the two amounts, and zero, are not the opportunity cost.',
  }
}

function patchFor(q: WpR1StemQuestion): Patch {
  const id = q.id
  if (id.startsWith('cb_ab1_')) return chemistry(id)
  if (id.startsWith('pb_op1_')) return optics(q)
  if (id.startsWith('biob_gl2_')) return genetics(id)
  if (id.startsWith('biob_hb1_') || id.startsWith('biob2_ch1_')) return cardiac(q)
  if (id.startsWith('math_seq_ap_') || id.startsWith('mb_m2_')) return arithmetic(q)
  if (id.startsWith('math_seq_gp_') || id.startsWith('mb_m3_')) return geometric(q)
  if (id.startsWith('mp_k3_') || id.startsWith('mb_h1_')) return quadraticSum(q)
  if (id === 'math_fl_ns08' || id === 'math_imp_033') return irrational(id)
  if (id.startsWith('m1_h2_') || id.startsWith('m2_camin_') || id.startsWith('m2c_c2_')) return minimum(q)
  if (id.startsWith('m2_h1_') || id.startsWith('m2c_ls1_')) return linearSystem(q)
  if (id === 'csd_rf_47' || id === 'hist_cn_84') return specialZones(id)
  if (id === 'econ_oc_1' || id === 'econ_oc_2') return opportunityCost(id)
  fail(id, 'no rule')
}

export function rewriteWpR1Question(q: WpR1StemQuestion): void {
  if (!WP_R1_IDS.has(q.id)) return
  if (rewritten.has(q)) return
  const beforeZh = q.content
  const beforeEn = q.contentEn
  const patch = patchFor(q)
  if (!patch.content || !patch.contentEn) fail(q.id, 'empty stem')
  if (patch.content === beforeZh && patch.contentEn === beforeEn) fail(q.id, 'stem unchanged')
  q.content = patch.content
  q.contentEn = patch.contentEn
  if (patch.options) {
    if (patch.options.length !== 4 || new Set(patch.options).size !== 4) fail(q.id, 'options')
    q.options = patch.options
    q.optionsEn = patch.optionsEn
    q.correctIndex = patch.correctIndex
    q.explanation = patch.explanation
    q.explanationEn = patch.explanationEn
  }
  rewritten.add(q)
  wpR1RewrittenIds.add(q.id)
}

export function rewriteWpR1Bank(questions: readonly WpR1StemQuestion[]): void {
  for (const q of questions) rewriteWpR1Question(q)
}
