/**
 * 解析選項字母按洗牌次序重寫（2027-01-02，DLU-MATH-000182）。
 *
 * 題庫解析入面嘅字母指【儲存次序】（correctIndex 0 = A），學生見到嘅
 * 字母指【顯示次序】（洗牌後）。呢個純函數將解析入面明確指選項嘅字母
 * 由儲存字母換成顯示字母；唔係見 A–D 就換。
 *
 * 模式來源：全庫量化（published MC 19,450 行，見
 * fix-four-20270102/quantify-labels.md）。嚴格語意模式命中 5,410 行
 * （27.8%），延伸模式（行首標籤、therefore/hence、列舉、A項、子句
 * 開頭逐選項模板）命中 8,342 行（42.9%）。宣稱正確字母 99.1% 等於
 * correctIndex，證明捉到嘅係真引用。括號 (A) 模式抽查 0/3 真
 * （全部 P(A) 概率事件），刻意唔用；裸字母盲換抽查 25% 誤傷，
 * 刻意唔做：單一裸字母唔換，子句開頭模板要 ≥3 個唔同字母先觸發。
 *
 * 英文字母只認大寫 A–F（choose a tier 嘅冠詞 a 唔會誤傷）；英文詞
 * 本身不分大小寫。中英模式永遠一齊行：中文行有 139 行英文
 * 「option A」（單一語言科目），分語言閘住會漏。`lang` 參數只係
 * 俾 caller 講明欄位語言，唔做閘。
 *
 * 對映同時替換：先收集所有要換嘅字母位置，再一次過砌返，A→B、B→A
 * 唔會連環變晒同一字母。恆等 order（固定標籤題／唔洗牌）原樣返回。
 */

const LETTERS = 'ABCDEF'

/** 英文詞不分大小寫，但選項字母保持大寫限定，所以逐字砌大小寫類。 */
function ci(word: string): string {
  return word
    .split('')
    .map((c) => (c === ' ' ? '\\s+' : `[${c.toLowerCase()}${c.toUpperCase()}]`))
    .join('')
}

const L = '([A-F])'
const NOT_ALNUM = '(?![A-Za-z0-9])'

/**
 * 語意明確嘅模式。每條 regex 第 1 組係字母之前嘅前綴、第 2 組係字母，
 * 字母位置 = match.index + 前綴長度。唔用 regex `d` flag indices：
 * 呢個模組經 publicQuestion 入 client bundle，舊 Safari 解析唔到。
 */
const SEMANTIC_PATTERNS: RegExp[] = [
  // 中文：選 X／揀 X／故選 X／選擇 X（選項 X 另有模式，呢度「項」會擋住）
  new RegExp(`((?:故選|所以選|因此選|應選|宜選|選擇|選|揀)\\s*[（(]?)${L}${NOT_ALNUM}`, 'g'),
  // 中文：選項 X／選項係 X／選項（X）
  new RegExp(`(選項\\s*(?:係|是|為|:|：)?\\s*[（(]?)${L}${NOT_ALNUM}`, 'g'),
  // 中文：答案係 X／正確答案：X
  new RegExp(`((?:正確答案|答案)\\s*(?:係|是|為|:|：)?\\s*[（(]?)${L}${NOT_ALNUM}`, 'g'),
  // 中文：X 正確／X 不正確／X 項係錯誤
  new RegExp(
    `(^|[^A-Za-z0-9])${L}(?=\\s*項?(?:係|是|為|亦|也|都)?\\s*(?:正確|不正確|錯誤|唔正確))`,
    'gm',
  ),
  // 中文：X項（A項所指…；項目嘅「A項目」唔計）
  new RegExp(`(^|[^A-Za-z0-9])${L}(?=項(?!目))`, 'gm'),
  // 中文：所以 X。／因此 X。
  new RegExp(`((?:所以|因此|故)\\s*)${L}(?=[。．.!！]|$)`, 'gm'),
  // 英文：option X／options X／Option X:
  new RegExp(`(\\b${ci('option')}s?\\s*[（(]?)${L}${NOT_ALNUM}`, 'g'),
  // 英文：answer is X／correct option: X
  new RegExp(
    `(\\b(?:${ci('correct')}\\s+)?(?:${ci('answer')}|${ci('option')})\\s*(?:${ci('is')}|:)?\\s*[（(]?)${L}${NOT_ALNUM}`,
    'g',
  ),
  // 英文：X is correct／X is not the correct answer／X is the answer
  new RegExp(
    `(^|[^A-Za-z0-9])${L}(?=\\s+${ci('is')}\\s+(?:${ci('not')}\\s+)?(?:${ci('the')}\\s+)?(?:(?:${ci('correct')}|${ci('incorrect')}|${ci('wrong')}|${ci('right')})(?:\\s+(?:${ci('answer')}|${ci('option')}))?|${ci('answer')})\\b)`,
    'gm',
  ),
  // 英文：choose X／select option X（字母大寫限定，choose a tier 安全）
  new RegExp(
    `(\\b(?:${ci('choose')}|${ci('select')})\\s+(?:${ci('option')}\\s+)?[（(]?)${L}${NOT_ALNUM}`,
    'g',
  ),
  // 英文：therefore X.／hence X／so X fits
  new RegExp(
    `(\\b(?:${ci('therefore')}|${ci('hence')}|${ci('thus')}|${ci('so')})[,\\s]+)${L}(?=[\\s.!。,;:：]|$)`,
    'gm',
  ),
  // 英文：Key reasoning: X.／Answer: X
  new RegExp(
    `(\\b(?:${ci('key reasoning')}|${ci('reasoning')}|${ci('key')}|${ci('answer')})\\s*[:：]\\s*)${L}(?=[.!。\\s]|$)`,
    'gm',
  ),
  // 行首／子句開頭標籤：A.／A、／A:／A）／A。／**A.**
  new RegExp(`(^|[。；;.!?？！\\n]\\s*\\*{0,2}\\s*)${L}(?=[.、:：)）。])`, 'gm'),
]

/** 中文列舉 A、B（、C、D）：成串先收集，再按語境閘決定換唔換。 */
const ENUMERATION_RE = /[A-F](?:、[A-F])+/g
const ENUM_OPTION_CONTEXT_BEFORE = /(選項|答案|排除|剔除|選|揀)[^。；;\n]{0,8}$/
const ENUM_OPTION_CONTEXT_AFTER = /^\s*(項|個選項|都|皆|正確|錯誤|不正確)/
const ENUM_POINT_CONTEXT_BEFORE = /(三角形|線段|連接|點)[^。；;\n]{0,6}$/
const ENUM_POINT_CONTEXT_AFTER = /^\s*(兩點|三點|四點|點)/

/**
 * 子句開頭裸字母候選：A 指出…／A指出…／A reverses…；B mislabels…
 * 單一候選唔換；≥3 個唔同字母同時出現先當逐選項模板。
 * 句首冠詞 A（A terminal…）只係一個候選，唔會單獨觸發。
 */
const CLAUSE_RE = new RegExp(
  `(^|[。；;.!?？！\\n]\\s*)${L}(?=(?:\\s+[a-z])|(?:\\s*[\\u3400-\\u9fff])|[:：，])`,
  'gm',
)

/**
 * 字母前面係固定標籤／圖表／陳述標籤就唔係選項引用：
 * Statement A、表A、圖B、Table C、Figure D、點 A、卷 A。
 * 「重點 A」「代表 A」唔係點／表標籤，唔擋。
 */
const FIXED_LABEL_BEFORE =
  /(?:[Ss]tatements?|陳述|命題|(?:^|[^代])表|圖|[Tt]able|[Ff]igure|[Ff]ig\.?|(?:^|[^重觀要焦頂起終交中原])點|卷)\s*$/

function isExcluded(text: string, index: number, optionCount: number): boolean {
  const stored = LETTERS.indexOf(text[index])
  if (stored < 0 || stored >= optionCount) return true
  const next = text[index + 1] ?? ''
  // A[2] 陣列、C(4,3) 組合、A(x) 函數：字母直跟 [ 或 ( 唔係選項引用。
  if (next === '[' || next === '(') return true
  // A卷 係試卷標籤。
  if (next === '卷') return true
  // P(A)／P(A|B)：括號前係字母即函數／概率事件，唔郁入面嘅字母。
  if (text[index - 1] === '(' && /[A-Za-z]/.test(text[index - 2] ?? '')) return true
  const before = text.slice(Math.max(0, index - 16), index)
  if (FIXED_LABEL_BEFORE.test(before)) return true
  return false
}

function collect(pattern: RegExp, text: string, into: Set<number>): void {
  pattern.lastIndex = 0
  for (const match of text.matchAll(pattern)) {
    into.add((match.index ?? 0) + match[1].length)
  }
}

/**
 * 將解析文字入面指選項嘅字母，由儲存次序換成顯示次序。
 *
 * @param text 原文（explanation／optionNotes／referenceAnswer 等）
 * @param order 顯示位置 → 原 index，即 order[顯示位置] = 儲存 index，
 *   同 seededOptionOrder／buildPaper 嘅 optionOrder 同一語意。
 *   恆等或唔係合法排列就原樣返回。
 * @param _lang 欄位語言（'zh' | 'en'），只作標示，中英模式一齊行。
 */
export function rewriteOptionLabels(
  text: string,
  order: readonly number[],
  _lang?: 'zh' | 'en',
): string {
  void _lang // 中英模式一齊行，見檔頭；參數只標示欄位語言。
  if (!text || order.length < 2 || order.length > LETTERS.length) return text
  const seen = new Set(order)
  if (seen.size !== order.length || order.some((v) => !Number.isInteger(v) || v < 0 || v >= order.length)) {
    return text
  }
  if (order.every((v, i) => v === i)) return text

  const candidates = new Set<number>()
  for (const pattern of SEMANTIC_PATTERNS) collect(pattern, text, candidates)

  // 列舉：有選項語境先換；冇語境要 ≥3 個字母而且唔係幾何點列舉。
  ENUMERATION_RE.lastIndex = 0
  for (const match of text.matchAll(ENUMERATION_RE)) {
    const start = match.index ?? 0
    const letters = match[0].split('、')
    const before = text.slice(Math.max(0, start - 16), start)
    const after = text.slice(start + match[0].length, start + match[0].length + 8)
    const optionContext =
      ENUM_OPTION_CONTEXT_BEFORE.test(before) || ENUM_OPTION_CONTEXT_AFTER.test(after)
    const pointContext =
      ENUM_POINT_CONTEXT_BEFORE.test(before) || ENUM_POINT_CONTEXT_AFTER.test(after)
    if (!optionContext && (pointContext || letters.length < 3)) continue
    letters.forEach((_, k) => candidates.add(start + k * 2))
  }

  // 子句開頭模板：≥3 個唔同字母先觸發，單一裸字母唔換。
  const clauseCandidates = new Set<number>()
  collect(CLAUSE_RE, text, clauseCandidates)
  const clauseLetters = new Set(
    [...clauseCandidates]
      .filter((i) => !isExcluded(text, i, order.length))
      .map((i) => text[i]),
  )
  if (clauseLetters.size >= 3) {
    for (const i of clauseCandidates) candidates.add(i)
  }

  const positions = [...candidates]
    .filter((i) => !isExcluded(text, i, order.length))
    .sort((a, b) => a - b)
  if (positions.length === 0) return text

  // 原 index → 顯示位置，一次過同時替換，唔連環。
  const displayPosOfStored: number[] = []
  order.forEach((stored, displayPos) => {
    displayPosOfStored[stored] = displayPos
  })
  let out = ''
  let cursor = 0
  for (const i of positions) {
    out += text.slice(cursor, i) + LETTERS[displayPosOfStored[LETTERS.indexOf(text[i])]]
    cursor = i + 1
  }
  return out + text.slice(cursor)
}

/** undefined 欄位原樣保留，方便逐欄接入。 */
export function rewriteOptionLabelsMaybe(
  text: string | undefined,
  order: readonly number[] | null | undefined,
  lang?: 'zh' | 'en',
): string | undefined {
  if (text === undefined || !order) return text
  return rewriteOptionLabels(text, order, lang)
}
