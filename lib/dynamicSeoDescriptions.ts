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

const MIN_DESCRIPTION_LENGTH = 150
const MAX_DESCRIPTION_LENGTH = 160

/** Counts Unicode code points rather than UTF-16 code units. */
export function unicodeCodePointLength(value: string): number {
  return Array.from(value).length
}

/**
 * Appends only complete, independently meaningful sentences. This deliberately
 * never slices text to meet a character target: metadata must not end mid-sentence.
 */
function completeDescription(base: string, sentences: string[]): string {
  const baseLength = unicodeCodePointLength(base)
  if (baseLength >= MIN_DESCRIPTION_LENGTH && baseLength <= MAX_DESCRIPTION_LENGTH) return base

  const combinations: string[] = []
  const visit = (index: number, current: string[]) => {
    const candidate = [base, ...current].join('')
    const length = unicodeCodePointLength(candidate)
    if (length >= MIN_DESCRIPTION_LENGTH && length <= MAX_DESCRIPTION_LENGTH) {
      combinations.push(candidate)
      return
    }
    if (length > MAX_DESCRIPTION_LENGTH || index === sentences.length) return

    visit(index + 1, [...current, sentences[index]])
    visit(index + 1, current)
  }

  visit(0, [])
  if (combinations.length > 0) return combinations[0]

  throw new Error(`No complete metadata description between ${MIN_DESCRIPTION_LENGTH} and ${MAX_DESCRIPTION_LENGTH} code points; base length: ${baseLength}`)
}

export function subjectSeoDescription({ name, description, questionCount, topicCount }: SubjectInput): string {
  return completeDescription(
    `DSE Level Up 的${name}頁收錄${questionCount}條原創改寫題目，按${topicCount}個課題整理；${description}`,
    [
      '可從課題入口選擇練習，答案與解析用於核對概念和解題步驟。',
      '內容並非香港考試及評核局官方試題或評分參考，應配合課本和教師指引溫習。',
      '頁面按實際題庫顯示題數與課題，未提供的卷別或技能不作涵蓋聲稱。',
      '先閱讀本頁列出的範圍，再按自己的溫習需要選擇下一項練習。',
      '本頁以題庫資料為準。',
      '可按課題安排溫習次序。',
      '先釐清自己的溫習重點。',
    ],
  )
}

export function notesSeoDescription({ name, questionCount, topicCount }: Omit<SubjectInput, 'description'>): string {
  return completeDescription(
    `DSE Level Up 的${name}學科筆記按${topicCount}個課題編排，頁面現有${questionCount}條獨立改寫題目，著重整理重點與常見陷阱。`,
    [
      '可由課題入口閱讀筆記，再連到同一課題的練習。',
      '題數及課題列表均按已上載資料顯示。',
      '所有題目均為原創改寫，並非香港考試及評核局官方試題或官方評分安排。',
      '筆記只供溫習參考，應配合課本、課堂和教師指引使用。',
      '可按需要溫習。',
      '並可重點回看陷阱。',
    ],
  )
}

/** Individual revision note: keep complete sentences and identify its real topic. */
export function topicNotesSeoDescription({ name, titleZh }: { name: string; titleZh: string }): string {
  return completeDescription(
    `DSE Level Up 的${name}「${titleZh}」自學筆記，整理本課題的核心概念、必記要點、考試技巧與常見陷阱。`,
    [
      '筆記可列印或透過瀏覽器儲存為 PDF，頁內二維碼可開啟同一課題的原創改寫練習。',
      '所有內容免費，並非香港考試及評核局官方試題或官方評分參考。',
      '筆記只供溫習參考，應配合課本、課堂和教師指引使用。',
      '可按自己的節奏選讀。',
      '先理解概念，再核對作答步驟。',
      '可重點回看常見陷阱。',
    ],
  )
}

export function cantoneseSeoDescription({ title, why, phraseCount, wordCount }: CantoneseInput): string {
  return completeDescription(
    `「${title}」是新來港・香港日常廣東話的生活場景頁：${why}頁面提供${phraseCount}句常用表達和${wordCount}個詞語，逐項附粵拼、普通話、英文及用法提示。`,
    [
      '另有學習提示，幫助普通話使用者辨認香港日常說法。',
      '這是獨立的生活語言支援內容，與中國語文科和任何 DSE 科目無關。',
      '詞語表把常見字詞拆開，方便在別的情境重新組合。',
      '可先按場景熟習實用用語，再因應真實對話調整語氣。',
      '可按需要選讀。',
    ],
  )
}

const QUESTION_DESCRIPTION_SENTENCES = [
  '登入之後基本功能仍然免費，沒有廣告，也沒有要付費先解鎖的內容。',
  '未登入時可以先完成一節練習，進度留在這部裝置。',
  '題目用來核對概念和解題步驟，應配合課本和教師指引。',
  '本站與香港考試及評核局沒有從屬關係。',
  '先看清楚題目問什麼，再核對解析。',
  '可按課題選擇下一節練習。',
  '解析說明做法，不代替課堂。',
]

/** Homepage search snippet. Keeps the existing offer, then only whole sentences. */
export function homeSeoDescription(): string {
  return completeDescription(
    '基本功能免費、無廣告。未登入可以先做一節 10 題，登入後無限練習。一節約 10 題選擇題，大約 15 分鐘。題目為原創改寫，並非考評局試題，不作成績保證。',
    QUESTION_DESCRIPTION_SENTENCES,
  )
}

/** One indexed practice question. Subject and topic stay in the first sentence. */
export function questionSeoDescription(subjectName: string, topicName: string): string {
  return completeDescription(
    `${subjectName}「${topicName}」的原創改寫練習題與解析。並非考評局試題，不作成績保證。`,
    QUESTION_DESCRIPTION_SENTENCES,
  )
}

export function sourceLabSeoDescription({ title, date, place, factCount, perspectiveCount, positionCount }: SourceLabInput): string {
  return completeDescription(
    `「${title}」是史料判讀室的 DSE 歷史科卷一資料題訓練頁，涵蓋${factCount}項事實、${perspectiveCount}種詮釋及${positionCount}項立場；頁面標示的時間為${date}，地點為${place}。`,
    [
      '頁面把文獻所載、不同解釋和各方立場分層呈現，避免把其中一項當作唯一結論。',
      '按三層資料比較證據，再判斷哪個說法較受資料支持。',
      '引用前請查核來源；標示「來源待查」者不可作答題依據。',
      '此頁只訓練判讀，不提供預設的標準結論。',
    ],
  )
}

/**
 * English counterparts (2026-12-12 bilingual finish). Same 150–160 code-point
 * window and same complete-sentence rule as the Chinese versions above, so an
 * English metadata description is held to exactly the length constraint the
 * Chinese one is. Served only when the server locale resolves to English
 * (lib/serverLocale.ts); the Chinese strings above are untouched.
 */
export function homeSeoDescriptionEn(): string {
  return completeDescription(
    'Core features are free, with no ads. One set is about 10 multiple-choice questions in roughly 15 minutes, signed in or not. Original rewrites, not HKEAA papers.',
    [
      ' No grade guarantee.',
      ' Sign in for unlimited practice.',
      ' Not affiliated with the HKEAA.',
      ' Practise by subject and topic.',
      ' Start without an account.',
    ],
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
  )
}
