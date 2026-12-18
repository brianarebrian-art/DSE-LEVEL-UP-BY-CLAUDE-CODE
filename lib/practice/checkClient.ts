import type { McCheckResult, WrittenKeyResult } from '@/lib/practice/publicQuestion'

const snippets = new Map<string, string>()
const checkTokens = new Map<string, string>()
export function rememberCheckToken(subjectId: string, ids: string[], token: string): void {
  if (!token) return
  for (const id of ids) checkTokens.set(`${subjectId}|${id}`, token)
}
function tokenFor(subjectId: string, questionId: string): string | undefined {
  return checkTokens.get(`${subjectId}|${questionId}`) ?? checkTokens.get(`${subjectId}|${questionId.replace(/_en$/, '')}`)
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
      // 核對答案係學生撳掣後等緊嘅請求，優先過背景預取。
      priority: 'high',
    })
    if (!res.ok) throw new Error(`check_${res.status}`)
    return (await res.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

export function fetchMcCheck(
  subjectId: string,
  questionId: string,
  chosenText: string,
  durationMs?: number,
): Promise<McCheckResult> {
  return postJson<McCheckResult>('/api/practice/check', {
    subjectId,
    questionId,
    checkToken: tokenFor(subjectId, questionId),
    chosenText,
    ...(typeof durationMs === 'number' && Number.isFinite(durationMs) ? { durationMs: Math.round(durationMs) } : {}),
  })
}

export async function fetchWrittenKey(
  subjectId: string,
  questionId: string,
  submittedText: string,
  tableInputs?: Record<string, string>,
  interactiveInputs?: Record<string, string>,
  writtenInputs?: Record<string, string>,
): Promise<WrittenKeyResult> {
  const key = await postJson<WrittenKeyResult>('/api/practice/check', {
    subjectId,
    questionId,
    checkToken: tokenFor(subjectId, questionId),
    submittedText,
    ...(tableInputs ? { tableInputs } : {}),
    ...(interactiveInputs ? { interactiveInputs } : {}),
    ...(writtenInputs ? { writtenInputs } : {}),
  })
  rememberWrittenSnippet(questionId, key.referenceAnswer)
  return key
}
