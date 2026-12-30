'use client'

// i18n-exempt: admin local blueprint form
import { useMemo, useState } from 'react'
import {
  COMPULSORY_OPTIONAL,
  MATERIAL_DEPENDENCIES,
  MATERIAL_TYPES,
  MODALITIES,
  TASK_FORMS,
} from '@/lib/gap-repair/taxonomy'
import { scanMetadataForAnswerLeak } from '@/lib/gap-repair/answer-leak'
import {
  ADMIN_BLUEPRINT_DRAFT_KEY,
  existingQuestionBlueprintLocked,
  gateNewQuestionSave,
  type AdminBlueprintDraft,
} from '@/lib/gap-repair/admin-blueprint-store'

const EXISTING_FIXTURE = {
  id: 'fixture-existing-legacy-mc',
  subject: 'math',
  topic: 'fixture-topic',
  stem: 'Fixture: an older item with no blueprint labels yet.',
  marks: 1,
}

function emptyBlueprint(): Record<string, unknown> {
  return {
    paper: '',
    component: '',
    section: '',
    task_form: '',
    material_type: '',
    material_type_note: '',
    compulsory_optional: '',
    material_dependency: '',
    modality: '',
    concept_diagnosis_only: false,
    elective_path: '',
    findings: '',
  }
}

function SelectField({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string
  value: string
  options: readonly string[]
  disabled?: boolean
  onChange: (value: string) => void
}) {
  return (
    <label className="block text-sm text-ink">
      <span className="mb-1 block">{label}</span>
      <select
        className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">請選擇{/* i18n-exempt: admin */}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function BlueprintQuestionForm() {
  const [mode, setMode] = useState<'new' | 'existing'>('new')
  const locked = existingQuestionBlueprintLocked()
  const readOnly = mode === 'existing'
  const [stem, setStem] = useState('')
  const [marks, setMarks] = useState<number | ''>('')
  const [blueprint, setBlueprint] = useState<Record<string, unknown>>(emptyBlueprint)
  const [message, setMessage] = useState<string | null>(null)

  const leaks = useMemo(() => scanMetadataForAnswerLeak(blueprint), [blueprint])

  function openExisting() {
    setMode('existing')
    setStem(EXISTING_FIXTURE.stem)
    setMarks(EXISTING_FIXTURE.marks)
    setBlueprint(emptyBlueprint())
    setMessage(locked.message)
  }

  function openNew() {
    setMode('new')
    setStem('')
    setMarks('')
    setBlueprint(emptyBlueprint())
    setMessage(null)
  }

  function save() {
    if (readOnly) {
      setMessage(locked.message)
      return
    }
    const result = gateNewQuestionSave({ stem, marks, blueprint })
    setMessage(result.message)
    if (!result.ok) return
    const draft: AdminBlueprintDraft = {
      id: `local-draft-${Date.now()}`,
      mode: 'new',
      subject: 'fixture-subject',
      topic: 'fixture-topic',
      stem,
      marks,
      blueprint,
      savedAt: new Date().toISOString(),
    }
    try {
      const raw = localStorage.getItem(ADMIN_BLUEPRINT_DRAFT_KEY)
      const prev = raw ? (JSON.parse(raw) as AdminBlueprintDraft[]) : []
      localStorage.setItem(ADMIN_BLUEPRINT_DRAFT_KEY, JSON.stringify([draft, ...prev].slice(0, 20)))
    } catch {
      setMessage('本機儲存失敗。草稿未寫入正式題庫。') // i18n-exempt: admin
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-lg border border-line-strong px-4 text-sm"
          aria-pressed={mode === 'new'}
          onClick={openNew}
        >
          新題草稿{/* i18n-exempt: admin */}
        </button>
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-lg border border-line-strong px-4 text-sm"
          aria-pressed={mode === 'existing'}
          onClick={openExisting}
        >
          開啟現有題目（只讀藍圖）{/* i18n-exempt: admin */}
        </button>
      </div>

      <p className="text-sm text-ink-muted">
        本表只寫入此瀏覽器。不會改正式題庫、不會套用資料庫遷移。學生端永不顯示 metadata。{/* i18n-exempt: admin */}
      </p>

      <label className="block text-sm text-ink">
        <span className="mb-1 block">題幹{/* i18n-exempt: admin */}</span>
        <textarea
          className="min-h-24 w-full rounded-lg border border-line bg-surface px-3 py-2"
          value={stem}
          readOnly={readOnly}
          onChange={(event) => setStem(event.target.value)}
        />
      </label>

      <label className="block text-sm text-ink">
        <span className="mb-1 block">分數 marks{/* i18n-exempt: admin */}</span>
        <input
          type="number"
          min={1}
          className="min-h-11 w-full rounded-lg border border-line bg-surface px-3"
          value={marks}
          readOnly={readOnly}
          onChange={(event) => setMarks(event.target.value === '' ? '' : Number(event.target.value))}
        />
      </label>

      <fieldset disabled={readOnly} className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-medium text-ink">藍圖欄位（受控詞彙）{/* i18n-exempt: admin */}</legend>
        <label className="block text-sm text-ink">
          <span className="mb-1 block">paper</span>
          <input
            className="min-h-11 w-full rounded-lg border border-line bg-surface px-3"
            value={String(blueprint.paper ?? '')}
            onChange={(event) => setBlueprint((prev) => ({ ...prev, paper: event.target.value }))}
          />
        </label>
        <label className="block text-sm text-ink">
          <span className="mb-1 block">component</span>
          <input
            className="min-h-11 w-full rounded-lg border border-line bg-surface px-3"
            value={String(blueprint.component ?? '')}
            onChange={(event) => setBlueprint((prev) => ({ ...prev, component: event.target.value }))}
          />
        </label>
        <label className="block text-sm text-ink">
          <span className="mb-1 block">section</span>
          <input
            className="min-h-11 w-full rounded-lg border border-line bg-surface px-3"
            value={String(blueprint.section ?? '')}
            onChange={(event) => setBlueprint((prev) => ({ ...prev, section: event.target.value }))}
          />
        </label>
        <SelectField
          label="task_form"
          value={String(blueprint.task_form ?? '')}
          options={TASK_FORMS}
          disabled={readOnly}
          onChange={(value) => setBlueprint((prev) => ({ ...prev, task_form: value }))}
        />
        <SelectField
          label="material_type"
          value={String(blueprint.material_type ?? '')}
          options={MATERIAL_TYPES}
          disabled={readOnly}
          onChange={(value) => setBlueprint((prev) => ({ ...prev, material_type: value }))}
        />
        <SelectField
          label="material_dependency"
          value={String(blueprint.material_dependency ?? '')}
          options={MATERIAL_DEPENDENCIES}
          disabled={readOnly}
          onChange={(value) => setBlueprint((prev) => ({ ...prev, material_dependency: value }))}
        />
        <SelectField
          label="modality"
          value={String(blueprint.modality ?? '')}
          options={MODALITIES}
          disabled={readOnly}
          onChange={(value) => setBlueprint((prev) => ({ ...prev, modality: value }))}
        />
        <SelectField
          label="compulsory_optional"
          value={String(blueprint.compulsory_optional ?? '')}
          options={COMPULSORY_OPTIONAL}
          disabled={readOnly}
          onChange={(value) => setBlueprint((prev) => ({ ...prev, compulsory_optional: value }))}
        />
        <label className="block text-sm text-ink sm:col-span-2">
          <span className="mb-1 block">metadata findings（只供內部，不向學生顯示）{/* i18n-exempt: admin */}</span>
          <textarea
            className="min-h-20 w-full rounded-lg border border-line bg-surface px-3 py-2"
            value={String(blueprint.findings ?? '')}
            onChange={(event) => setBlueprint((prev) => ({ ...prev, findings: event.target.value }))}
          />
        </label>
      </fieldset>

      {leaks.length > 0 && (
        <p className="rounded-lg border border-gold/40 bg-gold/[0.08] p-3 text-sm text-ink" role="status">
          metadata 可能洩漏答案（{leaks.map((hit) => hit.field).join('、')}）。請改寫，不要把答案或正確選項寫進標籤。{/* i18n-exempt: admin */}
        </p>
      )}

      {readOnly && (
        <p className="text-sm text-ink-soft" role="status">
          {locked.message}
        </p>
      )}

      <button
        type="button"
        className="inline-flex min-h-11 items-center rounded-lg bg-accent-strong px-4 text-sm font-medium text-on-accent"
        onClick={save}
      >
        {readOnly ? '只讀，不能儲存藍圖' : '儲存本機草稿'}{/* i18n-exempt: admin */}
      </button>

      {message && (
        <p className="text-sm text-ink" role="status">
          {message}
        </p>
      )}
    </div>
  )
}
