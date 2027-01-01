'use client'

import { useEffect, useState } from 'react'
import { isShellEnabled, readLocalShellFlags, type ShellFlag } from '@/lib/gap-repair/flags'
import ModuleShell from '@/components/gap-repair/ModuleShells'
import { useLocale } from '@/lib/i18n'

export default function ModuleGate({ kind }: { kind: ShellFlag }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [ready, setReady] = useState(false)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const localOn = readLocalShellFlags()[kind] === true
    const allowLocal = process.env.NODE_ENV !== 'production'
    setOn(isShellEnabled(kind, { localOn, allowLocal }))
    setReady(true)
  }, [kind])

  if (!ready) {
    return <p className="px-4 py-10 text-sm text-ink-muted">{en ? 'Checking local flag…' : '正在檢查本機開關…'}</p>
  }
  if (!on) {
    return (
      <div className="px-4 py-10">
        <p className="text-sm text-ink-soft">
          {en ? 'This module is not open.' : '此模組尚未開放。'}
        </p>
      </div>
    )
  }
  return (
    <div className="px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <ModuleShell kind={kind} />
      </div>
    </div>
  )
}
