import Link from 'next/link'
import { completeSeoMetadata } from '@/lib/seo'
import { getActiveSubjects } from '@/data/subjects'
import LiveBankCount from '@/components/LiveBankCount'
import { StudentBankDisclosure } from '@/components/practice/StudentBankDisclosure'
import PracticeShell from './PracticeShell'
import PracticeCatalogHeader from './PracticeCatalogHeader'

// The catalogue headings remain server-rendered; inventory labels share the live
// client subscription so an open tab never retains a build or request snapshot.
export const metadata = completeSeoMetadata({
  title: 'DSE 練習 | DSE Level Up', // i18n-exempt: zh-Hant fixed search metadata
  description: '選擇科目與課題開始個人化 DSE 練習，作答紀錄只儲存在你的裝置。公開科目入口見科目總覽。', // i18n-exempt: zh-Hant fixed search metadata
}, '/practice')

export default function PracticePage() {
  const subjects = getActiveSubjects()

  return (
    <>
      <PracticeCatalogHeader>
        <h1>DSE 練習題庫 · HKDSE Practice{/* i18n-exempt: bilingual server heading */}</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          即時題庫共 <LiveBankCount /> 條獨立改寫題目（多項選擇 <LiveBankCount field="mc" /> 條、書寫題 <LiveBankCount field="written" /> 條）。科目目錄設有 {subjects.length} 個 DSE 科目入口；各科即時供應以清單題數為準。{/* i18n-exempt: paired English paragraph below */}
          答錯即時睇到解析。書寫題永不機器批改，交卷後對照參考答案自評。所有題目為原創改寫，並非香港考試及評核局（HKEAA）官方試題。{/* i18n-exempt: paired English paragraph below */}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Live inventory: <LiveBankCount /> independently rewritten questions
          (<LiveBankCount field="mc" /> multiple-choice, <LiveBankCount field="written" /> written-response). The directory lists {subjects.length} HKDSE subject entries; current availability is shown by the count for each subject.
          The explanation opens as soon as you answer. Written-response questions are never machine-marked — you self-assess
          against the reference answer. Not affiliated with the HKEAA.
        </p>
        <p className="mt-2 text-xs text-ink-muted">
          — 表示即時題數暫未取得 · — means the live count is currently unavailable.{/* i18n-exempt: bilingual unavailable legend */}
        </p>
        <p className="mt-3 text-sm">
          <Link href="/subjects" className="text-accent underline underline-offset-4 hover:text-accent-strong">
            科目總覽 · Browse all subjects{/* i18n-exempt: bilingual link */}
          </Link>
        </p>
        <div className="mt-5">
          <StudentBankDisclosure />
        </div>
        <section aria-labelledby="practice-subjects-heading" className="mt-6">
          <h2 id="practice-subjects-heading" className="text-base font-medium text-ink">
            科目 · Subjects{/* i18n-exempt: bilingual heading */}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-ink-soft">
            {subjects.map((s) => (
              <li key={s.id}>
                <Link href={`/subjects/${s.id}`} className="hover:text-accent underline-offset-2 hover:underline">
                  {s.name} — <LiveBankCount subject={s.id} /> 總題數 / total questions（<LiveBankCount subject={s.id} field="mc" /> MC / multiple-choice、<LiveBankCount subject={s.id} field="written" /> 書寫題 / written-response）{/* i18n-exempt: bilingual count labels */}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </PracticeCatalogHeader>

      <PracticeShell />
    </>
  )
}
