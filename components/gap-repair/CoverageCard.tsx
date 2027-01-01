'use client'

import { useLocale } from '@/lib/i18n'
import {
  coverageForSubject,
  weightingLabel,
  type CoverageLevel,
  type CoverageLine,
} from '@/lib/gap-repair/coverage-fixture'

function levelLabel(level: CoverageLevel, en: boolean): string {
  if (level === 'available') return en ? 'Available to practise' : '可以練習'
  if (level === 'partial') return en ? 'Partial' : '部分覆蓋'
  if (level === 'not_covered') return en ? 'Not covered yet' : '尚未覆蓋'
  return en ? 'Unknown' : '未知'
}

function LineList({
  title,
  lines,
  en,
}: {
  title: string
  lines: CoverageLine[]
  en: boolean
}) {
  if (lines.length === 0) {
    return (
      <div>
        <h3 className="text-sm font-medium text-ink">{title}</h3>
        <p className="mt-1 text-sm text-ink-muted">{en ? 'None listed.' : '沒有列出項目。'}</p>
      </div>
    )
  }
  return (
    <div>
      <h3 className="text-sm font-medium text-ink">{title}</h3>
      <ul className="mt-2 space-y-2">
        {lines.map((line) => (
          <li key={line.id} className="text-sm leading-relaxed text-ink-soft">
            <span className="mr-2 inline-flex min-h-6 items-center rounded-full border border-line px-2 text-xs text-ink-muted">
              {levelLabel(line.level, en)}
            </span>
            {en ? line.en : line.zh}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function CoverageCard({ subject }: { subject: string }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const coverage = coverageForSubject(subject)
  if (!coverage) return null

  return (
    <section
      className="coverage-card mb-10 rounded-2xl border border-line bg-surface-raised p-5"
      aria-labelledby={`coverage-${subject}`}
    >
      <h2 id={`coverage-${subject}`} className="text-lg font-medium text-ink">
        {en ? 'What this subject covers here' : '本科在本站的覆蓋'}
      </h2>
      <p className="mt-2 text-sm text-ink-muted">
        {en
          ? `Source: ${coverage.source}. Verified at: ${coverage.verified_at}. This is a fixture summary, not a live-bank audit.`
          : `來源：${coverage.source}。核對日期：${coverage.verified_at}。這是示範摘要，不是正式題庫審核。`}
      </p>
      <p className="mt-2 text-sm text-ink-soft">{weightingLabel(coverage.official_weighting, en)}</p>
      {subject === 'ethics-religious' ? (
        <p className="mt-2 text-sm text-ink-soft">
          {en
            ? 'In 2027, Paper 2 Unit 1 (Buddhism) is offered in Chinese only. The English interface cannot change that answering language.'
            : '2027 年倫理與宗教卷二第一單元（佛教）只設中文應考。英文介面不能改變作答語言。'}
        </p>
      ) : null}
      {subject === 'music' || subject === 'visual-arts' ? (
        <p className="mt-2 text-sm text-ink-soft">
          {en
            ? 'This subject is not sold as complete listening or artwork appreciation. Gaps stay labelled.'
            : '本科不以完整聆聽或作品賞析出售。缺口會照實標示。'}
        </p>
      ) : null}
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <LineList title={en ? 'You can practise' : '可以練習'} lines={coverage.can_practise} en={en} />
        <LineList title={en ? 'Partial' : '部分覆蓋'} lines={coverage.partial} en={en} />
        <LineList title={en ? 'Not covered yet' : '尚未覆蓋'} lines={coverage.not_covered} en={en} />
      </div>
    </section>
  )
}
