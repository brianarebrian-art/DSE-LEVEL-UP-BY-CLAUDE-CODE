'use client'

import { useEffect, useMemo, useState } from 'react'
import { Bell, BellOff, CheckCircle2, Send, Share, Smartphone } from 'lucide-react'
import {
  pushSupported, pushPermission, deviceHints, currentSubscription,
  subscribePush, unsubscribePush, sendTestPush,
  type SubscribeResult, type TestPushResult, type PushConfig,
} from '@/lib/push/client'

// 推送設定（2026-12-16 完善）：
// 引導三步（揀科目日期 → 允許通知 → 測試）、前一晚/朝早分開開關、
// 下一次提醒預覽、退訂兩下確認、權限拒絕指引、iOS PWA 限制說明。
// 原則：只喺考試前一晚 22:00 同朝早 06:30 提，唔做營銷推送，唔騷擾。

const SLOT_KEY = 'dse_push_slots'

export interface SlotPrefs { night: boolean; morning: boolean }
export function readSlots(): SlotPrefs {
  try {
    const o = JSON.parse(localStorage.getItem(SLOT_KEY) ?? '{}') as Record<string, unknown>
    return { night: o.night !== false, morning: o.morning !== false }
  } catch { return { night: true, morning: true } }
}

export default function PushSettings({ en, dates, onSlots }: {
  en: boolean
  /** 全部考試日 YYYY-MM-DD（自選科目 + 手填） */
  dates: string[]
  onSlots: (s: SlotPrefs) => void
}) {
  const tr = (zh: string, e: string) => (en ? e : zh)
  const [on, setOn] = useState<boolean | 'unknown'>('unknown')
  const [perm, setPerm] = useState<string>('unknown')
  const [slots, setSlots] = useState<SlotPrefs>({ night: true, morning: true })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [confirmOff, setConfirmOff] = useState(false)
  const [testCooldown, setTestCooldown] = useState(0)
  const hints = useMemo(() => deviceHints(), [])
  const supported = pushSupported()

  useEffect(() => {
    const s = readSlots(); setSlots(s); onSlots(s)
    setPerm(pushPermission())
    if (!supported) { setOn(false); return }
    void currentSubscription().then((sub) => setOn(!!sub))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (testCooldown <= 0) return
    const t = setTimeout(() => setTestCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [testCooldown])

  const cfg = (): PushConfig => ({
    examDate: dates[0] ?? null, examDates: dates,
    night: slots.night, morning: slots.morning, lang: en ? 'en' : 'zh',
  })

  // 「下一次提醒」要用而家時間計：伺服器同瀏覽器嘅 Date.now() 唔同，
  // 喺 render／useMemo 計會 hydration 對唔上。先出 null（兩邊一致），
  // mount 後先喺 useEffect 計。
  const [nextReminder, setNextReminder] = useState<string | null>(null)
  useEffect(() => {
    const now = Date.now()
    const cands: { at: number; label: string }[] = []
    for (const d of dates) {
      if (slots.night) {
        const at = Date.parse(`${d}T22:00:00+08:00`) - 86400000
        cands.push({ at, label: tr('前一晚執嘢', 'Night-before packing') })
      }
      if (slots.morning) {
        cands.push({ at: Date.parse(`${d}T06:30:00+08:00`), label: tr('考試朝早出門', 'Exam-morning departure') })
      }
    }
    const next = cands.filter((c) => c.at > now).sort((a, b) => a.at - b.at)[0]
    if (!next) { setNextReminder(null); return }
    const when = new Date(next.at).toLocaleString(en ? 'en-HK' : 'zh-HK', {
      timeZone: 'Asia/Hong_Kong', month: 'numeric', day: 'numeric',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    })
    setNextReminder(`${when} · ${next.label}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dates, slots, en])

  const subscribe = async () => {
    setBusy(true); setMsg(null)
    try {
      const r: SubscribeResult = await subscribePush(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY)
      setPerm(pushPermission())
      setOn(r === 'ok')
      setMsg(
        r === 'ok' ? tr('開咗。撳下面「測試推送」確認部機真係收到。', 'On. Tap “Send test” below to confirm this device receives it.')
        : r === 'denied' ? tr('通知權限被拒絕咗。跟下面步驟開返，唔使重裝。', 'Notification permission was denied. Follow the steps below to re-enable it.')
        : r === 'unsupported' ? tr('呢個瀏覽器唔支援推送。用上面日曆提醒代替，一樣準時。', 'This browser does not support push. Use the calendar reminder above instead.')
        : r === 'not-configured' ? tr('推送功能未設定好，暫時開唔到。', 'Push is not set up yet.')
        : tr('開唔到，試多次。', 'Could not turn it on. Try again.'))
    } finally { setBusy(false) }
  }

  const unsubscribe = async () => {
    if (!confirmOff) { setConfirmOff(true); return }
    setBusy(true)
    try {
      const serverOk = await unsubscribePush()
      setOn(false); setConfirmOff(false)
      setMsg(serverOk
        ? tr('已退訂，唔會再收到考試提醒。', 'Unsubscribed. No more exam reminders.')
        : tr('部機已退訂，唔會再出通知。伺服器紀錄會自動清走。', 'This device is unsubscribed and will not show notifications. The server record will be cleaned up automatically.'))
    } finally { setBusy(false) }
  }

  const test = async () => {
    setBusy(true); setMsg(null)
    try {
      const r: TestPushResult = await sendTestPush(cfg())
      if (r === 'sent') {
        setTestCooldown(60)
        setMsg(tr('測試已送出。幾秒內應該彈出「測試通知」。冇彈嘅話，拉低通知欄睇，或者檢查專注模式有冇擋住。',
                  'Test sent. A “Test notification” should appear within seconds. If not, pull down the notification shade and check Focus mode.'))
      } else if (r === 'gone') {
        setOn(false)
        setMsg(tr('舊訂閱已失效。重新開一次推送就得。', 'The old subscription expired. Turn reminders on again.'))
      } else if (r === 'forbidden') {
        setMsg(tr('呢部機嘅訂閱紀錄唔完整。先退訂，再重新開推送。', 'This device’s subscription record is incomplete. Unsubscribe, then turn it on again.'))
      } else {
        setMsg(tr('測試送唔出，檢查網絡再試。', 'Test could not be sent. Check your connection and try again.'))
      }
    } finally { setBusy(false) }
  }

  const toggleSlot = (k: keyof SlotPrefs) => {
    const next = { ...slots, [k]: !slots[k] }
    if (!next.night && !next.morning) {
      setMsg(tr('兩個時段都關咗就等於冇提醒。不如直接退訂。', 'Both slots off means no reminders. Unsubscribing is cleaner.'))
    }
    setSlots(next); onSlots(next)
    try { localStorage.setItem(SLOT_KEY, JSON.stringify(next)) } catch { /* 私隱模式 */ }
  }

  if (on === 'unknown') return null

  const step = 'flex gap-2 text-xs text-ink-muted leading-relaxed'
  const num = 'shrink-0 w-5 h-5 rounded-full border border-line-strong inline-flex items-center justify-center text-[11px] text-ink'

  return (
    <div className="mt-4 pt-4 border-t border-line" data-testid="push-settings">
      <div className="flex items-center justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-ink inline-flex items-center gap-1.5">
          {on ? <Bell size={15} aria-hidden /> : <BellOff size={15} aria-hidden />}
          {tr('考試推送通知', 'Exam push reminders')}
        </p>
        <span className={`text-xs px-2 py-0.5 rounded-full border ${on ? 'border-accent text-ink' : 'border-line-strong text-ink-muted'}`}>
          {on ? tr('已開啟', 'On') : tr('未開啟', 'Off')}
        </span>
      </div>

      <p className="text-xs text-ink-muted leading-relaxed mb-3">
        {tr('只提兩次：考試前一晚 22:00 執嘢、朝早 06:30 睇出門時間。冇營銷推送，唔會日日彈。天氣突變唔會即時通知，我哋做唔到，唔扮做到。',
            'Only two reminders: 22:00 the night before to pack, 06:30 on the morning to check departure. No marketing pushes, no daily spam. We cannot send instant weather alerts, so we will not pretend otherwise.')}
      </p>

      {/* 三步引導 */}
      <div className="space-y-1.5 mb-3">
        <p className={step}><span className={num}>1</span>
          {dates.length
            ? tr(`已揀 ${dates.length} 個考試日，提醒會按呢啲日子出。`, `${dates.length} exam day(s) selected. Reminders follow these dates.`)
            : tr('先喺上面揀科目，或者填考試開始時間。未揀日子就開推送，唔會收到任何提醒。',
                 'Pick your subjects above, or enter an exam start time first. Without dates, no reminder will ever fire.')}
        </p>
        <p className={step}><span className={num}>2</span>
          {tr('撳「開啟提醒」，喺系統彈窗揀「允許」。', 'Tap “Turn on reminders”, then choose “Allow” in the system prompt.')}
        </p>
        <p className={step}><span className={num}>3</span>
          {tr('撳「測試推送」，確認部機真係收到先算設定好。', 'Tap “Send test” and confirm this device actually receives it.')}
        </p>
      </div>

      {dates.length === 0 && (
        <p className="text-xs text-ink bg-surface-sunken border-l-[3px] border-gold rounded-lg px-3 py-2 mb-3 leading-relaxed">
          {tr('而家未有考試日。開咗推送都唔會彈，先揀科目最穩陣。',
              'No exam dates yet. Push would never fire. Pick subjects first.')}
        </p>
      )}

      {/* iOS PWA 限制 */}
      {hints.ios && !hints.standalone && (
        <div className="text-xs text-ink bg-surface-sunken border-l-[3px] border-accent rounded-lg px-3 py-2 mb-3 leading-relaxed">
          <p className="font-medium inline-flex items-center gap-1"><Smartphone size={13} aria-hidden />
            {tr('iPhone / iPad 要先加到主畫面', 'iPhone / iPad: add to Home Screen first')}</p>
          <p className="mt-1">
            {tr('iOS 唔俾 Safari 分頁收推送。要用 iOS 16.4 或以上，撳分享掣揀「加至主畫面」，之後由主畫面圖示開 DSE Level Up，再返嚟呢頁開提醒。',
                'iOS does not allow push in a Safari tab. On iOS 16.4 or later, tap Share, choose “Add to Home Screen”, open DSE Level Up from the Home Screen icon, then return here to turn reminders on.')}
          </p>
          <p className="mt-1 inline-flex items-center gap-1"><Share size={12} aria-hidden />
            {tr('分享 → 加至主畫面 → 由圖示開啟', 'Share → Add to Home Screen → open from icon')}</p>
        </div>
      )}
      {hints.ios && hints.standalone && (
        <p className="text-xs text-ink-muted mb-3 leading-relaxed">
          {tr('你已經由主畫面開啟，iOS 推送可以用。記得唔好刪走主畫面圖示，刪咗訂閱會失效。',
              'You opened from the Home Screen, so iOS push can work. Do not delete the Home Screen icon, or the subscription stops working.')}
        </p>
      )}

      {/* 時段開關 */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        {([['night', tr('前一晚 22:00', 'Night before 22:00')], ['morning', tr('朝早 06:30', 'Morning 06:30')]] as const).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={slots[k]} onClick={() => toggleSlot(k)}
            className={`ml-press min-h-11 rounded-xl border px-2 text-xs inline-flex items-center justify-center gap-1.5 ${slots[k] ? 'border-accent bg-surface-sunken text-ink font-medium' : 'border-line-strong text-ink-muted'}`}>
            {slots[k] && <CheckCircle2 size={13} aria-hidden />}{label}
          </button>
        ))}
      </div>

      {on && nextReminder && (
        <p className="text-xs text-ink-muted mb-3">
          {tr('下一次提醒：', 'Next reminder: ')}{nextReminder}
        </p>
      )}
      {on && !nextReminder && dates.length > 0 && (
        <p className="text-xs text-ink-muted mb-3">
          {tr('揀咗嘅日子已經過咗，或者時段關咗，暫時冇下一次提醒。',
              'The selected dates have passed, or both slots are off. No upcoming reminder.')}
        </p>
      )}

      {!supported ? (
        <p className="text-xs text-ink bg-surface-sunken border-l-[3px] border-gold rounded-lg px-3 py-2 leading-relaxed">
          {tr('呢個瀏覽器唔支援推送通知。用上面「下載日曆提醒」代替，或者換 Chrome / Edge / 已加到主畫面嘅 iOS 開。',
              'This browser does not support push. Use “Download calendar reminder” above, or open in Chrome / Edge / the iOS Home Screen app.')}
        </p>
      ) : !on ? (
        <button type="button" onClick={() => void subscribe()} disabled={busy}
          className="ml-press w-full min-h-11 rounded-xl bg-accent-strong hover:bg-accent-hover text-on-accent font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60">
          <Bell size={15} aria-hidden />
          {busy ? tr('開啟緊…', 'Turning on…') : tr('開啟提醒', 'Turn on reminders')}
        </button>
      ) : (
        <div className="space-y-2">
          <button type="button" onClick={() => void test()} disabled={busy || testCooldown > 0}
            className="ml-press w-full min-h-11 rounded-xl bg-accent-strong hover:bg-accent-hover text-on-accent font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60">
            <Send size={15} aria-hidden />
            {testCooldown > 0
              ? tr(`測試已送出（${testCooldown} 秒後可再試）`, `Test sent (retry in ${testCooldown}s)`)
              : tr('測試推送', 'Send test push')}
          </button>
          <button type="button" onClick={() => void unsubscribe()} disabled={busy} aria-pressed={confirmOff}
            className={`ml-press w-full min-h-11 rounded-xl border px-3 inline-flex items-center justify-center gap-2 text-sm disabled:opacity-60 ${confirmOff ? 'border-warn text-ink' : 'border-line-strong text-ink-soft'}`}>
            <BellOff size={15} aria-hidden />
            {confirmOff ? tr('再撳一次確認退訂', 'Tap again to confirm unsubscribe') : tr('退訂，唔再收提醒', 'Unsubscribe')}
          </button>
        </div>
      )}

      {/* 權限拒絕指引 */}
      {perm === 'denied' && (
        <div className="text-xs text-ink-muted leading-relaxed mt-3 bg-surface-sunken rounded-lg px-3 py-2">
          <p className="font-medium text-ink">{tr('通知權限而家係封鎖狀態', 'Notifications are currently blocked')}</p>
          {hints.ios ? (
            <p className="mt-1">{tr('去 iOS「設定 → 通知 → DSE Level Up」開返「允許通知」。如果搵唔到，先由主畫面圖示開一次網站。',
              'Open iOS Settings → Notifications → DSE Level Up and turn on “Allow Notifications”. If it is not listed, open the site from the Home Screen icon once first.')}</p>
          ) : hints.android ? (
            <p className="mt-1">{tr('撳瀏覽器網址列左邊圖示 → 網站設定 → 通知 → 允許。或者去 Android「設定 → 應用程式 → 瀏覽器 → 通知」檢查。',
              'Tap the icon left of the address bar → Site settings → Notifications → Allow. Or check Android Settings → Apps → your browser → Notifications.')}</p>
          ) : (
            <p className="mt-1">{tr('撳網址列左邊鎖頭／設定圖示 → 通知 → 允許，然後重新整理呢頁。',
              'Click the lock / settings icon left of the address bar → Notifications → Allow, then reload this page.')}</p>
          )}
          <p className="mt-1">{tr('開唔返都唔緊要，用上面日曆提醒一樣準時。', 'If you cannot re-enable it, the calendar reminder above works just as well.')}</p>
        </div>
      )}

      {msg && (
        <p role="status" className="text-xs text-ink mt-3 bg-surface-sunken border-l-[3px] border-accent rounded-lg px-3 py-2 leading-relaxed">
          {msg}
        </p>
      )}

      <p className="text-xs text-ink-muted mt-3 leading-relaxed">
        {tr('伺服器唔知你幾時考、喺邊考。佢送嘅推送係空白嘅，係咪你考試日由你部機自己判斷。退訂隨時得，唔使登入。',
            'The server never learns your exam date or venue. Its push is empty; your device decides whether it is your exam day. Unsubscribe any time, no login needed.')}
      </p>
    </div>
  )
}
