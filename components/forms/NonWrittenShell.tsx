export default function NonWrittenShell({
  kind,
  en,
}: {
  kind: 'listening' | 'speaking' | 'sba-support' | 'practical'
  en: boolean
}) {
  const copy = {
    listening: {
      zhTitle: '聆聽殼 FIXTURE',
      enTitle: 'Listening shell FIXTURE',
      zh: '此殼沒有錄音，不能當作完整聆聽練習。音樂聆聽卷仍未在本平台完整提供。',
      enText: 'This shell has no recording and is not complete listening practice. Music listening papers are not fully offered here.',
    },
    speaking: {
      zhTitle: '說話殼 FIXTURE',
      enTitle: 'Speaking shell FIXTURE',
      zh: '此殼只提供說話任務說明，沒有口試評核，也沒有自動評分。',
      enText: 'This shell only shows a speaking task prompt. It is not an oral exam and it is not auto-marked.',
    },
    'sba-support': {
      zhTitle: '校本評核支援殼 FIXTURE',
      enTitle: 'SBA support shell FIXTURE',
      zh: '這不是學校校本評核，也不代替教師評分。只列出學生可自行準備的步驟。',
      enText: 'This is not school SBA and does not replace teacher assessment. It only lists steps a student can prepare.',
    },
    practical: {
      zhTitle: '實習殼 FIXTURE',
      enTitle: 'Practical shell FIXTURE',
      zh: '此殼沒有實驗器材或作品評賞材料。視藝評賞與實習考試仍未完整提供。',
      enText: 'This shell has no lab equipment or artwork materials. Visual Arts appreciation and practical exams are not fully offered.',
    },
  }[kind]

  return (
    <article className="rounded-xl border border-line-strong bg-surface-raised p-4">
      <p className="text-xs font-medium text-ink-muted">FIXTURE · {kind}</p>
      <h2 className="mt-1 text-lg font-semibold">{en ? copy.enTitle : copy.zhTitle}</h2>
      <p className="mt-2 text-sm leading-relaxed">{en ? copy.enText : copy.zh}</p>
    </article>
  )
}
