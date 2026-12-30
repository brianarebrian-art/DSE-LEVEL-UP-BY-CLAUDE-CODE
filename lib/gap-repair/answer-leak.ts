// Detect answer tokens in metadata. Metadata is never shown to students.
// These checks warn or reject; they do not grade student work.

const ANSWER_TOKEN_PATTERNS: { id: string; re: RegExp }[] = [
  { id: 'correctIndex', re: /\bcorrectIndex\b/i },
  { id: 'correct_option', re: /\bcorrect[_\s-]?option\b/i },
  { id: 'answer_is', re: /\b(the\s+)?answer\s+is\b/i },
  { id: 'correct_answer', re: /\bcorrect\s+answer\b/i },
  { id: 'zh_answer', re: /正確答案|答案是|答案為|正確選項/ },
  { id: 'option_letter_claim', re: /\b(option|choice)\s*[A-D]\b/i },
  { id: 'zh_option_letter', re: /選項\s*[A-DＡ-Ｄ]/ },
  { id: 'referenceAnswer', re: /\breferenceAnswer\b/i },
  { id: 'marking_key', re: /\b(answer[_\s-]?key|marking[_\s-]?key)\b/i },
]

export interface AnswerLeakHit {
  field: string
  token: string
}

export function findAnswerTokens(text: string): string[] {
  if (!text) return []
  const hits: string[] = []
  for (const pattern of ANSWER_TOKEN_PATTERNS) {
    if (pattern.re.test(text)) hits.push(pattern.id)
  }
  return hits
}

export function scanMetadataForAnswerLeak(fields: Record<string, unknown>): AnswerLeakHit[] {
  const hits: AnswerLeakHit[] = []
  for (const [field, value] of Object.entries(fields)) {
    if (typeof value === 'string') {
      for (const token of findAnswerTokens(value)) hits.push({ field, token })
    } else if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (typeof item === 'string') {
          for (const token of findAnswerTokens(item)) hits.push({ field: `${field}[${index}]`, token })
        }
      })
    }
  }
  return hits
}

export function metadataHasAnswerLeak(fields: Record<string, unknown>): boolean {
  return scanMetadataForAnswerLeak(fields).length > 0
}
