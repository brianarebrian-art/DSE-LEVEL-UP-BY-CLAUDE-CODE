'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'

const CONTACT = 'dselevelup@gmail.com'

export default function TermsClient() {
  const { locale } = useLocale()
  const en = locale === 'en'

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-medium text-ink">{en ? 'Terms of use' : '使用條款'}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {en
            ? 'This page states the limits of the site, plainly and with respect for you. It is not a contract reviewed by a lawyer, and it does not claim that any wording has been legally cleared. If anything here is unclear, ask us. Dialogue helps us do better.'
            : '呢版用平實嘅說話講清楚本站嘅限制，尊重每一位同學。佢唔係經律師審定嘅合約，亦唔聲稱任何字句已經通過法律審核。有唔清楚嘅地方，歡迎問我哋。對話令我哋做得更好。'}
        </p>
      </header>

      <section className="mb-8 space-y-3 text-sm leading-relaxed text-ink-soft">
        <h2 className="text-lg font-medium text-ink">{en ? 'Not the exam board' : '唔係考評局'}</h2>
        <p>
          {en
            ? 'DSE Level Up is not the Hong Kong Examinations and Assessment Authority (HKEAA), not a school, and not affiliated with the HKEAA. Questions here are original practice items. They are not official HKEAA papers. Official past papers are on the HKEAA website.'
            : 'DSE Level Up 唔係香港考試及評核局（考評局），唔係學校，亦同考評局冇從屬關係。呢度嘅題目係原創練習，並非考評局官方試題。官方歷屆試題請到考評局網站下載。'}
        </p>
      </section>

      <section className="mb-8 space-y-3 text-sm leading-relaxed text-ink-soft">
        <h2 className="text-lg font-medium text-ink">{en ? 'No grade promise' : '唔會保證成績'}</h2>
        <p>
          {en
            ? 'Using this site does not promise a DSE grade or level. Practice figures, when shown, are about your practice on this site. They are not a prediction of the grade the HKEAA will publish. Some subjects do not show a level range at all.'
            : '用本站唔等於承諾任何 DSE 成績或者等級。有顯示嘅練習數字，只係講你喺本站嘅練習，唔係預測考評局會公布嘅成績。有啲科目根本唔會顯示等級範圍。'}
        </p>
        <p>
          {en
            ? 'Where the 2027 paper has no multiple-choice questions, the multiple-choice set is a concept warm-up. It is not the exam format, and it is not counted in the practice-performance estimate.'
            : '2027 年考卷冇選擇題嘅科目，選擇題只係概念溫習，唔係考試題型，亦唔會計入練習表現估算。'}
        </p>
      </section>

      <section className="mb-8 space-y-3 text-sm leading-relaxed text-ink-soft">
        <h2 className="text-lg font-medium text-ink">{en ? 'How difficulty is set' : '難度點定'}</h2>
        <p>
          {en
            ? 'Difficulty is set by us internally. Easy, medium and hard are our own labels. They are not HKEAA levels, and any difficulty mix you choose is our internal setting, not an HKEAA distribution.'
            : '難度係我哋內部設定。易、中、難係我哋自己嘅標籤，唔係考評局等級。你揀嘅難度比例亦係內部設定，唔係考評局嘅分佈。'}
        </p>
        <p>
          {en
            ? 'In some subjects, questions were written about 10% above public-exam level. In other subjects, the aim was close to public-exam level. That 10% figure is a writing target for part of the bank. It is not a measured result for every subject.'
            : '部分科目出題時約高過公開試水平一成。其他科目以接近公開試水平為目標。嗰一成係部分題庫嘅出題目標，唔係全科量度出嚟嘅結果。'}
        </p>
        <p>
          {en
            ? 'None of this difficulty setting has been calibrated with a sample of candidates. Practice is for learning the logic. It is not a prediction of a public-exam grade, and it does not promise any result. If a set feels hard, that says nothing about your worth or your final grade.'
            : '呢套難度設定全部未經考生樣本校準。練習係用嚟掌握邏輯，唔係預測公開試等級，亦唔承諾任何成績。一節做得辛苦，唔代表你嘅價值，亦唔代表最終等級。'}
        </p>
      </section>

      <section className="mb-8 space-y-3 text-sm leading-relaxed text-ink-soft">
        <h2 className="text-lg font-medium text-ink">{en ? 'How questions go live' : '題目點上線'}</h2>
        <p>
          {en
            ? 'Questions go live after automated checks. They have not been reviewed by registered teachers. We do not describe a question as signed off unless a record says so. Counts of what is in practice, withdrawn, or held back are on the transparency page, from one source.'
            : '題目經自動檢查上線，未經註冊教師審定。冇紀錄嘅題，我哋唔會寫成已經簽核。練習中、已收起、暫停放入練習嘅題數，以透明度頁同一個來源為準。'}
        </p>
        <p>
          <Link href="/transparency" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'Transparency' : '透明度'}
          </Link>
        </p>
      </section>

      <section className="mb-8 space-y-3 text-sm leading-relaxed text-ink-soft">
        <h2 className="text-lg font-medium text-ink">{en ? 'Students and accounts' : '學生同帳戶'}</h2>
        <p>
          {en
            ? 'You can do one free set of 10 practice questions without signing in; after that, you need to sign in with Google to keep practising. Signing in and core features are free with no ads; only printable practice papers are paid, as set out below. What is stored on the device, what is synced if you sign in, and how to delete it, is set out in the privacy policy. That page is the one to read for personal data. Most people using this site are under 18.'
            : '唔登入可以免費做 1 節 10 題練習，之後要用 Google 登入先可以繼續做題。登入同基本功能免費，冇廣告；收費只限列印練習卷，見下面。邊啲資料留喺部機、登入之後邊啲會同步、點樣刪除，寫喺私隱政策。個人資料以嗰版為準。用本站嘅人大部分未夠 18 歲。'}
        </p>
        <p>
          <Link href="/privacy" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'Privacy policy' : '私隱政策'}
          </Link>
        </p>
      </section>

      <section className="mb-8 space-y-3 text-sm leading-relaxed text-ink-soft">
        <h2 className="text-lg font-medium text-ink">{en ? 'Printable practice papers and payment' : '列印練習卷同付款'}</h2>
        <p>
          {en
            ? 'Core features are free with no ads. Only printable practice papers are paid. Each account gets one free trial paper. After that, a single paper is HK$12 and a pack of 10 papers is HK$79. Charging starts on 15 December 2026. Printable papers are original mock practice, not HKEAA papers.'
            : '基本功能免費，冇廣告。收費只限列印練習卷。每帳戶免費試 1 份；之後單份 HK$12、10 份套裝 HK$79。2026 年 12 月 15 日開始收費。列印卷係原創模擬練習，唔係考評局試卷。'}
        </p>
        <p>
          {en
            ? 'Each successfully generated new paper uses one credit, including generating again with the same specification, because the questions are newly drawn. If generation fails or is interrupted, retrying does not deduct again. Reprinting a paper you have already generated costs nothing. Changing the subject, topics, difficulty or language, or adding the answer booklet afterwards, is a new paper and uses another credit. Credits have no cash value, cannot be transferred, and do not expire while the account remains in use unless we give reasonable notice of a change.'
            : '每次成功生成一份新卷用一份額度，包括同一規格再生成，因為題目會重新抽。生成失敗或中斷後重試，唔會重扣。重印已生成嘅卷唔扣額。改科目、課題、難度或語言，或者生成後先加答案卷，係新一份卷，會再用一份額度。額度冇現金價值、唔可以轉讓；帳戶使用期間唔設到期，如有改變會合理通知。'}
        </p>
        <p>
          {en
            ? 'Refunds: if a payment is refunded through Stripe, unused credits from that purchase are deducted in proportion to the refund; papers already generated are not taken back. For a mistaken purchase or a payment that did not add credits, email us with the payment date and amount. Do not email card numbers.'
            : '退款：如付款經 Stripe 退款，該次購買未用嘅額度會按退款比例扣回；已生成嘅卷唔會收回。買錯或付款後冇加額，電郵我哋並提供付款日期同金額。唔好電郵卡號。'}
        </p>
        <p>
          {en
            ? 'Referrals: when a new account redeems a referral code within 48 hours of signing up, both sides receive 5 papers. Each account can redeem once, self-referral is not allowed, and each code can be redeemed at most 20 times. Abusive or fraudulent use may lead to credits being removed.'
            : '推薦：新帳戶喺註冊後 48 小時內兌換推薦碼，邀請人同受邀者雙向各送 5 份。每帳戶只可兌換一次、唔可以自邀、每碼最多兌換 20 次。濫用或欺詐使用，額度可被移除。'}
        </p>
        <p>
          {en
            ? 'If you are under 18, only pay with a parent or guardian’s permission and a payment method you are allowed to use. Card payment is handled by Stripe; see the privacy policy for payment records.'
            : '未夠 18 歲，只可喺家長或監護人同意下，用你獲准使用嘅付款方式付款。信用卡付款由 Stripe 處理；付款紀錄見私隱政策。'}
        </p>
      </section>

      <section className="mb-8 space-y-3 text-sm leading-relaxed text-ink-soft">
        <h2 className="text-lg font-medium text-ink">{en ? 'Contact' : '聯絡'}</h2>
        <p>
          {en ? 'Email ' : '電郵 '}
          <a href={`mailto:${CONTACT}`} className="font-medium text-accent-strong underline underline-offset-2">
            {CONTACT}
          </a>
          {en ? '. A person replies, and we will talk it through with you.' : '。會有人回覆，同你一齊傾清楚。'}
        </p>
      </section>
    </div>
  )
}
