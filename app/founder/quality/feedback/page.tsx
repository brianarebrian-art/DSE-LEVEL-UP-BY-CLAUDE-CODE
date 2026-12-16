import { redirect } from 'next/navigation'
import { requireFounder } from '@/lib/auth/founderAllowlist'
import ModuleFrame from '@/components/founder/ModuleFrame'
import SupportTicketAdmin from '@/components/founder/SupportTicketAdmin'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const founder = await requireFounder()
  if (!founder) redirect('/')
  return (
    <ModuleFrame
      title="意見工單"
      titleEn="Support Tickets"
      status="live"
      statusDetail="support_tickets；匿名提交，附件私人 bucket，公開回覆用回條查詢。"
    >
      <SupportTicketAdmin />
    </ModuleFrame>
  )
}
