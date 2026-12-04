/**
 * Fixed anonymous questionnaire for the preview backend.
 * One public link, not a per-person token. No seeded respondents.
 */

import { SITE_HOST } from '@/lib/site'

export const PREVIEW_SURVEY_ID = 'practice-flow' as const
export const CONSENT_VERSION = '2026-12-04.preview.1' as const
export const PREVIEW_SURVEY_PATH = `/dev/research/s/${PREVIEW_SURVEY_ID}` as const
export const PREVIEW_REVIEW_PATH = '/dev/research/review' as const
export const NOTE_MAX = 400

export interface CopyPair {
  zh: string
  en: string
}

export const ENTRY_OPTIONS = ['home', 'catalog', 'print', 'return'] as const
export type EntryOption = (typeof ENTRY_OPTIONS)[number]

export const TASK_OPTIONS = ['done', 'partial', 'unable'] as const
export type TaskOption = (typeof TASK_OPTIONS)[number]

export const AGAIN_OPTIONS = ['yes', 'no', 'unsure'] as const
export type AgainOption = (typeof AGAIN_OPTIONS)[number]

export const COPY = {
  homeKicker: {
    zh: '預覽 · 不是正式網站',
    en: 'Preview · not the official site',
  },
  homeTitle: {
    zh: '匿名問卷預覽',
    en: 'Anonymous questionnaire preview',
  },
  homeLead: {
    zh: '這條連結只供預覽環境試用後端。請不要發給學生，也不要進行真實用家測試。正式網站 {host} 不會顯示這一頁。',
    en: 'This link is only for trying the backend in a preview environment. Do not send it to students, and do not run a test with real users. The official site at {host} does not show this page.',
  },
  linkLabel: {
    zh: '匿名問卷連結',
    en: 'Anonymous questionnaire link',
  },
  openForm: {
    zh: '打開問卷',
    en: 'Open the questionnaire',
  },
  reviewLink: {
    zh: '創辦人檢視回應',
    en: 'Founder review',
  },
  storageRule: {
    zh: '回應只寫入正在執行的本機預覽檔案，不寫入正式 Supabase，也不寫入學生練習資料。掛在 Vercel 上的預覽網址不會保存回應，因為正式庫與預覽共用同一個資料庫，而這次沒有套用任何 migration。',
    en: 'Responses are written only to a file on the preview process that is running. They are not written to the production Supabase project or to student practice data. A Vercel preview URL does not keep responses, because preview and production share one database and no migration was applied.',
  },
  formTitle: {
    zh: '練習流程預覽問卷',
    en: 'Practice-flow preview questionnaire',
  },
  formLead: {
    zh: '題目問的是練習流程，不是你是誰。沒有姓名、電郵、學校或帳戶欄位。',
    en: 'The questions are about the practice flow, not about who you are. There is no field for a name, email, school, or account.',
  },
  consentHeading: {
    zh: '送出前請先讀這段界線',
    en: 'Read this boundary before sending',
  },
  consentCheck: {
    zh: '我明白以上界線，並願意在這個預覽頁送出匿名回應。',
    en: 'I understand the boundary above and choose to send an anonymous response on this preview page.',
  },
  submit: {
    zh: '送出匿名回應',
    en: 'Send anonymous response',
  },
  sending: {
    zh: '正在送出',
    en: 'Sending',
  },
  requiredMark: {
    zh: '必答',
    en: 'Required',
  },
  optionalMark: {
    zh: '可留空',
    en: 'Optional',
  },
  thanksTitle: {
    zh: '已收到',
    en: 'Received',
  },
  thanksBody: {
    zh: '這份回應沒有姓名、電郵或學校。頁面不會給你一個可對回個人的編號。',
    en: 'This response has no name, email, or school. This page does not give you a code that can be tied back to a person.',
  },
  backToForm: {
    zh: '返回問卷',
    en: 'Back to the questionnaire',
  },
  backToIndex: {
    zh: '返回預覽說明',
    en: 'Back to the preview note',
  },
  errorConsent: {
    zh: '請先勾選界線，才可以送出。',
    en: 'Tick the boundary before sending.',
  },
  errorInvalid: {
    zh: '有一題還未選好，請再看一次必答題。',
    en: 'One required answer is missing. Check the required questions again.',
  },
  errorTooLong: {
    zh: '自由文字太長。請收短到四百個字以內，並不要寫姓名、電郵或學校。',
    en: 'The note is too long. Keep it within 400 characters, and do not write a name, email, or school.',
  },
  errorUnprovisioned: {
    zh: '這個環境沒有預覽儲存。回應沒有寫入。正式資料庫沒有被改動。',
    en: 'This environment has no preview store. Nothing was written. The production database was not changed.',
  },
  errorGeneric: {
    zh: '這次沒有送出。你填的內容還在頁面上。',
    en: 'It was not sent. What you entered is still on the page.',
  },
  reviewTitle: {
    zh: '預覽回應',
    en: 'Preview responses',
  },
  reviewLead: {
    zh: '只供已綁定的創辦人檢視。這些列不是學生名冊。若自由文字仍像個人資料，請刪除該列。',
    en: 'Only a bound founder can review these. The rows are not a student roll. If a note still looks like personal data, delete that row.',
  },
  empty: {
    zh: '還沒有回應。',
    en: 'No responses yet.',
  },
  unavailable: {
    zh: '這裡讀不到預覽檔案。這不是「零份回應」，而是這個環境沒有接到本機儲存。',
    en: 'The preview file cannot be read here. This is not an empty result. This environment is not attached to the local store.',
  },
  signInLead: {
    zh: '檢視回應需要已驗證的創辦人 Google 登入。未登入不會列出任何回應。',
    en: 'Review needs a verified founder Google sign-in. Nothing is listed until then.',
  },
  unbound: {
    zh: '創辦人身份尚未完成綁定，所以這頁不列出回應。',
    en: 'Founder binding is not finished, so this page lists no responses.',
  },
  denied: {
    zh: '這個帳戶不是已綁定的創辦人，所以這頁不列出回應。',
    en: 'This account is not a bound founder, so this page lists no responses.',
  },
  delete: {
    zh: '刪除這份回應',
    en: 'Delete this response',
  },
  confirmDelete: {
    zh: '確認刪除',
    en: 'Confirm delete',
  },
  cancelDelete: {
    zh: '取消',
    en: 'Cancel',
  },
  deleted: {
    zh: '已刪除。',
    en: 'Deleted.',
  },
  deleteFailed: {
    zh: '沒有刪除。',
    en: 'It was not deleted.',
  },
  openDetail: {
    zh: '看這一份',
    en: 'Open this one',
  },
  submittedAt: {
    zh: '收到時間',
    en: 'Received at',
  },
  redactedFlag: {
    zh: '自由文字曾刪去電郵、電話或姓名句式。',
    en: 'The note had an email, phone number, or name pattern removed.',
  },
  missingDetail: {
    zh: '找不到這一份。',
    en: 'This response was not found.',
  },
} as const

export const CONSENT_POINTS: readonly CopyPair[] = [
  {
    zh: '這是預覽頁，不是正式網站 {host} 的一部分。正式環境會顯示找不到頁面。',
    en: 'This is a preview page. It is not part of the official site at {host}. Production shows a not-found page.',
  },
  {
    zh: '請不要把這條連結發給學生，也不要進行真實用家測試。',
    en: 'Do not send this link to students, and do not run a test with real users.',
  },
  {
    zh: '我們不問姓名、電郵、學校或帳戶，也不把回應寫入學生練習資料庫。',
    en: 'We do not ask for a name, email, school, or account, and we do not write responses into the student practice database.',
  },
  {
    zh: '自由文字若含電郵地址、電話或姓名句式，儲存前會刪去。請不要寫這些資料。',
    en: 'If a note contains an email address, phone number, or a name pattern, that part is removed before it is stored. Do not write those details.',
  },
  {
    zh: '只有已登入的創辦人可以在預覽環境檢視回應。回應不用作評分、排名、難度校準或人工智能訓練。',
    en: 'Only a signed-in founder can review responses in the preview environment. Responses are not used for marks, ranking, difficulty calibration, or AI training.',
  },
  {
    zh: '這段說明不是法律意見。在任何真實收集之前，應先由合資格人士覆核。',
    en: 'This note is not legal advice. A qualified person should review it before any real collection.',
  },
]

export function showCopy(pair: CopyPair, en: boolean): string {
  return (en ? pair.en : pair.zh).replaceAll('{host}', SITE_HOST)
}

export interface PreviewQuestion {
  id: 'entry' | 'label' | 'returnTask' | 'again' | 'note'
  required: boolean
  prompt: CopyPair
  help: CopyPair
  options?: readonly { id: string; label: CopyPair }[]
}

export const QUESTIONS: readonly PreviewQuestion[] = [
  {
    id: 'entry',
    required: true,
    prompt: {
      zh: '你這次主要由哪裡進入練習？',
      en: 'Where did you enter practice from this time?',
    },
    help: {
      zh: '選最接近的一項即可。',
      en: 'Pick the closest one.',
    },
    options: [
      { id: 'home', label: { zh: '首頁', en: 'Home page' } },
      { id: 'catalog', label: { zh: '科目目錄', en: 'Subject list' } },
      { id: 'print', label: { zh: '可列印練習卷', en: 'Printable practice paper' } },
      { id: 'return', label: { zh: '登入後回到未完成的一節', en: 'Back to an unfinished set after sign-in' } },
    ],
  },
  {
    id: 'label',
    required: true,
    prompt: {
      zh: '難度標籤有助我決定這一題是否適合現在做。',
      en: 'The difficulty label helped me decide whether this question fits what I am doing now.',
    },
    help: {
      zh: '1 表示非常不同意，5 表示非常同意。標籤是平台自己的練習分級，不是考評局等級。',
      en: '1 means strongly disagree and 5 means strongly agree. The label is this platform’s own practice banding, not an HKEAA grade.',
    },
  },
  {
    id: 'returnTask',
    required: true,
    prompt: {
      zh: '請試一次：離開練習頁，再經登入邀請回到同一節。',
      en: 'Try once: leave the practice page, then return to the same set from the sign-in invitation.',
    },
    help: {
      zh: '只記錄這個步驟能否完成，不收集帳戶。',
      en: 'We record only whether this step could be finished. No account is collected.',
    },
    options: [
      { id: 'done', label: { zh: '可以完成', en: 'Could finish it' } },
      { id: 'partial', label: { zh: '只完成一部分', en: 'Finished part of it' } },
      { id: 'unable', label: { zh: '這次未能完成', en: 'Could not finish it this time' } },
    ],
  },
  {
    id: 'again',
    required: true,
    prompt: {
      zh: '下次溫習時，你會否再打開這個練習流程？',
      en: 'The next time you study, would you open this practice flow again?',
    },
    help: {
      zh: '這不是評分，也可以選不肯定。',
      en: 'This is not a mark. Unsure is a complete answer.',
    },
    options: [
      { id: 'yes', label: { zh: '會', en: 'Yes' } },
      { id: 'no', label: { zh: '不會', en: 'No' } },
      { id: 'unsure', label: { zh: '不肯定', en: 'Unsure' } },
    ],
  },
  {
    id: 'note',
    required: false,
    prompt: {
      zh: '還有什麼想說？',
      en: 'Anything else?',
    },
    help: {
      zh: '可留空。請不要寫姓名、電郵、學校、電話或帳戶。',
      en: 'You can leave this empty. Do not write a name, email, school, phone number, or account.',
    },
  },
]
