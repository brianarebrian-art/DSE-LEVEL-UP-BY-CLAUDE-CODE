/**
 * 披露文案定稿（2026-11-27，香港時間）。
 * 正本在本檔。文件、預覽與學生畫面只准引用這些常數，不要另寫一套句子。
 * 2026-12-03 起掛在練習頁與成績頁。學生作答不得用於校準或 AI。
 */

export const DISCLOSURE_STATUS = 'final' as const
export const DISCLOSURE_FINALIZED_ON = '2026-11-27'

export const PREDICTION_DISCLOSURE_ZH =
  '預測等級是 DSE Level Up 的非官方平台估算，並不是香港考試及評核局的評級，也不能代替文憑試成績。每次出示預測等級，必須在同一個畫面標明這是非官方平台估算。'

export const PREDICTION_DISCLOSURE_EN =
  'A predicted grade is an unofficial estimate by DSE Level Up. It is not a grade from the Hong Kong Examinations and Assessment Authority and cannot replace a Diploma of Secondary Education result. Whenever a predicted grade is shown, the same screen must say that it is an unofficial platform estimate.'

export const BANK_DISCLOSURE_ZH =
  '本題庫由 DSE Level Up 自編，不是香港考試及評核局的試題，未經考評局許可或認可，亦未經 HKDSE 學科教師審核。'

export const BANK_DISCLOSURE_EN =
  'This question bank is written by DSE Level Up. It is not a paper of the Hong Kong Examinations and Assessment Authority, it is not authorised or endorsed by the Authority, and it has not been reviewed by an HKDSE subject teacher.'

export const DIFFICULTY_DISCLOSURE_ZH =
  '題目難度不是已驗證的官方文憑試難度，也不是已核實的「比文憑試難百分之十」。本平台沒有宣稱這些題目已達到該標準。'

export const DIFFICULTY_DISCLOSURE_EN =
  'Difficulty is not a verified official DSE level, and it is not a verified claim of being 10% harder than the DSE. This platform does not claim that standard has been reached.'

export const PREVIEW_ITEM_LABEL_ZH = '未經 HKDSE 學科教師審核'

export const DISCLOSURE_PREVIEW_FRAME_ZH =
  '內部預覽。正式環境不顯示此頁。同一套句子已掛在練習頁與成績頁。難度不是已驗證的官方文憑試加百分之十。'

export const LOOP5_BLOCKED_LABEL_ZH = '待批准'

export const STUDENT_ANSWER_USE = {
  calibration: false,
  ai: false,
  reasonZh: '第 3–4 星期定稿後仍不收集、不使用學生作答作難度校準或 AI。真實學生實測維持待批准。',
} as const

export const DISCLOSURE_COPY = {
  predictionOnResultScreen: {
    id: 'prediction-same-screen',
    wiredToProductionUi: true,
    textZh: PREDICTION_DISCLOSURE_ZH,
    textEn: PREDICTION_DISCLOSURE_EN,
  },
  bankOrigin: {
    id: 'self-authored-bank',
    wiredToProductionUi: true,
    textZh: BANK_DISCLOSURE_ZH,
    textEn: BANK_DISCLOSURE_EN,
  },
  difficultyNotVerifiedPlus10: {
    id: 'difficulty-not-verified-plus-10',
    wiredToProductionUi: true,
    textZh: DIFFICULTY_DISCLOSURE_ZH,
    textEn: DIFFICULTY_DISCLOSURE_EN,
  },
} as const

/**
 * `/dev/loop-disclosure` 的正式環境閘。
 * `VERCEL_ENV=production` 必須 404。
 * 沒有 `VERCEL_ENV` 而 `NODE_ENV=production` 時同樣 404，避免本機 production 露出預覽。
 * `VERCEL_ENV=preview` 即使 `NODE_ENV=production` 也不 404。
 */
export function isLoopDisclosureRouteHidden(env?: {
  VERCEL_ENV?: string
  NODE_ENV?: string
}): boolean {
  const vercelEnv = env ? env.VERCEL_ENV : process.env.VERCEL_ENV
  const nodeEnv = env ? env.NODE_ENV : process.env.NODE_ENV
  return vercelEnv === 'production' || (vercelEnv == null && nodeEnv === 'production')
}
