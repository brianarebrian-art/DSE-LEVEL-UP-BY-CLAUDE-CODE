import 'server-only'
import { loadSubjectQuestions } from '@/data/questions/load'
import {
  isSupabaseQuestionSourceEnabled,
  loadSubjectQuestionsFromSupabase,
} from '@/lib/practice/supabaseBank'
import type { AnyQuestion, MCQuestion, WrittenQuestion } from '@/data/questions/types'
import { isWrittenQuestion } from '@/data/questions/types'

const staticCache = new Map<string, Promise<AnyQuestion[]>>()

/**
 * Server-side student question bank loader.
 *
 * When Supabase env vars are configured (all live deployments), student practice
 * questions are loaded strictly from Supabase `public.questions`
 * (`published = true AND grade = 'A'`) with zero static-bank fallback.
 *
 * Only when Supabase env vars are absent (offline local unit tests) does it use
 * `loadSubjectQuestions(subjectId)`.
 */
export function loadBank(subjectId: string): Promise<AnyQuestion[]> {
  if (isSupabaseQuestionSourceEnabled()) {
    return loadSubjectQuestionsFromSupabase(subjectId)
  }
  let pending = staticCache.get(subjectId)
  if (!pending) {
    pending = loadSubjectQuestions(subjectId)
    staticCache.set(subjectId, pending)
  }
  return pending
}

export async function loadMcBank(subjectId: string): Promise<MCQuestion[]> {
  const all = await loadBank(subjectId)
  return all.filter((q): q is MCQuestion => q.type === 'mc')
}

export async function loadWrittenBank(subjectId: string): Promise<WrittenQuestion[]> {
  const all = await loadBank(subjectId)
  return all.filter(isWrittenQuestion)
}
