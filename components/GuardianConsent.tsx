'use client'

/**
 * 未滿 18 歲家長付款確認（2026-12-16 P1）。
 *
 * 結帳前必須勾選聲明先可以去 Stripe。聲明同時覆蓋已成年買家，
 * 所以唔使問年齡、唔收集出生日期或任何額外個人資料；勾選狀態
 * 以 boolean 傳俾 server 把關；server 只將聲明版本同確認時間
 * 寫入 Stripe metadata 作同意紀錄，唔記年齡。兩邊 checkout（列印卷／筆記列印包）
 * 都要求 guardianConsent === true，繞過介面直接打 API 都去唔到付款。
 */
export default function GuardianConsent({
  en,
  checked,
  onChange,
  id,
}: {
  en: boolean
  checked: boolean
  onChange: (next: boolean) => void
  id: string
}) {
  return (
    <div className="mt-4 rounded-xl border border-line bg-surface-sunken px-4 py-3">
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0"
          aria-describedby={`${id}-hint`}
        />
        <span className="text-sm leading-relaxed text-ink">
          {en
            ? 'I confirm I am 18 or over, or I am under 18 and my parent or guardian has agreed to this payment.'
            : '我確認我已滿 18 歲；或者我未滿 18 歲，而家長／監護人已同意呢次付款。'}
        </span>
      </label>
      <p id={`${id}-hint`} className="mt-1 pl-8 text-xs leading-relaxed text-ink-muted" role={checked ? undefined : 'status'}>
        {checked
          ? en
            ? 'Thank you. You can continue to payment.'
            : '多謝確認，可以繼續付款。'
          : en
            ? 'Please tick this statement before paying. We record only the statement version and confirmation time with the payment, for refund or dispute checks. We do not ask for your date of birth or age.'
            : '付款前請先勾選呢句聲明。我哋只會將聲明版本同確認時間隨付款紀錄保存，方便退款或爭議核對；唔會要求出生日期或年齡。'}
      </p>
    </div>
  )
}
