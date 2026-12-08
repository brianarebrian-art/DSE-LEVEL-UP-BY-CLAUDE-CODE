import type { McCheckResult, WrittenKeyResult } from '@/lib/practice/publicQuestion'

const snippets = new Map<string, string>()
const grants = new Map<string, string>()
const choices = new Map<string, Map<string, string>>()

/** Grants come only from the catalog; the server still verifies identity and scope. */
export function rememberQuestionGrants(subjectId: string, questions: readonly { id: string; checkToken?: string; options?: string[]; optionKeys?: string[] }[]): void {
  for (const q of questions) {
    const key = `${subjectId}:${q.id}`
    grants.delete(key)
    choices.delete(key)
    if (typeof q.checkToken === 'string' && q.checkToken.length <= 2048) grants.set(key, q.checkToken)
    if (q.options && q.optionKeys && q.options.length === q.optionKeys.length) choices.set(key, new Map(q.options.map((text, i) => [text, q.optionKeys![i]])))
  }
  while (grants.size > 500) {
    const key = grants.keys().next().value!
    grants.delete(key)
    choices.delete(key)
  }
}

function checkToken(subjectId: string, questionId: string): string {
  const token = grants.get(`${subjectId}:${questionId}`)
  if (!token) throw new Error('question_not_authorized')
  return token
}

export function rememberWrittenSnippet(id: string, text: string): void {
  if (text) snippets.set(id, text.slice(0, 120))
}

export function writtenSnippet(id: string): string {
  return snippets.get(id) ?? ''
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 20000)
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    })
    if (!res.ok) throw new Error(`check_${res.status}`)
    return (await res.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

export async function fetchMcCheck(
  subjectId: string,
  questionId: string,
  chosenText: string,
  durationMs?: number,
): Promise<McCheckResult> {
  const choiceKey = choices.get(`${subjectId}:${questionId}`)?.get(chosenText)
  if (!choiceKey) throw new Error('option_not_authorized')
  return postJson<McCheckResult>('/api/practice/check', {
    subjectId,
    questionId,
    checkToken: checkToken(subjectId, questionId),
    choiceKey,
    ...(typeof durationMs === 'number' && Number.isFinite(durationMs) ? { durationMs: Math.round(durationMs) } : {}),
  })
}

export async function fetchWrittenKey(
  subjectId: string,
  questionId: string,
  submittedText: string,
): Promise<WrittenKeyResult> {
  const key = await postJson<WrittenKeyResult>('/api/practice/check', {
    subjectId,
    questionId,
    checkToken: checkToken(subjectId, questionId),
    submittedText,
  })
  rememberWrittenSnippet(questionId, key.referenceAnswer)
  return key
}
