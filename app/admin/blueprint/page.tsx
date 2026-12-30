import { completeSeoMetadata } from '@/lib/seo'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth/adminAllowlist'
import BlueprintQuestionForm from '@/components/admin/BlueprintQuestionForm'

export const dynamic = 'force-dynamic'

export const metadata = completeSeoMetadata({
  title: '題目藍圖本機閘 | DSE Level Up', // i18n-exempt: zh-Hant fixed search metadata
  description: '僅供授權管理員在本機填寫題目藍圖欄位的內部工作台，不會寫入正式題庫。', // i18n-exempt: zh-Hant fixed search metadata
}, '/admin/blueprint')

export default async function AdminBlueprintPage() {
  const admin = await requireAdmin()
  if (!admin) redirect('/')
  return (
    <div className="min-h-screen bg-surface px-4 py-10 text-ink">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-2 text-2xl font-medium">題目藍圖本機閘{/* i18n-exempt: admin */}</h1>
        <p className="mb-6 text-sm text-ink-muted">
          新題缺少完整藍圖就不能儲存。現有題目的藍圖欄位只讀，等候審核回填。此頁不套用資料庫遷移。{/* i18n-exempt: admin */}
        </p>
        <BlueprintQuestionForm />
      </div>
    </div>
  )
}
