import { NextResponse } from 'next/server'
import { getServiceSupabase } from '@/utils/supabase/server'
export const dynamic = 'force-dynamic'
const STUDENT_STATUS: Record<string, string> = { open: 'received', fixed: 'fixed', rejected: 'no_change' }
export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get('ref') ?? ''
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ref)) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  const { data, error } = await getServiceSupabase().from('question_reports').select('question_id, status, created_at').eq('id', ref).maybeSingle()
  if (error || !data) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  return NextResponse.json({ status: STUDENT_STATUS[data.status] ?? 'received', questionId: data.question_id, createdAt: data.created_at })
}
