type SubjectInput = {
  name: string
  description: string
  questionCount: number
  topicCount: number
}

type CantoneseInput = {
  title: string
  why: string
  phraseCount: number
  wordCount: number
}

type SourceLabInput = {
  title: string
  date: string
  place: string
  factCount: number
  perspectiveCount: number
  positionCount: number
}

// 2026-12-16 P3 SEO：中文 meta description 精簡至 65–80 字元並前置
// HKDSE／文憑試等標準關鍵字（搜尋結果唔再截斷喺半句）；英文版維持
// 140–160 字元，內容聲稱同中文版同步。唔寫題數入 cached metadata，
// 避免數字過時變假聲稱；即時題數只喺頁面內顯示。
const ZH_MIN = 65
const ZH_MAX = 80
const EN_MIN = 140
const EN_MAX = 160

/** Counts Unicode code points rather than UTF-16 code units. */
export function unicodeCodePointLength(value: string): number {
  return Array.from(value).length
}

/**
 * Appends only complete, independently meaningful sentences. This deliberately
 * never slices text to meet a character target: metadata must not end mid-sentence.
 */
function completeDescription(
  base: string,
  sentences: string[],
  min = ZH_MIN,
  max = ZH_MAX,
): string {
  const baseLength = unicodeCodePointLength(base)
  if (baseLength >= min && baseLength <= max) return base

  const combinations: string[] = []
  const visit = (index: number, current: string[]) => {
    const candidate = [base, ...current].join('')
    const length = unicodeCodePointLength(candidate)
    if (length >= min && length <= max) {
      combinations.push(candidate)
      return
    }
    if (length > max || index === sentences.length) return

    visit(index + 1, [...current, sentences[index]])
    visit(index + 1, current)
  }

  visit(0, [])
  if (combinations.length > 0) return combinations[0]

  throw new Error(`No complete metadata description between ${min} and ${max} code points; base length: ${baseLength}`)
}

// 短句梯級：俾唔同長度嘅科目／課題名都砌得入 65–80，唔使截字。
const ZH_FILLERS = [
  '只供溫習參考。',
  '可按需要選讀。',
  '請配合課本溫習。',
  '先理解概念，再做練習。',
  '可重點回看常見陷阱。',
  '並非考評局官方試題。',
  '應配合教師指引使用。',
  '先看清題目要求，再作答。',
]

export function subjectPracticeDescription(name: string): string {
  return completeDescription(
    `HKDSE ${name}科目練習：按課題選擇原創改寫題目，核對答案解析與解題步驟，掌握文憑試作答邏輯。基本功能免費、無廣告，並非考評局官方試題。`,
    ZH_FILLERS,
  )
}

export function subjectNotesDescription(name: string): string {
  return completeDescription(
    `HKDSE ${name}學科筆記：按課題整理核心概念、必記要點、考試技巧與常見陷阱，可列印或儲存 PDF，並連到同課題原創練習。只供溫習參考。`,
    ZH_FILLERS,
  )
}

export function subjectSeoDescription({ name }: SubjectInput): string {
  return subjectPracticeDescription(name)
}

export function notesSeoDescription({ name }: Omit<SubjectInput, 'description'>): string {
  return subjectNotesDescription(name)
}

/** Individual revision note: keep complete sentences and identify its real topic. */
export function topicNotesSeoDescription({ name, titleZh }: { name: string; titleZh: string }): string {
  const full = `HKDSE ${name}「${titleZh}」自學筆記：核心概念、必記要點、考試技巧與常見陷阱，可列印並連到同課題練習。筆記只供溫習參考，應配合課本與教師指引。`
  // 課題名太長時退用短版（仍然完整句子，唔截字）。
  const base = unicodeCodePointLength(full) <= ZH_MAX
    ? full
    : `HKDSE「${titleZh}」自學筆記：核心概念、考試技巧與常見陷阱，可列印並連到同課題練習。`
  return completeDescription(base, ZH_FILLERS)
}

export function cantoneseSeoDescription({ title }: CantoneseInput): string {
  return completeDescription(
    `香港日常廣東話「${title}」：生活場景常用表達附粵拼、普通話與英文對照、詞語表和用法提示。`,
    [
      '支援新來港學生日常溝通。',
      '這是獨立生活支援，不屬 DSE 科目。',
      '可按日常需要選讀。',
      '再因應真實對話調整語氣。',
    ],
  )
}

/** Homepage search snippet: HKDSE keyword first, then the free-core offer. */
export function homeSeoDescription(): string {
  return 'HKDSE 文憑試科目練習：原創改寫題目按課題溫習，選擇題即時批改，書寫題對照解析自評。基本功能免費、無廣告，未登入可先試做，並非考評局試題。'
}

/** One indexed practice question. Subject and topic stay in the first sentence. */
export function questionSeoDescription(subjectName: string, topicName: string): string {
  const full = `HKDSE ${subjectName}「${topicName}」原創練習題與解析：先審題，再核對概念和解題步驟。並非考評局試題，不作成績保證。`
  const base = unicodeCodePointLength(full) <= ZH_MAX
    ? full
    : `HKDSE「${topicName}」原創練習題與解析：核對概念和解題步驟。並非考評局試題，不作成績保證。`
  return completeDescription(base, ZH_FILLERS)
}

export function sourceLabSeoDescription({ title, date, place }: SourceLabInput): string {
  const full = `HKDSE 歷史科史料判讀「${title}」：分開事實、詮釋與立場，核對來源證據。時間：${date}；地點：${place}。`
  const base = unicodeCodePointLength(full) <= ZH_MAX
    ? full
    : `HKDSE 歷史科史料判讀「${title}」：分開事實、詮釋與立場，核對來源證據，並非考評局官方試題。`
  return completeDescription(base, [
    '先定標準，再比較證據。',
    '引用前請查核來源。',
    '不提供預設標準結論。',
    '只供溫習參考。',
  ])
}

/**
 * English counterparts. 140–160 code points and the same complete-sentence
 * rule; claims match the Chinese versions above. Served only when the server
 * locale resolves to English (lib/serverLocale.ts).
 */
export function homeSeoDescriptionEn(): string {
  return completeDescription(
    'HKDSE subject practice by topic: original rewritten questions, instant multiple-choice marking and written-question self-assessment. Core features free, no ads.',
    [
      ' Not HKEAA papers.',
      ' No grade guarantee.',
      ' Start without an account.',
    ],
    EN_MIN,
    EN_MAX,
  )
}

/** One Cantonese scene page, English. Title is the scene's English name. */
export function cantoneseSceneSeoDescriptionEn(titleEn: string): string {
  return completeDescription(
    `${titleEn} — everyday Cantonese in Hong Kong: lines with Jyutping, Putonghua and English, a word list, usage notes and tips.`,
    [
      ' Read at your own pace.',
      ' For students new to Hong Kong.',
      ' Say each line out loud.',
      ' Words you can reuse elsewhere.',
      ' Not part of any DSE subject.',
      ' For daily life here.',
      ' In your own time.',
      ' Free to read.',
      ' Start here.',
      ' Read aloud.',
      ' No sign-up needed.',
      ' Say it.',
      ' Use it.',
    ],
    EN_MIN,
    EN_MAX,
  )
}

const EN_FILLERS = [
  ' For revision only.',
  ' Use with textbooks.',
  ' Start by topic.',
  ' Free to start.',
  ' No sign-up needed.',
  ' Check the steps.',
  ' At your own pace.',
  ' Save mistakes to retry.',
]

/** One subject practice page, English. Claims match subjectPracticeDescription. */
export function subjectPracticeDescriptionEn(nameEn: string): string {
  return completeDescription(
    `HKDSE ${nameEn} practice by topic: original rewritten questions with explanations. Core features free, no ads; not HKEAA papers.`,
    EN_FILLERS,
    EN_MIN,
    EN_MAX,
  )
}

/** One subject page whose practice is not open yet, English. */
export function subjectComingSoonDescriptionEn(nameEn: string): string {
  return completeDescription(
    `HKDSE ${nameEn} practice is not open yet: this page outlines the topic scope, and questions will be announced here when practice opens.`,
    [
      ' For revision only.',
      ' Use with textbooks.',
      ' At your own pace.',
      ' Check back here.',
      ' No questions yet.',
      ' Topic scope first.',
    ],
    EN_MIN,
    EN_MAX,
  )
}
