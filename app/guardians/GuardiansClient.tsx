'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import HotlineCard from '@/components/HotlineCard'
import ExternalLinkGate from '@/components/ExternalLinkGate'
import { OFFICIAL_SOCIAL } from '@/lib/site'

// 家長指南（P0 審計 2026-12-16 新建）：講清免費／收費邊界、無社交互動、
// 私隱同求助熱線。唔扮教師審定、唔承諾成績、唔做個人化溫習計劃。
const CONTACT = 'dselevelup@gmail.com'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-6">
      <h2 className="mb-3 text-lg font-medium text-ink">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-ink-soft">{children}</div>
    </section>
  )
}

export default function GuardiansClient() {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-medium text-ink">
        {en ? 'A guide for parents and guardians' : '家長指南'}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {en
          ? 'What DSE Level Up is, what is free, what is paid, and how your child is kept safe here. Last updated 16 December 2026.'
          : 'DSE Level Up 係咩、邊啲免費、邊啲收費，同埋你嘅子女喺呢度點樣安全。最後更新：2026 年 12 月 16 日。'}
      </p>

      <Section title={en ? 'What this site is' : '呢個網站係咩'}>
        <p>
          {en
            ? 'DSE Level Up is an original DSE practice platform run by DSE students and alumni. Questions are original rewrites written to DSE question types; they are not HKEAA past papers, and the site is not affiliated with the HKEAA. Questions pass automated checks before going live and have not been reviewed question by question by registered teachers. We do not guarantee grades, and there is no personalised study plan: your child chooses subjects and topics.'
            : 'DSE Level Up 係一個由 DSE 學生同舊生營運嘅原創練習平台。題目按 DSE 題型原創改寫，唔係考評局歷屆試題，本站亦同考評局冇從屬關係。題目上線前通過自動檢查，未經註冊教師逐題審定。我哋唔會承諾你攞咩成績，亦冇個人化溫習計劃：科目同課題由學生自己揀。'}
        </p>
      </Section>

      <Section title={en ? 'What is free, what is paid' : '邊啲免費，邊啲收費'}>
        <ul className="ml-4 list-disc space-y-1">
          <li>
            {en
              ? 'Core features are free, with no ads. Without signing in, your child can try one set of 10 questions; signing in with Google is free and never charges automatically.'
              : '基本功能免費，冇廣告。唔登入可以試做 1 節 10 題；用 Google 登入免費，唔會自動收費。'}
          </li>
          <li>
            {en
              ? 'Printable practice papers are paid: one free trial paper per account, then HK$12 for a single paper or HK$79 for a pack of 10. From 21 to 28 December 2026 the Christmas pack is HK$59 (10 papers, limit 1 pack per account).'
              : '列印練習卷收費：每帳戶免費試 1 份，之後單份 HK$12、10 份套裝 HK$79。2026 年 12 月 21 至 28 日聖誕套裝 HK$59（10 份，每帳戶限 1 套）。'}
          </li>
          <li>
            {en
              ? 'Paid notes go on sale on 1 January 2027: HK$39 per subject, HK$99 for three subjects. Until then they cannot be bought.'
              : '付費筆記 2027 年 1 月 1 日開賣：HK$39／科、HK$99 三科。開賣之前買唔到。'}
          </li>
          <li>
            {en
              ? 'Card payment is handled by Stripe; card numbers go to Stripe, not to this site. Nothing is charged without a checkout your child completes.'
              : '信用卡付款由 Stripe 處理，卡號直接交俾 Stripe，唔經本站。冇完成結帳，唔會收費。'}
          </li>
        </ul>
      </Section>

      <Section title={en ? 'No social interaction here' : '呢度冇社交互動'}>
        <p>
          {en
            ? 'There is no messaging, no comments, no posts, no likes and no following on this site. Nobody can contact your child here, and nothing your child does here is visible to other users. We do not link to any student-run chat group. The only social accounts we link to are our official ones:'
            : '本站冇訊息、冇留言、冇帖文、冇心心、冇跟隨。冇人可以喺呢度聯絡你嘅子女，佢喺呢度做嘅嘢其他用戶亦睇唔到。我哋唔會連結任何學生自發嘅聊天群組。我哋連結嘅社交帳戶只有官方帳戶：'}
        </p>
        <ul className="ml-4 list-disc space-y-1">
          {OFFICIAL_SOCIAL.map((s) => (
            <li key={s.platform}>
              <ExternalLinkGate
                href={s.href}
                platform={s.platform}
                className="font-medium text-accent-strong underline underline-offset-2"
              >
                {s.platform} {s.handle}
              </ExternalLinkGate>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={en ? 'Privacy in short' : '私隱撮要'}>
        <p>
          {en
            ? 'Practice records stay in your child’s browser by default. Signing in syncs only the items listed in the privacy policy. We run no ads, use no tracking pixels, and never sell data. Synced data can be deleted at any time from the account page. Full detail: '
            : '練習紀錄預設只留喺子女嘅瀏覽器。登入之後只同步私隱政策列明嘅項目。我哋冇廣告、冇追蹤像素、永遠唔賣數據。同步資料隨時可以喺帳戶頁刪除。完整講法：'}
          <Link href="/privacy" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'privacy policy' : '私隱政策'}
          </Link>
          {en ? '. Data is processed outside Hong Kong (synced data in Tokyo; hosting, sign-in and payment providers may process data overseas). Before payment, the buyer must confirm they are 18 or over or have parent/guardian permission; only the statement version and time are recorded with the payment. Refund window: ask within 14 calendar days for mistaken or unused purchases; undelivered items or payments without permission should be raised promptly even after that. Safety detail: ' : '。資料會喺香港以外處理（同步資料喺東京；寄存、登入同付款供應商可能喺海外處理）。付款前，買家要確認已滿 18 歲或已獲家長／監護人同意；付款紀錄只保存聲明版本同時間。退款窗口：買錯或未用購買請喺 14 個曆日內提出；未能交付或未經同意付款，即使過咗窗口都請盡快提出。安全講法：'}
          <Link href="/transparency#student-safety" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'student safety' : '學生安全'}
          </Link>
          {en ? '.' : '。'}
        </p>
      </Section>

      <Section title={en ? 'If your child is struggling' : '如果子女好辛苦'}>
        <p>
          {en
            ? 'We are not counsellors and this site is not a crisis service. These Hong Kong hotlines are free and answered by trained people:'
            : '我哋唔係輔導員，本站亦唔係危機支援服務。以下香港熱線免費，由受過訓練嘅人接聽：'}
        </p>
        <HotlineCard emphasis />
      </Section>

      <Section title={en ? 'Seeing progress, and accessibility' : '睇進度，同無障礙'}>
        <p>
          {en
            ? 'Your child can open a printable monthly report on their own device: practice days, questions done, and topics that are steady or worth revisiting. It never compares them with other students and is not a grade prediction: '
            : '子女可以喺自己裝置開一份可列印嘅月度報告：練習日數、完成題數，同埋較穩或者值得再練嘅課題。報告永遠唔會同其他學生比較，亦唔係成績預測：'}
          <Link href="/guardians/report" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'monthly report for parents' : '家長月度報告'}
          </Link>
          {en ? '. Reading settings and our accessibility limits are set out in the ' : '。閱讀設定同我哋嘅無障礙限制寫喺'}
          <Link href="/accessibility" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'accessibility statement' : '無障礙說明'}
          </Link>
          {en ? '.' : '。'}
        </p>
      </Section>

      <Section title={en ? 'Contact us' : '聯絡我哋'}>
        <p>
          {en
            ? 'Questions, removal requests, or anything that does not match what this page says: email '
            : '有問題、想移除資料，或者發現呢版有邊句同實際唔同：電郵 '}
          <a href={`mailto:${CONTACT}`} className="font-medium text-accent-strong underline underline-offset-2">
            {CONTACT}
          </a>
          {en ? '. A real person reads it. Contact target: a reply within 7 days (a target, not a guarantee). For urgent safety matters, use the hotlines above.' : '。會有真人睇。聯絡目標：7 日內回覆（係目標，唔係保證）。緊急安全事項請用上面熱線。'}
        </p>
      </Section>
    </div>
  )
}
