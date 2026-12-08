import 'server-only'
import { loadSubjectQuestionsFromSupabase } from '@/lib/practice/supabaseBank'
import type { AnyQuestion, MCQuestion, WrittenQuestion } from '@/data/questions/types'
import { isWrittenQuestion } from '@/data/questions/types'

/**
 * Interactive student practice always reads live published Grade-A Supabase rows.
 * Missing server credentials and unavailable databases fail closed. Environment
 * source overrides must never enable a static bank or previously fetched bank.
 */
export function loadBank(subjectId: string): Promise<AnyQuestion[]> {
  return loadSubjectQuestionsFromSupabase(subjectId)
}

export async function loadMcBank(subjectId: string): Promise<MCQuestion[]> {
  const all = await loadBank(subjectId)
  return all.filter((q): q is MCQuestion => q.type === 'mc')
}

export async function loadWrittenBank(subjectId: string): Promise<WrittenQuestion[]> {
  const all = await loadBank(subjectId)
  return all.filter(isWrittenQuestion)
}
