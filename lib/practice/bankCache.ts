import 'server-only'
import { loadSubjectQuestions } from '@/data/questions/load'
import {
  isSupabaseQuestionSourceEnabled,
  loadQuestionFromSupabase,
  loadQuestionsByIdsFromSupabase,
  loadSubjectQuestionsFromSupabase,
  sampleQuestionsFromSupabase,
  type SampleQuestionsOptions,
} from '@/lib/practice/supabaseBank'
import type { AnyQuestion, MCQuestion, WrittenQuestion } from '@/data/questions/types'
import { isWrittenQuestion } from '@/data/questions/types'
import { subjectHasBank } from '@/lib/practice/subjectMap'
import { selectAntiCheatSlice, selectMixedSlice } from '@/lib/practice/antiCheat'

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
 *
 * Egress 減量（2026-12-18）：練習抽題行 loadSampledBank（DB 內分層抽
 * ≤40 題），按 id 攞題行 loadBankByIds。loadBank 全池只剩列印卷
 * build/key（seed replay 要成池）同舊 session token 判分兩個入口。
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
 * 分層抽一節題（≤40）：生產行 DB RPC 抽題，只回抽中嘅題；
 * 離線（冇 Supabase 憑證）先至用靜態池加 antiCheat 抽題器，
 * 語義同 RPC 一致（cooldown 優先、課題×難度分層／題型輪替）。
 */
export async function loadSampledBank(
  subjectId: string,
  opts: SampleQuestionsOptions,
): Promise<AnyQuestion[]> {
  if (!subjectHasBank(subjectId)) return []
  if (isSupabaseQuestionSourceEnabled()) {
    return sampleQuestionsFromSupabase(subjectId, opts)
  }
  const bank = await loadBank(subjectId)
  let pool = bank.filter((q) => opts.types.includes(q.type))
  if (opts.topic) pool = pool.filter((q) => q.topic === opts.topic)
  if (opts.accept) pool = pool.filter(opts.accept)
  const excludeIds = new Set(opts.cooldownIds ?? [])
  return opts.mixed
    ? selectMixedSlice(pool, { seed: opts.seed, limit: opts.limit, excludeIds })
    : selectAntiCheatSlice(pool, { seed: opts.seed, limit: opts.limit, excludeIds })
}

/** 按 id 批量攞題（≤80）：生產行 DB RPC，離線用靜態池篩。 */
export async function loadBankByIds(
  subjectId: string,
  ids: readonly string[],
): Promise<AnyQuestion[]> {
  if (!subjectHasBank(subjectId) || ids.length === 0) return []
  if (isSupabaseQuestionSourceEnabled()) {
    return loadQuestionsByIdsFromSupabase(subjectId, ids)
  }
  const bank = await loadBank(subjectId)
  const byId = new Map(bank.map((q) => [q.id, q]))
  const out: AnyQuestion[] = []
  for (const id of ids.slice(0, 80)) {
    const q = byId.get(id) ?? byId.get(id.replace(/_en$/, ''))
    if (q && !out.some((o) => o.id === q.id)) out.push(q)
  }
  return out
}

/**
 * 核對一題答案用：單題查詢，唔載入成科題池（見 supabaseBank
 * loadQuestionFromSupabase）。單題查詢出錯退回按 id RPC 再試一次，
 * 都失敗就拋錯俾 route 回 503，唔再為咗一題拉成科池。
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
      console.error(`bankCache: single-question load failed for ${subjectId}, retrying by id`, err)
      const rows = await loadQuestionsByIdsFromSupabase(subjectId, [questionId])
      return rows[0] ?? null
    }
  }
  const bank = await loadBank(subjectId)
  return bank.find((q) => q.id === questionId) ?? bank.find((q) => q.id === baseId) ?? null
}
