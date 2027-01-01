/**
 * Accept only the fixed questionnaire. Drop identity keys. Redact emails,
 * phone numbers, and name patterns in the optional note. Never store them.
 */

import {
  AGAIN_OPTIONS,
  CONSENT_VERSION,
  ENTRY_OPTIONS,
  NOTE_MAX,
  PREVIEW_SURVEY_ID,
  TASK_OPTIONS,
  type AgainOption,
  type EntryOption,
  type TaskOption,
} from '@/lib/preview-research/instrument'

export interface PreviewAnswers {
  entry: EntryOption
  label: 1 | 2 | 3 | 4 | 5
  returnTask: TaskOption
  again: AgainOption
  note?: string
}

export interface ParsedSubmission {
  surveyId: typeof PREVIEW_SURVEY_ID
  consentVersion: typeof CONSENT_VERSION
  locale: 'zh' | 'en'
  answers: PreviewAnswers
  noteRedacted: boolean
}

export interface StoredPreviewResponse extends ParsedSubmission {
  id: string
  submittedAt: string
}

export type ParseError = 'invalid' | 'consent_required' | 'too_long'

const IDENTITY_KEYS = new Set([
  'userid',
  'uid',
  'sub',
  'email',
  'emailaddress',
  'ip',
  'ipaddress',
  'cookie',
  'cookies',
  'authorization',
  'auth',
  'useragent',
  'phone',
  'phonenumber',
  'mobile',
  'session',
  'sessionid',
  'token',
  'password',
  'name',
  'firstname',
  'lastname',
  'fullname',
  'studentname',
  'school',
  'schoolname',
  'classname',
  'class',
  'form',
  'hkid',
])

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/gi
const PHONE = /(?:\+?852[-\s]?)?[2-9]\d{3}[-\s]?\d{4}|\b[2-9]\d{7}\b/g
const HKID = /\b[A-Za-z]{1,2}\d{6}\(?[0-9A]\)?/g
const NAME_PATTERN = /(?:我叫|我的名字|我嘅名|my name is|姓名\s*[:：])[^\n。.]{0,40}/gi

function normKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

/** Drop identity keys at every object level before field checks. */
export function stripIdentity(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripIdentity)
  if (!isRecord(value)) return value
  const out: Record<string, unknown> = {}
  for (const [key, child] of Object.entries(value)) {
    if (IDENTITY_KEYS.has(normKey(key))) continue
    out[key] = stripIdentity(child)
  }
  return out
}

function normalizeNote(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[ \t]{2,}/g, ' ').trim()
}

function cleanNote(value: unknown): { ok: true; note?: string; redacted: boolean } | { ok: false; error: 'too_long' | 'invalid' } {
  if (value == null || value === '') return { ok: true, redacted: false }
  if (typeof value !== 'string') return { ok: false, error: 'invalid' }
  const baseline = normalizeNote(value)
  let text = value
    .replace(new RegExp(EMAIL.source, 'gi'), ' ')
    .replace(new RegExp(PHONE.source, 'g'), ' ')
    .replace(new RegExp(HKID.source, 'g'), ' ')
    .replace(new RegExp(NAME_PATTERN.source, 'gi'), ' ')
  text = normalizeNote(text)
  if ([...text].length > NOTE_MAX) return { ok: false, error: 'too_long' }
  const redacted = text !== baseline
  if (!text || text.includes('@')) return { ok: true, redacted: redacted || value.includes('@') }
  return { ok: true, note: text, redacted }
}

/** Rebuild a stored row from the parser so an edited file cannot keep an email. */
export function sanitizeStored(value: unknown): StoredPreviewResponse | null {
  if (!isRecord(value)) return null
  if (typeof value.id !== 'string' || !isPreviewResponseId(value.id)) return null
  if (typeof value.submittedAt !== 'string' || Number.isNaN(Date.parse(value.submittedAt))) return null
  const parsed = parsePreviewSubmission({
    surveyId: value.surveyId,
    consent: true,
    consentVersion: value.consentVersion,
    locale: value.locale,
    answers: value.answers,
  })
  if (!parsed.ok) return null
  return {
    id: value.id,
    submittedAt: value.submittedAt,
    ...parsed.value,
    noteRedacted: parsed.value.noteRedacted || value.noteRedacted === true,
  }
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  if (typeof value !== 'string') return null
  return (allowed as readonly string[]).includes(value) ? (value as T) : null
}

export function parsePreviewSubmission(body: unknown): { ok: true; value: ParsedSubmission } | { ok: false; error: ParseError } {
  const stripped = stripIdentity(body)
  if (!isRecord(stripped)) return { ok: false, error: 'invalid' }
  if (stripped.consent !== true) return { ok: false, error: 'consent_required' }
  if (stripped.consentVersion !== CONSENT_VERSION) return { ok: false, error: 'consent_required' }
  if (stripped.surveyId !== PREVIEW_SURVEY_ID) return { ok: false, error: 'invalid' }

  let locale: 'zh' | 'en' = 'zh'
  if (stripped.locale != null) {
    if (stripped.locale !== 'zh' && stripped.locale !== 'en') return { ok: false, error: 'invalid' }
    locale = stripped.locale
  }

  const answersIn = stripIdentity(stripped.answers)
  if (!isRecord(answersIn)) return { ok: false, error: 'invalid' }

  const entry = oneOf(answersIn.entry, ENTRY_OPTIONS)
  const returnTask = oneOf(answersIn.returnTask, TASK_OPTIONS)
  const again = oneOf(answersIn.again, AGAIN_OPTIONS)
  const label = answersIn.label
  if (!entry || !returnTask || !again) return { ok: false, error: 'invalid' }
  if (typeof label !== 'number' || !Number.isInteger(label) || label < 1 || label > 5) {
    return { ok: false, error: 'invalid' }
  }

  const cleaned = cleanNote(answersIn.note)
  if (!cleaned.ok) return cleaned

  const answers: PreviewAnswers = {
    entry,
    label: label as PreviewAnswers['label'],
    returnTask,
    again,
  }
  if (cleaned.note) answers.note = cleaned.note

  return {
    ok: true,
    value: {
      surveyId: PREVIEW_SURVEY_ID,
      consentVersion: CONSENT_VERSION,
      locale,
      answers,
      noteRedacted: cleaned.redacted,
    },
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export function isPreviewResponseId(value: string): boolean {
  return UUID.test(value)
}

export function isStoredPreviewResponse(value: unknown): value is StoredPreviewResponse {
  const clean = sanitizeStored(value)
  if (!clean || !isRecord(value)) return false
  return JSON.stringify(clean.answers) === JSON.stringify(value.answers)
    && clean.surveyId === value.surveyId
    && clean.consentVersion === value.consentVersion
    && clean.locale === value.locale
    && (value.noteRedacted === true || value.noteRedacted === false)
}
