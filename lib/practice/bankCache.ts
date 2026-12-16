import 'server-only'
import { loadSubjectQuestions } from '@/data/questions/load'
import {
  isSupabaseQuestionSourceEnabled,
  loadQuestionFromSupabase,
  loadSubjectQuestionsFromSupabase,
} from '@/lib/practice/supabaseBank'
import type { AnyQuestion, MCQuestion, WrittenQuestion } from '@/data/questions/types'
import { isWrittenQuestion } from '@/data/questions/types'
import { subjectHasBank } from '@/lib/practice/subjectMap'

const staticCache = new Map<string, Promise<AnyQuestion[]>>()

/**
 * Server-side student question bank loader (v2.1).
 *
 * When Supabase server credentials (`SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`)
 * are configured — which is true in all live production deployments — student practice
 * questions are loaded strictly from locked Supabase `public.questions`
 * (`published = true AND grade = 'A'`) with zero static-bank fallback.
 *
 * Only when Supabase server credentials are absent (offline local unit tests)
 * does it fall back to `loadSubjectQuestions(subjectId)`.
 */
export function loadBank(subjectId: string): Promise<AnyQuestion[]> {
  // 中央入口：前端 id → DB slug 映射喺 supabaseBank 做；未上線科（音樂）
  // 同未知 id 一律空池，唔好用靜態舊題扮上線。
  if (!subjectHasBank(subjectId)) return Promise.resolve([])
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

/**
 * 核對一題答案用：單題查詢，唔載入成科題池（見 supabaseBank
 * loadQuestionFromSupabase）。單題查詢出錯先退回全池，正確性優先，
 * 但正常路徑唔應該行到嗰度。
 */
export async function loadBankQuestion(
  subjectId: string,
  questionId: string,
): Promise<AnyQuestion | null> {
  if (!subjectHasBank(subjectId)) return null
  const baseId = questionId.replace(/_en$/, '')
  if (isSupabaseQuestionSourceEnabled()) {
    try {
      return await loadQuestionFromSupabase(subjectId, questionId)
    } catch (err) {
      console.error(`bankCache: single-question load failed for ${subjectId}, falling back to pool`, err)
    }
  }
  const bank = await loadBank(subjectId)
  return bank.find((q) => q.id === questionId) ?? bank.find((q) => q.id === baseId) ?? null
}
