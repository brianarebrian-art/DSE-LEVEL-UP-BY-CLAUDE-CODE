// 意見回饋支援工單：學生／家長／老師都可匿名提交，唔使登入。
// 只存用戶主動填嘅分類、身份類別、訊息、可選回覆電郵同可選截圖路徑。
// 唔存帳戶、IP、裝置或瀏覽器資料。回條係不可猜 UUID。

export const SUPPORT_CATEGORIES = [
  { key: 'question_error', zh: '題目／答案問題', en: 'Question or answer problem' },
  { key: 'notes', zh: '筆記問題', en: 'Notes problem' },
  { key: 'print_payment', zh: '列印卷／付款／退款', en: 'Print papers, payment or refund' },
  { key: 'account_login', zh: '帳戶／登入問題', en: 'Account or sign-in problem' },
  { key: 'accessibility', zh: '無障礙／顯示問題', en: 'Accessibility or display problem' },
  { key: 'suggestion', zh: '功能建議', en: 'Feature suggestion' },
  { key: 'safety_privacy', zh: '安全／私隱關注', en: 'Safety or privacy concern' },
  { key: 'other', zh: '其他意見', en: 'Other feedback' },
] as const
export type SupportCategory = (typeof SUPPORT_CATEGORIES)[number]['key']

export const SUPPORT_AUDIENCES = [
  { key: 'student', zh: '學生', en: 'Student' },
  { key: 'parent', zh: '家長／監護人', en: 'Parent or guardian' },
  { key: 'teacher', zh: '老師', en: 'Teacher' },
  { key: 'other', zh: '其他', en: 'Other' },
] as const
export type SupportAudience = (typeof SUPPORT_AUDIENCES)[number]['key']

export const SUPPORT_STATUSES = ['received', 'checking', 'waiting_user', 'resolved', 'closed'] as const
export type SupportStatus = (typeof SUPPORT_STATUSES)[number]

export const SUPPORT_MESSAGE_MIN = 10
export const SUPPORT_MESSAGE_MAX = 2000
export const SUPPORT_ATTACHMENT_MAX_BYTES = 1024 * 1024

export interface SupportTicketInput {
  category: SupportCategory
  audience: SupportAudience
  locale: 'zh' | 'en'
  message: string
  contactEmail: string | null
  attachment: { mime: 'image/jpeg' | 'image/png' | 'image/webp'; bytes: Uint8Array } | null
}

export type SupportParseError =
  | 'invalid body'
  | 'invalid category'
  | 'invalid audience'
  | 'invalid locale'
  | 'message too short'
  | 'message too long'
  | 'invalid email'
  | 'email consent required'
  | 'too many links'
  | 'invalid attachment'
  | 'attachment too large'
  | 'spam'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function cleanMessage(value: unknown): string | null {
  if (typeof value !== 'string') return null
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/\r\n/g, '\n')
    .trim()
}

export function detectImageMime(bytes: Uint8Array): SupportTicketInput['attachment'] extends infer T
  ? T extends { mime: infer M } ? M | null : null
  : null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg' as never
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) return 'image/png' as never
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  ) return 'image/webp' as never
  return null
}

function decodeAttachment(value: unknown): { ok: true; value: SupportTicketInput['attachment'] } | { ok: false; error: SupportParseError } {
  if (value == null || value === '') return { ok: true, value: null }
  if (typeof value !== 'string') return { ok: false, error: 'invalid attachment' }
  const match = value.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/)
  if (!match) return { ok: false, error: 'invalid attachment' }
  let bytes: Uint8Array
  try {
    bytes = Uint8Array.from(Buffer.from(match[2], 'base64'))
  } catch {
    return { ok: false, error: 'invalid attachment' }
  }
  if (bytes.byteLength > SUPPORT_ATTACHMENT_MAX_BYTES) return { ok: false, error: 'attachment too large' }
  const mime = detectImageMime(bytes)
  if (!mime || mime !== match[1]) return { ok: false, error: 'invalid attachment' }
  return { ok: true, value: { mime, bytes } }
}

export function parseSupportTicket(
  body: unknown,
  now = Date.now(),
): { ok: true; value: SupportTicketInput } | { ok: false; error: SupportParseError } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'invalid body' }
  const b = body as Record<string, unknown>

  // 反垃圾：蜜罐欄正常用戶唔會填；表單太快送出多數係機械人。
  if (typeof b.website === 'string' && b.website.trim()) return { ok: false, error: 'spam' }
  if (typeof b.startedAt === 'number') {
    const elapsed = now - b.startedAt
    if (elapsed < 2000 || elapsed > 2 * 60 * 60 * 1000) return { ok: false, error: 'spam' }
  }

  const category = SUPPORT_CATEGORIES.find((c) => c.key === b.category)?.key
  if (!category) return { ok: false, error: 'invalid category' }
  const audience = SUPPORT_AUDIENCES.find((a) => a.key === b.audience)?.key
  if (!audience) return { ok: false, error: 'invalid audience' }
  if (b.locale !== 'zh' && b.locale !== 'en') return { ok: false, error: 'invalid locale' }

  const message = cleanMessage(b.message)
  if (!message || [...message].length < SUPPORT_MESSAGE_MIN) return { ok: false, error: 'message too short' }
  if ([...message].length > SUPPORT_MESSAGE_MAX) return { ok: false, error: 'message too long' }
  if ((message.match(/https?:\/\//gi) ?? []).length > 2) return { ok: false, error: 'too many links' }

  let contactEmail: string | null = null
  if (typeof b.contactEmail === 'string' && b.contactEmail.trim()) {
    contactEmail = b.contactEmail.trim().toLowerCase()
    if (contactEmail.length > 254 || !EMAIL.test(contactEmail)) return { ok: false, error: 'invalid email' }
    if (b.emailConsent !== true) return { ok: false, error: 'email consent required' }
  }

  const attachment = decodeAttachment(b.attachment)
  if (!attachment.ok) return attachment

  return {
    ok: true,
    value: { category, audience, locale: b.locale, message, contactEmail, attachment: attachment.value },
  }
}

export function supportCategoryLabel(key: string, en: boolean): string {
  const found = SUPPORT_CATEGORIES.find((c) => c.key === key)
  return found ? (en ? found.en : found.zh) : key
}
