import { completeSeoMetadata } from '@/lib/seo'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth/adminAllowlist'
import { getServiceSupabase } from '@/utils/supabase/server'
import LiveBankCount from '@/components/LiveBankCount'
import { safeLog } from '@/lib/safeLog'
import { ReviewPanel, type Batch, type HistoryRow } from './ReviewPanel'
import UserOverview from '@/components/admin/UserOverview'

// Admin 審核面板 — 只限 ADMIN_EMAILS 白名單（兩位創辦人）。中文單語內部工具。
// 身份唔夠 → 直接彈返首頁，頁面唔會透露自己存在啲乜。
export const dynamic = 'force-dynamic'

export const metadata = completeSeoMetadata({
  title: '內容審核管理 | DSE Level Up', // i18n-exempt: zh-Hant fixed search metadata
  description: '僅供授權管理員查看題庫覆核隊列、審核紀錄與內容統計的內部工作台。', // i18n-exempt: zh-Hant fixed search metadata
}, '/admin')

interface DraftRow {
  id: string
  subject: string
  topic?: string
  difficulty?: string
  question: string
  // 混合題型（2026-07-31）：MC 有 options／correctIndex，
  // 書寫題（text／long）改為 referenceAnswer（＋ long 可有 markingScheme）。
  type?: 'mc' | 'text' | 'long'
  options?: string[]
  correctIndex?: number
  referenceAnswer?: string
  markingScheme?: string
  explanation: string
  trapTypes?: string[]
  dnaTag?: string
}

const DRAFTS_DIR = join(process.cwd(), 'scripts', 'qbank', 'drafts')
const SENSEI_DIR = join(process.cwd(), 'data', 'sensei')

/** SENSEI 知識卡草稿。同題目共用同一個覆核面板，只係渲染分支唔同。 */
interface CardRow {
  id: string
  subject: string
  topic: string
  subTopic?: string
  difficulty?: string
  concept: string
  example: string
  examTechnique: string
  commonTrap: string
  keywords?: string[]
}

/**
 * 把 data/sensei/<科>/drafts/*.json 併入同一條覆核隊列。
 *
 * 點解唔另起一個面板：簽名紀律只應該有一套。多開一個介面，就會有第二套
 * 「邊個批准過」嘅規則，兩套將來一定會分歧。批次名加 `sensei/` 前綴，
 * pull-decisions.mjs 靠呢個前綴決定寫返邊個 decisions 檔。
 */
function loadSenseiBatches(): Batch[] {
  const out: Batch[] = []
  let subjectDirs: string[] = []
  try {
    subjectDirs = readdirSync(SENSEI_DIR, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()
  } catch (e) {
    safeLog('warn', 'admin: sensei dir unreadable', e)
    return []
  }
  for (const subject of subjectDirs) {
    const dir = join(SENSEI_DIR, subject, 'drafts')
    if (!existsSync(dir)) continue
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && !f.endsWith('.decisions.json')).sort()) {
      const stem = file.replace(/\.json$/, '')
      try {
        const parsed = JSON.parse(readFileSync(join(dir, file), 'utf8')) as CardRow[]
        if (!Array.isArray(parsed) || parsed.length === 0) continue
        const rows = parsed.filter((r) => typeof r?.id === 'string' && typeof r?.topic === 'string')
        const invalid = parsed.filter((r) => !(typeof r?.id === 'string' && typeof r?.topic === 'string'))
        if (invalid.length > 0) {
          safeLog(
            'warn',
            `admin: skipped ${invalid.length} invalid sensei card(s) in ${subject}/${file}: ${invalid.map((r) => String(r?.id ?? '?')).join(', ')}`,
          )
        }
        if (rows.length === 0) continue
        let local: Record<string, string> = {}
        const decPath = join(dir, `${stem}.decisions.json`)
        if (existsSync(decPath)) local = (JSON.parse(readFileSync(decPath, 'utf8'))?.decisions ?? {}) as Record<string, string>
        out.push({
          batch: `sensei/${subject}/${stem}`,
          subject,
          rows: rows.map((r) => ({
            id: r.id,
            subject: r.subject,
            topic: r.subTopic ? `${r.topic}・${r.subTopic}` : r.topic,
            difficulty: r.difficulty ?? '',
            // `question` 喺卡片語境即係卡片標題；面板用佢做每行嘅頭。
            question: r.topic,
            type: 'card' as const,
            concept: r.concept,
            example: r.example,
            examTechnique: r.examTechnique,
            commonTrap: r.commonTrap,
            explanation: (r.keywords ?? []).join('、'), // i18n-exempt: admin 中文單語內部工具
            trapTypes: [],
            dnaTag: '',
            status: local[r.id] === 'approved' || local[r.id] === 'rejected' ? local[r.id] : 'pending',
            decidedBy: '',
          })),
        })
      } catch (e) {
        safeLog('warn', `admin: bad sensei drafts file ${subject}/${file}`, e)
      }
    }
  }
  return out
}

function loadBatches(): Batch[] {
  let files: string[] = []
  try {
    // *.decisions.json = 本地決定；*.rejected.json = 閘門退回報告（只有 {id, reasons}，冇題目內容）。
    // 兩者都唔係草稿批次，唔可以入覆核隊列。
    files = readdirSync(DRAFTS_DIR).filter(
      (f) => f.endsWith('.json') && !f.endsWith('.decisions.json') && !f.endsWith('.rejected.json'),
    )
  } catch (e) {
    safeLog('warn', 'admin: drafts dir unreadable', e)
    return []
  }
  const batches: Batch[] = []
  for (const file of files.sort()) {
    const stem = file.replace(/\.json$/, '')
    try {
      const parsed = JSON.parse(readFileSync(join(DRAFTS_DIR, file), 'utf8')) as DraftRow[]
      if (!Array.isArray(parsed) || parsed.length === 0) continue
      // 唔合格嘅列（冇 id／question）唔入隊列，但要留低警告，唔好靜默吞咗。
      const rows = parsed.filter((r) => typeof r?.id === 'string' && typeof r?.question === 'string')
      const invalid = parsed.filter((r) => !(typeof r?.id === 'string' && typeof r?.question === 'string'))
      if (invalid.length > 0) {
        safeLog(
          'warn',
          `admin: skipped ${invalid.length} invalid draft row(s) in ${file}: ${invalid.map((r) => String(r?.id ?? '?')).join(', ')}`,
        )
      }
      if (rows.length === 0) continue
      // 本地已有嘅 decisions（review.html 匯出流程）都計入狀態
      let local: Record<string, string> = {}
      const decPath = join(DRAFTS_DIR, `${stem}.decisions.json`)
      if (existsSync(decPath)) {
        const doc = JSON.parse(readFileSync(decPath, 'utf8'))
        local = (doc?.decisions ?? {}) as Record<string, string>
      }
      batches.push({
        batch: stem,
        subject: rows[0]?.subject ?? 'unknown',
        rows: rows.map((r) => ({
          id: r.id,
          subject: r.subject,
          topic: r.topic ?? '',
          difficulty: r.difficulty ?? '',
          question: r.question,
          type: r.type ?? 'mc',
          options: r.options,
          correctIndex: r.correctIndex,
          referenceAnswer: r.referenceAnswer,
          markingScheme: r.markingScheme,
          explanation: r.explanation,
          trapTypes: r.trapTypes ?? [],
          dnaTag: r.dnaTag ?? '',
          status: local[r.id] === 'approved' || local[r.id] === 'rejected' ? local[r.id] : 'pending',
          decidedBy: '',
        })),
      })
    } catch (e) {
      safeLog('warn', `admin: bad drafts file ${file}`, e)
    }
  }
  return batches
}

export default async function AdminPage() {
  const admin = await requireAdmin()
  if (!admin) redirect('/')

  // Live inventory does not include review provenance; do not mix a repository
  // signature snapshot with the live denominator to invent current coverage.

  // ── 隊列 + 歷史（Supabase 未配置時降級為「本地 decisions only」照用）────
  const batches = [...loadBatches(), ...loadSenseiBatches()]
  let history: HistoryRow[] = []
  let dbOk = true
  try {
    const supabase = getServiceSupabase()
    const { data, error } = await supabase
      .from('review_decisions')
      .select('batch, draft_id, subject, topic, decision, comment, reviewer_name, created_at')
      .order('created_at', { ascending: false })
      .limit(200)
    if (error) throw error
    history = (data ?? []) as HistoryRow[]
    // DB 決定覆蓋本地狀態（同一題取最新一筆 —— data 已按時間倒序，first win）
    const latest = new Map<string, HistoryRow>()
    for (const d of history) {
      const key = `${d.batch}::${d.draft_id}`
      if (!latest.has(key)) latest.set(key, d)
    }
    for (const b of batches) {
      for (const r of b.rows) {
        const hit = latest.get(`${b.batch}::${r.id}`)
        if (hit) {
          r.status = hit.decision
          r.decidedBy = hit.reviewer_name ?? ''
        }
      }
    }
  } catch (e) {
    dbOk = false
    safeLog('warn', 'admin: supabase unavailable, local-only mode', e)
  }

  const pendingCount = batches.reduce((n, b) => n + b.rows.filter((r) => r.status === 'pending').length, 0)

  return (
    // Light-first（憲章 §3，2026-07-22 遷移）：/admin 係最後一個仍為深色霓虹嘅內部工具，
    // 依 dashboard/result 慣例補 bg-surface text-ink-soft（<body> 仍暗色，唔補就穿底）。
    <div className="min-h-screen bg-surface text-ink-soft">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <header className="mb-8">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-muted">
            Admin · 內部工具{/* i18n-exempt: admin */}
          </p>
          <h1 className="text-2xl font-medium text-ink">內容審核面板{/* i18n-exempt: admin 內部工具，只限創辦人 */}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {admin.name}（{admin.email}）{/* i18n-exempt: admin */}
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            審草稿決定同睇覆蓋率。決定寫入資料庫；題庫入庫仍要本地 promote 流程。{/* i18n-exempt: admin */}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href="/admin/quality"
              className="inline-flex min-h-11 items-center rounded-lg border border-accent/40 bg-accent/5 px-3 py-2 text-sm font-medium text-accent hover:bg-accent/10"
            >
              逐題質素覆核{/* i18n-exempt: admin */}
            </a>
            <a
              href="/founder"
              className="inline-flex min-h-11 items-center rounded-lg border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-soft hover:border-accent hover:text-accent"
            >
              返 Founder OS{/* i18n-exempt: admin */}
            </a>
            <a
              href="/admin/blueprint"
              className="inline-flex min-h-11 items-center rounded-lg border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-soft hover:border-accent hover:text-accent"
            >
              題目藍圖本機閘{/* i18n-exempt: admin */}
            </a>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4" role="status" aria-live="polite">
            <StatCard label="全站 Live 題數" /* i18n-exempt: admin */ value={<LiveBankCount />} className="text-accent" />
            <StatCard label="人手簽名題數" /* i18n-exempt: admin */ value="—" className="text-violet" />
            <StatCard label="覆蓋率" /* i18n-exempt: admin */ value="—" className="text-gold" />
            <StatCard label="待審題數" /* i18n-exempt: admin */ value={pendingCount.toLocaleString()} className="text-rose" />
          </div>
          <p className="mt-2 text-xs text-ink-muted">
            人手簽名題數與覆蓋率暫未有即時聚合資料，不以本地題庫估算。{/* i18n-exempt: admin */}
          </p>
          {!dbOk && (
            <div
              className="mt-3 rounded-lg border border-gold/30 bg-surface-sunken p-3 text-sm text-gold-strong"
              role="alert"
            >
              <p className="font-medium">資料庫暫時連唔上{/* i18n-exempt: admin */}</p>
              <p className="mt-1 text-ink-muted">
                隊列狀態只反映 repo 內本地 decisions；你可以繼續睇草稿，但網上儲存決定會失敗 —— 稍後再試，或者檢查 Supabase 連線。{/* i18n-exempt: admin */}
              </p>
            </div>
          )}
        </header>

        {/* 用戶概覽擺喺審核面板【之上】：呢個面板本來全部係「我哋做咗幾多題」，
            冇一個數係「有冇人用」。後者先係決定前者值唔值得做嗰個數。 */}
        <UserOverview />

        <ReviewPanel batches={batches} history={history} dbOk={dbOk} />

        <p className="mt-10 text-xs text-ink-muted">
          入庫唯一路徑：pull-decisions → promote-drafts（本地）→ 人手 wire → push。呢個面板只記錄決定，唔會自動改題庫。{/* i18n-exempt: admin */}
        </p>
      </div>
    </div>
  )
}

function StatCard({ label, value, className }: { label: string; value: React.ReactNode; className: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface-raised px-4 py-3">
      <div className={`text-2xl font-semibold ${className}`}>{value}</div>
      <div className="text-xs text-ink-muted">{label}</div>
    </div>
  )
}
