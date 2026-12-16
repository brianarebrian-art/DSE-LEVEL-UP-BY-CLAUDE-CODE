'use client'

import Link from 'next/link'
import { Coffee, Footprints, Headphones, Wind} from 'lucide-react'
import { useLocale} from '@/lib/i18n'
import { OFFICIAL_SOCIAL} from '@/lib/site'
import ExternalLinkGate from '@/components/ExternalLinkGate'
import SpotIcon from '@/src/components/ui/SpotIcon'
import type { SensoryPref} from './SensoryMenu'

// 呼吸空間入口（階段 3 合併組）：一個入口、入面分區 ——
// 呼吸／聲音／落地／放榜等待／時間囊／官方帳戶。
// 子頁 URL 全部保留（/relax/breathing、/relax/solo、/relax/grounding、
// /waiting、/capsule），唔做 redirect，深連結唔斷。/relax/group 已移除
// 站外群組連結（P0 審計 2026-12-16），只留官方帳戶同熱線說明。
// 每區：標題＋一行說明＋一掣，用分隔線分區，唔用六張同款卡。
// 熱線由 layout 嘅 EmergencyBanner 喺內容之前出，呢度唔重複、唔遮。
//
// 沿用舊版裁決：細休息係唔係掣（撳落冇反應嘅嘢比冇更差）；
// 呼吸圓圈靜止（會郁嘅版本喺 /relax/breathing）；唔用「急救」醫療聲稱。

const buttonClass =
'inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-accent/40 px-4 py-2 text-sm font-medium text-accent transition-colors hover:bg-accent/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export default function RelaxLanding({
pref,
onReopenMenu,
}: {
pref: SensoryPref
onReopenMenu: () => void
}) {
const { locale} = useLocale()
const en = locale === 'en'

const resets = [
{ Icon: Coffee, title: en? 'Something warm': '一杯暖嘢', body: en? 'Tea, milk, water — just hold it for a bit.': '茶、奶、暖水都得，揸住一陣。'},
{ Icon: Footprints, title: en? 'Five-minute walk': '行五分鐘', body: en? 'Move your body and your head loosens too.': '郁下個身，個腦都會鬆啲。'},
{ Icon: Headphones, title: en? 'Quiet music': '靜靜聽歌', body: en? 'Nothing to follow along to. Just let it play.': '唔使跟住唱，由佢播。'},
{ Icon: Wind, title: en? 'Fresh air': '透透氣', body: en? 'Open a window. One long breath out.': '開個窗，長長咁呼一口氣。'},
]

return (
<div>
<header className="mb-4 text-center">
<div className="mb-2 flex justify-center">
{/* 官方吉祥物呼吸姿勢（六項大改④，取代 armchair 舊貼紙） */}
{/* eslint-disable-next-line @next/next/no-img-element */}
<img src="/illustrations/mascot-breathe.svg" alt="" aria-hidden width={640} height={640} loading="lazy" className="mascot w-36 rounded-2xl object-cover" />
</div>
<h1 className="font-serif text-3xl italic text-ink text-balance sm:text-4xl">
{en? 'You do not have to push every minute. Your life matters more than a score.': '唔使每一分鐘都逼自己。你嘅生命，比分數重要。'}
</h1>
<p className="mt-3 text-sm font-medium text-accent">
{en? 'Study-tired? Come take a breather. We rest together, then take the next step': '溫書攰咗？入嚟唞一唞。我哋一齊休息，再行下一步'}
</p>
<p className="mt-1 text-sm leading-relaxed text-ink-soft">
{en? 'Opening this today is already a step you took for yourself. No questions here, no countdown, no one rushing you.': '今日打開嚟，已經係你為自己行嘅一步。呢度冇題目、冇倒數、冇人會催促你。'}
</p>
<button
onClick={onReopenMenu}
className="mt-2 min-h-11 px-4 py-2 text-sm text-accent underline underline-offset-4 transition-colors hover:text-accent-hover"
>
{en? 'Reset sensory preferences': '重新設定感官偏好'}
</button>
</header>

{/* ── 呼吸 ── */}
<section aria-labelledby="relax-breathing" className="border-t border-line py-6">
<div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
<span
aria-hidden
className="flex size-28 shrink-0 flex-col items-center justify-center rounded-full bg-accent/25 ring-8 ring-accent/10"
>
<span className="text-sm text-ink">{en? 'Breathe in': '吸氣'}</span>
<span className="font-serif text-3xl text-ink tabular-nums">4</span>
<span className="text-xs text-ink-soft">{en? 'sec': '秒'}</span>
</span>
<div>
<h2 id="relax-breathing" className="font-serif text-xl text-ink">
{en? 'Breathing · when it gets too much': '呼吸 · 緊張嗰陣'}
</h2>
<p className="mt-1 text-sm leading-relaxed text-ink-soft">
{en? 'A quiet 4-7-8 cycle. Nothing needs to be solved in this moment.': '一個靜靜哋嘅 4-7-8 循環。呢一刻，乜都唔使解決。'}
</p>
<Link href="/relax/breathing" className={`${buttonClass} mt-3`}>
{en? 'Start breathing (1 min)': '開始呼吸（1 分鐘）'}
</Link>
</div>
</div>
</section>

{/* ── 聲音 ── */}
<section aria-labelledby="relax-sound" className={`border-t border-line py-6 ${pref.quiet? 'opacity-90': ''}`}>
<h2 id="relax-sound" className="flex items-center gap-2 font-serif text-xl text-ink">
<SpotIcon name="breath" size={24} className="text-accent" />
{en? 'Sound · solo recharge': '聲音 · 獨處充電'}
</h2>
<p className="mt-1 text-sm leading-relaxed text-ink-soft">
{pref.quiet
? en? 'Text-only breather, zone out (quiet mode).': '文字回氣、放空（安靜模式）。'
: en? 'Listen, breathe, zone out for a bit.': '聽聲、回氣、放空一陣。'}
</p>
<Link href="/relax/solo" className={`${buttonClass} mt-3`}>
{en? 'Open the sounds': '去聽聲'}
</Link>
</section>

{/* ── 落地 ── */}
<section aria-labelledby="relax-grounding" className="border-t border-line py-6">
<h2 id="relax-grounding" className="flex items-center gap-2 font-serif text-xl text-ink">
<SpotIcon name="hand" size={22} className="text-accent" />
{en? 'Grounding · back to now': '落地 · 拉自己返到當下'}
</h2>
<p className="mt-1 text-sm leading-relaxed text-ink-soft">
{en? 'The 5-4-3-2-1 exercise, using your senses one at a time.': '5-4-3-2-1 練習，用五官逐樣拉返當下。'}
</p>
<Link href="/relax/grounding" className={`${buttonClass} mt-3`}>
{en? 'Start grounding': '開始落地練習'}
</Link>

{/* 細休息：係建議清單，唔係掣。拆平做 ul，唔用四格卡。 */}
<h3 className="mt-6 font-serif text-lg text-ink">{en? 'Small resets': '細休息'}</h3>
<p className="mt-1 text-xs text-ink-muted">
{en? 'Nothing to tap — pick one and go do it.': '唔使㩒 —— 揀一樣，去做就得。'}
</p>
<ul className="mt-3 divide-y divide-line">
{resets.map(({ Icon, title, body}) => (
<li key={title} className="flex items-baseline gap-3 py-3">
<Icon size={18} strokeWidth={1.2} aria-hidden className="shrink-0 translate-y-0.5 text-gold" />
<p className="text-sm leading-relaxed text-ink-soft">
<span className="font-serif text-base text-ink">{title}</span>
<span aria-hidden> · </span>
{body}
</p>
</li>
))}
</ul>
</section>

{/* ── 放榜等待 ── */}
<section aria-labelledby="relax-waiting" className="border-t border-line py-6">
<h2 id="relax-waiting" className="flex items-center gap-2 font-serif text-xl text-ink">
<SpotIcon name="care" size={22} className="text-gold" />
{en? 'Waiting for results day': '放榜等待'}
</h2>
<p className="mt-1 text-sm leading-relaxed text-ink-soft">
{en? 'A slower place to wait: a daily line, breathing, and real places to ask for help.': '一個慢啲嘅地方等：每日一句、呼吸，同真實嘅求助方向。'}
</p>
<Link href="/waiting" className={`${buttonClass} mt-3`}>
{en? 'Go to the waiting space': '去放榜前空間'}
</Link>
</section>

{/* ── 時間囊 ── */}
<section aria-labelledby="relax-capsule" className="border-t border-line py-6">
<h2 id="relax-capsule" className="font-serif text-xl text-ink">
{en? 'Time capsule': '時間囊'}
</h2>
<p className="mt-1 text-sm leading-relaxed text-ink-soft">
{en
? 'Write to a later you, seal it, and pick a day to read it back. It stays on your device; nobody else can read it.'
: '寫畀之後嘅自己，封存佢，揀一日開返嚟睇。留喺你部機，冇其他人睇得到。'}
</p>
<Link href="/capsule" className={`${buttonClass} mt-3`}>
{en? 'Open the time capsule': '打開時間囊'}
</Link>
</section>

{/* ── 官方帳戶（站外未受控群組連結已移除，P0 審計 2026-12-16） ── */}
<section aria-labelledby="relax-official" className="border-t border-line py-6">
<h2 id="relax-official" className="font-serif text-xl text-ink">
{en? 'Official accounts': '官方帳戶'}
</h2>
<p className="mt-1 text-sm leading-relaxed text-ink-soft">
{en? 'Study tips and updates live on our official accounts. This site itself has no chat, comments or groups.': '溫書貼士同更新喺我哋官方帳戶。本站本身冇聊天、冇留言、冇群組。'}
</p>
<div className="mt-3 flex flex-wrap gap-2">
{OFFICIAL_SOCIAL.map((s) => (
<ExternalLinkGate key={s.platform} href={s.href} platform={s.platform} className={buttonClass}>
{s.platform} {s.handle}
</ExternalLinkGate>
))}
</div>
</section>

<p className="border-t border-line pt-4 text-center text-xs text-ink-soft">
{en? 'Even one minute counts. Skip it if you are not up for it. No one will blame you.': '唞 1 分鐘都得。唔想做就唔做，冇人會怪你。照顧自己，唔需要理由。'}
</p>
</div>
)
}
