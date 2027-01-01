'use client'

import { useEffect, useState } from 'react'
import { HeartHandshake } from 'lucide-react'
import { useLocale } from '@/lib/i18n'

// 打氣說話（Emma/UDL）— 溫暖共情、零責備。每日輪換 3 條（以日期作種子，
// 避免 hydration 不一致：mount 後才渲染）。
//
// ══ 2026-08-21：拆走假見證 ══
// 舊版標題係「過來人打氣牆」，每條落款「—— 匿名學長姐」。但呢啲說話係我哋
// 自己寫嘅，唔係任何一個真實學生講過嘅話。一句我哋寫、但簽住別人名嘅說話，
// 就係憲章 §8 禁嘅「假用戶見證」—— 而且係最難解釋嗰種：學生喺最脆弱嗰刻信咗
// 一個唔存在嘅人。
//
// 兩處改動：
//   ① 落款同標題拆走 —— 呢啲係編輯部寫畀你嘅說話，就照咁講。
//   ② 兩條【內容本身就係第一人稱經歷】嘅刪走重寫。「我當年都係 Band 3，
//      而家讀緊 U」同「我 Mock 考包尾，最後都夠分入到心儀科」唔係拆招牌就
//      補救得到 —— 佢哋本身就係一個關於某個具體人嘅事實聲稱，而嗰個人唔存在。
//      改寫成唔假託任何人嘅講法，唔會削弱佢哋想講嘅嘢。

const MESSAGES: { zh: string; en: string }[] = [
  { zh: '你嘅路唔止一條。今日先揀一小步，行咗先，路會慢慢清楚。', en: 'Your road is not only one road. Choose one small step today, take it, and the way gets clearer.' },
  { zh: '答錯唔係失敗。今日睇清楚一題點解錯，已經將困難變成自己嘅理解。', en: 'A wrong answer is not failure. Understanding one mistake today turns a difficulty into your own understanding.' },
  { zh: '唔使同任何人比。今日肯打開嚟做一題，已經係你為自己行嘅一步。', en: 'You do not need to compare yourself with anyone. Opening one question today is a step you took for yourself.' },
  { zh: '溫唔入腦嗰陣，可以唞 5 分鐘。休息唔係放棄，係畀自己回氣再行。', en: 'When nothing goes in, you can rest for 5 minutes. Resting is not giving up. It lets you breathe and continue.' },
  { zh: '一步一步嚟就可以。你嘅節奏，由你決定。', en: 'Step by step is enough. Your pace is yours to decide.' },
  { zh: '分數只反映嗰一日嘅練習，唔定義你，唔代表你嘅上限。', en: 'A score reflects one day of practice. It does not define you or your ceiling.' },
  { zh: 'Mock 分數唔係判詞。揀一個課題，今日先做好這一小步。', en: 'A mock result is not a verdict. Choose one topic. Today, just this small step.' },
  { zh: '攰就可以早啲瞓。照顧好自己，先有力氣繼續學，亦有力氣幫身邊嘅人。', en: 'If you are tired, you can sleep early. Caring for yourself gives you strength to keep learning and to help others.' },
  { zh: '你學到嘅嘢，將來可以幫到自己，亦可以幫到身邊嘅人。', en: 'What you learn can help you, and it can also help the people around you.' },
  { zh: '卡住嗰陣唔使一個人死撐。可以睇解析第一步，或者搵老師朋友傾一傾。', en: 'When you are stuck, you do not have to push alone. Read the first step of the explanation, or talk it through with a teacher or friend.' },
]

export default function EncouragementWall() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [picks, setPicks] = useState<typeof MESSAGES>([])

  useEffect(() => {
    const day = Math.floor(Date.now() / 86_400_000)
    setPicks([0, 1, 2].map((i) => MESSAGES[(day * 3 + i) % MESSAGES.length]))
  }, [])

  if (picks.length === 0) return null

  return (
    <div className="bg-surface-raised border border-line rounded-2xl p-5">
      <div className="flex items-center gap-2 text-ink-soft font-medium mb-3">
        <HeartHandshake size={16} className="text-gold" />
        {en ? 'A word from us' : '想同你講幾句'}
      </div>
      <ul className="space-y-2">
        {picks.map((msg, i) => (
          <li key={i} className="text-sm text-ink-muted leading-relaxed border-l-2 border-gold/30 pl-3">
            {en ? msg.en : msg.zh}
          </li>
        ))}
      </ul>
    </div>
  )
}
