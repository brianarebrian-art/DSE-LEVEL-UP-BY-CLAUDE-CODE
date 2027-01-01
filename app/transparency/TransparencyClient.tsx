'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import BankCountScope from '@/components/BankCountScope'
import type { WithdrawalBatch } from '@/data/questions/repair-stats'
import HotlineCard from '@/components/HotlineCard'
import PerfP75Section from '@/components/PerfP75Section'
import { useHashScrollFocus } from '@/lib/useHashScrollFocus'

const CONTACT = 'dselevelup@gmail.com'

// 階段 3 合併（2026-12-11）：/transparency 改名「信任與透明」一頁。
// 併入原 /trust「我哋唔係咩」五點（五張 Q&A 入口卡刪走，合併後無意義）、
// 原 /community-safety 全段（id="student-safety"，熱線唔摺埋、唔被遮）。
// 舊 URL 由 next.config.ts redirect 過嚟；舊頁檔案喺 redirect 上線核實後先刪。
// 去重：書寫題自評只留 /about#method；表現估算詳述只留 /about#practice-figures；
// 即時題數只留呢度一處，無數唔顯示（唔出「—」）。
// Transparency page — deliberately HONEST. It does NOT claim "not AI-generated" or
// "reviewed by frontline tutors"; the content is alumni + AI co-authored and passes
// automated checks, and we say exactly that. No fabricated provenance.
//
// 2026-09-25: the named review records (decisions.json) were deleted on Yuna's
// instruction, together with the batch table and the "N questions carry a named
// review record" figure that were generated from them. Nothing on this page may
// claim human, line-by-line review again unless new records back it.
//
// 2026-09-29 (Yuna): "follow the style and reasoning of 2012–2025 past papers" was removed.
// Until a lawyer or the HKEAA confirms it, no public text links AI to past papers
// (the HKEAA copyright notice bars use of its publications with AI tools).
// Plain-words labels for the withdrawal log. Every key of WITHDRAW_CODES
// (data/questions/hidden-topics.ts) needs a case here (withdrawal-log.test.mts); free-text
// reasons arrive as OTHER and are shown only as the generic label.
function reasonLabel(code: string, en: boolean): string {
  switch (code) {
    case 'POSITIONAL_RATIONALE_REFERENCE':
      return en ? 'The explanation points at an option by its position' : '解析用位置講選項，洗牌之後會指錯'
    case 'IMPOSSIBLE_PREMISE':
      return en ? 'The question’s set-up is scientifically wrong' : '題目設定唔符合科學事實'
    // Founders' reply 55a (2026-10-09): their sentence, word for word.
    case 'PURE_RECALL':
      return en
        ? 'Could be answered by recalling a name, definition or year alone, which does not fit this site’s focus on understanding and reasoning; replaced by an applied question'
        : '題目只需背誦名稱、定義或年份即可作答，不符合本平台重理解、重推理的方向；已由情境應用題取代'
    case 'DUPLICATE_STEM':
      return en
        ? 'The stem duplicates another practice item, so it is left out of student practice. The question is kept in storage and this is not an answer error'
        : '題幹與另一條練習題重複，已從學生練習收起。題目仍留在倉庫，這不是答案錯誤'
    case 'CLOUD_ONLY':
      return en
        ? 'Exists only in the cloud mirror and was never written into the official bank. Withheld from practice. The cloud row was not deleted, and this is not an answer error'
        : '只存在於雲端鏡像，從未寫入官方題庫。已從練習收起。雲端資料行沒有刪除，這不是答案錯誤'
    default:
      return en ? 'A fault was found in the question' : '題目發現有錯'
  }
}

// 學生安全小節殼（原 /community-safety Section，標題降為 h3）。
function SafetySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h3 className="mb-3 text-lg font-medium text-ink">{title}</h3>
      <div className="space-y-3 text-sm leading-relaxed text-ink-soft">{children}</div>
    </section>
  )
}

function NoRow({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2 text-ink-soft">
      <span aria-hidden className="text-ink-muted">—</span>
      <span>{children}</span>
    </li>
  )
}

export default function TransparencyClient({
  withdrawals,
  cloudMirrorWithheld,
}: {
  withdrawals: WithdrawalBatch[]
  /** Cloud-mirror ids that were never in the official bank. Not an inventory total. */
  cloudMirrorWithheld: number
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const counts = useLiveBankCounts()
  // /community-safety redirect 落嚟嘅 #student-safety（同其他 hash）
  // 要喺 client render 同即時題數載入之後再捲一次，先入到視口。
  useHashScrollFocus()

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl sm:text-4xl font-medium text-ink mb-3">
        {en ? 'Trust and transparency' : '信任與透明'}
      </h1>
      <p className="text-ink-soft mb-10 leading-relaxed">
        {en
          ? 'We’d rather be honest about how this is built than oversell it. Everything on this page can be checked: what we are not, how the questions are made, how your data is handled, how students are kept safe here, and where the limits are.'
          : '我哋寧願老老實實講清楚係點整出嚟，都唔想誇大。呢版上面每一樣嘢你都查得到：我哋唔係咩、題目點樣製作、你嘅數據點樣處理、學生喺呢度點樣安全、同埋邊度有限制。'}
      </p>

      {/* 證據一覽（2026-12-22 知道／使用／信賴第一階段）：主張集中一處，
          每項下面各節有詳情，唔新增未核實數字。 */}
      <section aria-labelledby="evidence-at-a-glance" className="border-t border-line pt-8 mb-4">
        <h2 id="evidence-at-a-glance" className="mb-3 text-xl font-medium text-ink">{en ? 'Evidence at a glance' : '證據一覽'}</h2>
        <ul className="space-y-2.5 text-sm leading-relaxed text-ink-soft list-disc pl-5">
          <li>{en ? 'Original mock practice, not HKEAA papers. We are not affiliated with the HKEAA.' : '原創模擬練習，唔係考評局試卷。我哋同考評局冇從屬關係。'}</li>
          <li>{en ? 'Core features are free, with no ads.' : '基本功能免費，冇廣告。'}</li>
          <li>{en ? 'Registered-teacher question-by-question review coverage is currently 0%. Automated checks are never counted as teacher review.' : '註冊教師逐題審定覆蓋率目前係 0%。自動檢查唔會當教師審定。'}</li>
          <li>{en ? 'Printable papers: one free trial paper per account, then HK$12 for a single paper or HK$79 for a pack of 10.' : '列印練習卷：每帳戶免費試 1 份，單份 HK$12、10 份套裝 HK$79。'}</li>
          <li>{en ? 'We never promise what grade you will get, and practice results are not a grade prediction.' : '我哋唔會承諾你攞咩成績，練習結果亦唔係成績預測。'}</li>
        </ul>
      </section>

      {/* 我哋唔係咩（原 /trust 五點，逐字搬入） */}
      <section aria-labelledby="what-we-are-not" className="border-t border-line pt-8 mb-4">
        <h2 id="what-we-are-not" className="mb-3 text-xl font-medium text-ink">{en ? 'What we are not' : '我哋唔係咩'}</h2>
        <ul className="space-y-1.5 text-sm leading-relaxed text-ink-soft">
          <li>
            {en
              ? '· Not affiliated with the HKEAA. Not endorsed, not approved, not in partnership. Official papers and results come from them.'
              : '· 同香港考試及評核局冇任何從屬關係。冇獲認可、冇獲授權、冇合作。官方試題同成績以佢哋為準。'}
          </li>
          <li>{en ? '· Not a company and not a school — a project run by DSE students and alumni. Core features are free, with no ads.' : '· 唔係公司，亦唔係學校 —— 一個由 DSE 學生同舊生營運嘅專案。基本功能免費，冇廣告。'}</li>
          <li>{en ? '· Not a crisis or counselling service.' : '· 唔係危機支援或者輔導服務。'}</li>
          <li>{en ? '· Not audited or certified by anybody outside the project.' : '· 冇任何專案以外嘅人審計或者認證過。'}</li>
          <li>{en ? '· Not a place where anyone can contact you — there is no messaging of any kind here.' : '· 唔係一個有人搵得到你嘅地方 —— 呢度冇任何形式嘅訊息功能。'}</li>
        </ul>
      </section>

      {/* 題目質素（原 transparency 卡 1，去卡改列表） */}
      <section aria-labelledby="question-quality" className="border-t border-line pt-8 mt-8">
        <h2 id="question-quality" className="text-xl font-medium text-ink mb-3">
          {en ? 'How we keep the questions sound' : '我哋點樣確保題目質素'}
        </h2>
        <ul className="space-y-2.5 text-sm text-ink-soft leading-relaxed list-disc pl-5">
          <li>{en ? 'Every question is co-authored by DSE alumni with AI, then passes automated checks before it goes live. The questions have not been reviewed by registered teachers.' : '每一條題目都由 DSE 舊生 + AI 協作編寫，上線前要通過自動檢查。題目未經註冊教師審定。'}</li>
          <li>{en ? 'All items are original rewrites written to DSE question types and assessment points — they are NOT official HKEAA questions, and no official content is copied.' : '全部都係原創改寫，按 DSE 題型同考核重點撰寫 —— 並非 HKEAA 官方試題，亦無複製任何官方內容。'}</li>
          <li>{en ? 'Numeric / calculation questions are verified by parametric brute-force checking.' : '數值／計算題以參數化方式 brute-force 驗算。'}</li>
          <li>{en ? 'Spotted a mistake? Tell us and we’ll fix it as soon as we can.' : '發現錯誤？話我哋知，我哋會盡快修正。'}</li>
        </ul>
      </section>

      {/* Where the questions come from. The disclosure link under every practice
          question points here. */}
      <section id="provenance" className="mt-12 scroll-mt-20 border-t border-line pt-10">
        <h2 className="text-2xl font-medium text-ink mb-3">
          {en ? 'Where the questions come from' : '啲題目點嚟'}
        </h2>
        <p className="text-ink-soft leading-relaxed mb-5">
          {en
            ? 'Every question starts as an AI-assisted draft co-authored with DSE alumni, then passes automated gates before it goes live: terminology and written-register checks, structural and difficulty-mix validation, and a format gate that refuses anything with missing materials. These are machine checks, not a person signing off on each question. Questions have not been reviewed by registered teachers, and we do not claim otherwise. There is no “teacher-approved” badge anywhere on this site.'
            : '每一條題目都係由 DSE 舊生同 AI 協作嘅初稿，上線前要通過自動閘：術語同書面語檢查、結構同難度比例驗證、以及一個材料唔齊就唔畀過嘅格式閘。呢啲係機器檢查，唔係有人逐題簽名。題目未經註冊教師審定 —— 我哋唔會扮有，本站亦冇任何「教師已審定」徽章。'}
        </p>
        {/* 2026-09-30（UX 循環 LOOP 12）：講清楚每題有咩、冇咩資料，冇嘅就唔標示。 */}
        <p className="text-ink-soft leading-relaxed mb-5">
          {en
            ? 'Every question has an ID, shown under the explanation after you answer; quote it when you report a problem. Each question label backfills the syllabus version from the question record and the subject bank’s last-update date, and labels both scopes plainly: topic-level mapping, not verified question by question, and not a per-question revision date. It always says the question was not reviewed question by question by a registered teacher.'
            : '每條題目都有題號，答完之後喺解析底部見到；報錯時引用題號就得。每題標籤會回填考綱版本（題目紀錄年份）同本科題庫最後更新日期，並標明範圍：課題層面對照、未逐題驗證，更新日期唔係逐題修訂日期。標籤會寫明未經註冊教師逐題審定，唔會用課題層面對照扮逐題紀錄。'}
        </p>
        <h3 className="text-base font-medium text-ink mb-2">{en ? 'Live published inventory' : '即時已上線題數'}</h3>
        {counts !== null && (
          <dl className="mb-3">
            <div>
              <dt className="text-xs text-ink-muted">{en ? 'Published practice questions' : '已上線練習題'}</dt>
              <dd className="text-2xl font-medium tabular-nums text-ink">{counts.total.toLocaleString()}</dd>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-8 gap-y-2">
              <div>
                <dt className="text-xs text-ink-muted">{en ? 'Multiple-choice, marked instantly' : '選擇題，即時批改'}</dt>
                <dd className="text-lg font-medium tabular-nums text-ink">{counts.mc.toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">{en ? 'Written, self-assessed (never machine-marked)' : '書寫題，自評（機器永不批改）'}</dt>
                <dd className="text-lg font-medium tabular-nums text-ink">{counts.written.toLocaleString()}</dd>
              </div>
            </div>
          </dl>
        )}
        {counts !== null && <div className="mb-3"><BankCountScope counts={counts} /></div>}
        <p className="text-ink-muted text-sm leading-relaxed mb-5">
          {en
            ? 'This figure comes only from the live published-bank count service. If the service is offline or unavailable, no figure is shown — never a local or generated fallback. Current withdrawn, held-topic, pending-review and program-recomputed totals are not available from this service, so no figures are shown for them. Program-recomputed items without individual review stay out of practice. Withdrawal does not always mean an answer error: reasons also include pure-recall replacement, duplicate stems, and items that exist only in the cloud mirror.'
            : '呢個數只取自即時已上線題庫統計。離線或服務未能提供數字時唔會顯示數字，唔會用本機或生成檔補上。服務未提供目前已收起、課題暫緩、待核同程式重算題數，所以唔展示呢啲總數。程式重算後未經逐題人手覆核嘅題目唔會放入練習。收起唔一定代表答案錯誤，亦包括替換純背誦題、重複題幹，以及只存在於雲端鏡像的題。'}
        </p>
        {cloudMirrorWithheld > 0 && (
          <p className="text-ink-muted text-sm leading-relaxed mb-5">
            {en
              ? `${cloudMirrorWithheld.toLocaleString()} items exist only in the cloud mirror and were never written into the official bank. They are withheld from practice. They are not part of the official written or withdrawn inventory, and their cloud rows were not deleted.`
              : `另有 ${cloudMirrorWithheld.toLocaleString()} 條只存在於雲端鏡像，從未寫入官方題庫。它們已從練習收起，不計入官方已編寫或已收起題數，雲端資料行沒有刪除。`}
          </p>
        )}
        {/* 最近退回紀錄（審計 #7，創辦人 2026-10-04 回覆 A7-3 A）：只列日期、原因、科目及條數，不列題目。 */}
        {withdrawals.length === 0 && (
          <>
            <h3 className="text-base font-medium text-ink mb-2">{en ? 'Dated withdrawal records' : '附日期退回紀錄'}</h3>
            <p className="text-ink-muted text-sm leading-relaxed mb-6">
              {en
                ? 'No dated withdrawal records are available to show right now. That is not a claim that no question has ever been withdrawn; when records exist, they are listed here with date, reason, subject and count.'
                : '而家冇附日期退回紀錄可以展示。呢句唔係聲稱從來冇題目被收起；有紀錄時，會喺呢度列出日期、原因、科目同條數。'}
            </p>
          </>
        )}
        {withdrawals.length > 0 && (
          <>
            <h3 className="text-base font-medium text-ink mb-2">{en ? 'Dated withdrawal records' : '附日期退回紀錄'}</h3>
            <p className="text-ink-muted text-sm leading-relaxed mb-3">
              {en
                ? 'These dated records describe withdrawal reasons and affected subjects, not current inventory totals. The questions themselves are not listed.'
                : '呢啲附日期紀錄只說明退回原因同涉及科目，唔係目前題庫總數。唔會列出題目本身。'}
            </p>
            <ul className="mb-6 space-y-3">
              {withdrawals.map((w) => (
                <li key={`${w.date}-${w.reason}`} className="border-t border-line py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="text-sm font-medium text-ink">
                      <time dateTime={w.date} className="tabular-nums">{w.date}</time> · {reasonLabel(w.reason, en)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {w.subjects.map((x) => en ? x.en : x.zh).join(en ? ', ' : '、')}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}

      </section>

      <section aria-labelledby="quality-kpi" className="border-t border-line pt-8 mt-12">
        <h2 id="quality-kpi" className="text-xl font-medium text-ink mb-3">{en ? 'Quality measures and report handling' : '質素指標同報錯處理'}</h2>
        <ul className="space-y-2.5 text-sm text-ink-soft leading-relaxed list-disc pl-5">
          <li>{en ? 'Registered-teacher review coverage is currently 0%. Spot checks or automated checks are never counted as teacher review.' : '註冊教師逐題審定覆蓋率目前係 0%。人手抽查同自動檢查永遠唔會當教師審定。'}</li>
          <li>{en ? 'A confirmed error rate is not published yet because reports have not been classified against a complete denominator. We will not invent a rate.' : '已確認題目錯誤率未公布，因為報錯未按完整分母分類。我哋唔會作一個數字出嚟。'}</li>
          <li>{en ? 'Report target: possible wrong answers are checked within 2 working days, other reports within 7 days, with a reference number for status tracking. A confirmed wrong answer is withdrawn first.' : '報錯目標：懷疑答案錯誤 2 個工作天內核查，其他報告 7 日內處理，並有回條編號查狀態。確認答案錯會先收起。'}</li>
          <li>{en ? 'Practice start and completion are counted only as anonymous daily totals by subject for signed-in practice. No account, answer or question is stored in that count, and guest sessions are not counted.' : '練習開始同完成只按日、按科作匿名總數統計，而且只計登入練習。該統計唔存帳戶、答案或題目，訪客練習唔計入。'}</li>
          <li>{en ? 'Difficulty has not been calibrated with a candidate sample, so practice results must not be read as an HKEAA grade prediction.' : '難度未經考生樣本校準，練習結果唔可以當考評局成績預測。'}</li>
        </ul>
      </section>

      <PerfP75Section />

      {/* 數據處理（原 transparency 卡 2，刪「100% 免費」句） */}
      <section aria-labelledby="data-handling" className="border-t border-line pt-8 mt-12">
        <h2 id="data-handling" className="text-xl font-medium text-ink mb-3">
          {en ? 'How we handle your data' : '我哋點樣處理你嘅數據'}
        </h2>
        <ul className="space-y-2.5 text-sm text-ink-soft leading-relaxed list-disc pl-5">
          <li>{en ? 'Your practice records stay in your own browser (localStorage) by default — our server can’t read them.' : '你嘅練習記錄預設只存喺你部裝置嘅瀏覽器（localStorage），我哋伺服器讀唔到。'}</li>
          <li>{en ? 'Signing in with Google is free. Visitors get one set of 10 questions a day; signing in gives unlimited practice, and progress syncs across devices only after you sign in and agree. Mood records are never uploaded. It also and gives you the free trial printable paper. It never charges you automatically. Core features are free, with no ads. Printable practice papers are paid: one free trial paper per account, then HK$12 for a single paper or HK$79 for a pack of 10. Paid notes are not on public sale yet.' : '用 Google 登入免費。訪客每日 1 節 10 題，登入後無限練習；登入並同意後先跨裝置同步進度，情緒記錄唔上雲。佢亦同埋用免費試列印卷。登入唔會自動收費。基本功能免費，冇廣告。列印練習卷收費：每帳戶免費試 1 份，單份 HK$12、10 份套裝 HK$79。付費筆記未公開開賣。'}</li>
          <li>{en ? 'We never sell user data to anyone.' : '我哋永遠唔會將用戶數據賣俾任何人。'}</li>
        </ul>
        <p className="text-sm text-ink-muted mt-3">
          {en ? 'The full detail is in the ' : '完整講法喺'}
          <Link href="/privacy" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'privacy policy' : '私隱政策'}
          </Link>
          {en ? '.' : '。'}
        </p>
      </section>

      {/* 學生安全（原 /community-safety 全段；錨點落標題，熱線喺下面清晰顯示、唔摺埋） */}
      <section id="student-safety" tabIndex={-1} aria-labelledby="student-safety-title" className="scroll-mt-20 border-t border-line pt-10 mt-12 focus:outline-none">
        <h2 id="student-safety-title" className="text-2xl font-medium text-ink mb-3">
          {en ? 'Student safety' : '學生安全'}
        </h2>
        <p className="text-sm leading-relaxed text-ink-muted mb-8">
          {en
            ? 'Most study platforms answer this with “here is how we moderate our community”. Ours answers it differently. Checked against the actual code on 21 August 2026.'
            : '大部分溫習平台喺呢度嘅答案係「我哋點樣審核我哋個社群」。我哋嘅答案唔同。2026 年 8 月 21 日對住實際代碼核實。'}
        </p>
 <SafetySection title={en ? 'There is nothing here to be unsafe in' : '呢度冇一個可以出事嘅地方'}>
 <p className="rounded-xl border border-accent/25 bg-accent/[0.06] p-4">
          {en
            ? 'DSE Level Up has no user-to-user interaction at all. You cannot message anyone here. Nobody can message you. There are no posts, no comments, no replies, no likes, no follows, no matching, no voice rooms. Not restricted, not moderated, not “coming soon” — simply not built.'
            : 'DSE Level Up 完全冇用戶對用戶互動。你喺呢度搵唔到任何人，任何人亦搵唔到你。冇留言、冇回覆、冇心心、冇跟隨、冇配對、冇語音房。唔係限制咗、唔係審核緊、亦唔係「即將推出」—— 係根本冇起。'}
        </p>
 <p>
          {en
            ? 'We used to run an anonymous encouragement wall. Every post was read by a real person before it went public, and nothing was ever auto-published. We removed it anyway, on 21 August 2026.'
            : '我哋以前有一個匿名打氣互助牆。每一則留言公開之前都由真人睇過，冇任何嘢係自動出街。我哋喺 2026 年 8 月 21 日照樣將佢移除。'}
        </p>
 </SafetySection>

 <SafetySection title={en ? 'Why we removed it' : '點解要移除'}>
 <p>
          {en
            ? 'Running a space for teenagers safely needs a moderation queue, people on duty, a reporting flow, a blocking mechanism and a crisis procedure. We are two people doing this in our spare time.'
            : '要安全咁營運一個畀青少年嘅空間，需要一個審核 queue、有人當值、一套舉報流程、一套封鎖機制、一套危機處理程序。而我哋係兩個人，喺工餘時間做。'}
        </p>
 <p>
          {en
            ? 'A space we cannot supervise is not a safe space, however carefully it is worded. The real choice was never “safe or unsafe” — it was “a small promise we can keep, or a large one we cannot”.'
            : '一個我哋監督唔到嘅空間，無論寫得幾小心，都唔係安全空間。真正嘅取捨從來唔係「安全定唔安全」，而係「一個守得住嘅小承諾，定一個守唔住嘅大承諾」。'}
        </p>
 <p>
          {en
            ? 'We should also be honest that this costs something. That wall was answering a real need — 3 a.m., nothing going in, feeling like the only person still awake. Deleting it does not make that feeling go away.'
            : '亦要誠實講，呢個決定有代價。嗰個牆真係服務緊一個真實需要 —— 凌晨三點、乜都入唔到腦、覺得全世界得返自己一個未瞓。刪走佢唔會令嗰種感覺消失。'}
        </p>
 </SafetySection>

 <SafetySection title={en ? 'What replaced it' : '用咩接住'}>
 <p>
          {en ? 'A ' : '一個'}
          <Link href="/capsule" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'time capsule' : '時間囊'}
          </Link>
          {en
            ? '. Write down how things are right now, choose a date, and seal it. You read it back when that day arrives.'
            : '。寫低而家係點，揀一個日期封存，到期先開得返。'}
        </p>
 <p>
          {en
            ? 'What the wall was actually giving people was not “someone replies to you” — with human review, replies were slow anyway. It was “someone understands you”. A capsule keeps that and changes who: three months from now, you get to read what you were carrying three months ago. That is the one version of this that cannot hurt a young person.'
            : '嗰個牆真正畀到人嘅唔係「有人回覆你」—— 人手審核之下，回覆本來就慢。佢畀到嘅係「有人明白你」。時間囊保留呢件事，只係換咗個人：三個月後嘅你，會睇返三個月前嘅你揹緊啲乜。而呢個版本，係唯一一個一定唔會傷害到未成年人嘅版本。'}
        </p>
 <p>
          {en
            ? 'It stays on your device. Not uploaded, not synced, and nobody else — including us — can read it.'
            : '佢留喺你部機。唔會上傳、唔會同步，冇其他人睇得到 —— 包括我哋。'}
        </p>
 </SafetySection>

 <SafetySection title={en ? 'Things this site will not have' : '本站唔會有嘅嘢'}>
 <ul className="space-y-2">
 <NoRow>{en ? 'Private messages, DMs or chat of any kind' : '私訊、DM，或者任何形式嘅聊天'}</NoRow>
 <NoRow>{en ? 'Posts, comments, replies or any wall' : '留言、回覆，或者任何形式嘅牆'}</NoRow>
 <NoRow>
            {en
              ? 'Likes or reactions — even anonymous, a like is still one user signalling to another'
              : '心心或者反應 —— 即使匿名，一個心心仍然係一個用戶向另一個用戶發出嘅訊號'}
          </NoRow>
 <NoRow>{en ? 'Following, buddy matching or voice rooms' : '跟隨、戰友配對，或者語音房'}</NoRow>
 <NoRow>
            {en
              ? 'Live “students online” counts — real or invented'
              : '「幾多人在線」嘅數字 —— 真實嘅同虛構嘅都唔會有'}
          </NoRow>
 </ul>
 <p className="text-ink-muted">
          {en
            ? 'This is not a policy we intend to remember. It is enforced by an automated check that fails the build if any of the above starts to appear — including under a different name.'
            : '呢個唔係一條靠記性守嘅政策。佢由一個自動檢查釘住：以上任何一樣一出現，即使改咗第二個名，測試都會紅。'}
        </p>
 </SafetySection>

 <SafetySection title={en ? 'Links that leave this site' : '離開本站嘅連結'}>
 <p>
          {en
            ? 'A few pages link out — our official Instagram and Threads accounts, YouTube, GitHub. We do not link to any student-run chat group. Before you go, we show you exactly where you are heading. Once you are there, everything above stops applying: that platform has accounts, direct messages and its own rules, and we can neither see nor moderate what happens.'
            : '有幾個頁會連出去 —— 我哋嘅官方 Instagram 同 Threads 帳戶、YouTube、GitHub。我哋唔會連結任何學生自發嘅聊天群組。你去之前，我哋會話你知你去緊邊。你一到咗嗰邊，以上全部唔再適用：對方平台有帳戶、有私訊、有自己嘅規則，我哋既睇唔到亦管唔到入面發生咩事。'}
        </p>
 <p>
          {en
            ? 'On any outside platform: never share your phone number, address, school or photos. If somebody asks to move to private chat, asks for photos, or makes you uncomfortable — leave, and tell an adult you trust.'
            : '喺任何站外平台：唔好分享電話、地址、就讀學校或者相片。如果有人要求私下傾、要相，或者令你唔舒服 —— 離開，並且話畀你信得過嘅大人知。'}
        </p>
 </SafetySection>

 <SafetySection title={en ? 'If things are heavy right now' : '如果你而家好辛苦'}>
 <p>
          {en
            ? 'We are not counsellors and this site is not a crisis service. It never was, and now it does not even look like one. The numbers below are real, free, and answered by trained people.'
            : '我哋唔係輔導員，本站亦唔係危機支援服務。佢從來都唔係，而家連個樣都唔會似。下面啲號碼係真實、免費，而且有受過訓練嘅人接聽。'}
        </p>
 <div className="pt-1">
 <HotlineCard emphasis />
 </div>
 </SafetySection>

 <SafetySection title={en ? 'Parents, teachers and schools' : '家長、老師同學校'}>
 <p>
          {en
            ? 'There is no user-generated content on this site, so there is nothing about your student here for anyone to see. If you want to understand what is stored, see our '
            : '本站冇任何用戶產生嘅內容，所以呢度冇任何關於你學生嘅嘢畀人睇到。想了解我哋存咗咩，請睇'}
          <Link href="/privacy" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'privacy policy' : '私隱政策'}
          </Link>
          {en ? '. Parents and guardians: see the ' : '。家長請睇'}
          <Link href="/guardians" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'parents and guardians guide' : '家長指南'}
          </Link>
          {en ? '. Anything else: ' : '。其他事：'}
          <a href={`mailto:${CONTACT}`} className="font-medium text-accent-strong underline underline-offset-2">
            {CONTACT}
          </a>
          {en ? '.' : '。'}
        </p>
 </SafetySection>

      </section>

      {/* 已知限制（去重後：書寫題自評、表現估算詳述只留 /about，呢度一句交叉引用） */}
      <section aria-labelledby="known-limits" className="border-t border-line pt-8 mt-12">
        <h2 id="known-limits" className="text-xl font-medium text-ink mb-3">
          {en ? 'Known limits (we won’t overstate)' : '已知限制（唔會誇大）'}
        </h2>
        <ul className="space-y-2.5 text-sm text-ink-soft leading-relaxed list-disc pl-5">
          <li>{en ? 'These are rewritten practice questions, not official papers. For real past papers, go to the HKEAA website.' : '呢啲係改寫練習題，唔係官方試題。要官方歷屆試題，請去 HKEAA 網站。'}</li>
          <li>
            {en ? 'The practice performance estimate is worked out from your answers on this site only and is not a prediction of your HKEAA grade — how it is worked out, and its limits, are set out under ' : '練習表現估算只根據你喺本站嘅作答計算，唔係考評局成績預測 —— 點計、同有咩限制，寫喺'}
            <Link href="/about#practice-figures" className="font-medium text-accent-strong underline underline-offset-2">
              {en ? 'How the practice figures are worked out' : '練習表現係點計出嚟'}
            </Link>
            {en ? '.' : '。'}
          </li>
          <li>
            {en ? 'Written questions are never machine-marked; you mark yourself against a reference answer, and self-assessment does not count towards any figure here. See ' : '書寫題永遠唔會由機器批改；你對住參考答案自己評，自評唔會計入呢度任何數字。見'}
            <Link href="/about#method" className="font-medium text-accent-strong underline underline-offset-2">
              {en ? 'About and method' : '關於＋方法'}
            </Link>
            {en ? '.' : '。'}
          </li>
          <li>{en ? 'AI-assisted writing can occasionally slip; if something looks off, please report it.' : 'AI 協作或會偶有手民之誤；見到有問題，麻煩話我哋知。'}</li>
        </ul>
      </section>

      {/* 報錯一句（原 /trust 報錯段） */}
      <section aria-labelledby="report" className="border-t border-line pt-8 mt-12">
        <h2 id="report" className="mb-2 text-xl font-medium text-ink">{en ? 'Found something wrong?' : '發現咗有嘢唔啱？'}</h2>
        <p className="text-sm leading-relaxed text-ink-soft">
          {en
            ? 'Every question has a report link under its explanation. For anything else — including a statement on this page that does not match what the site does — email '
            : '每條題目嘅解析下面都有報錯連結。其他任何事 —— 包括呢版有邊句同個站實際做法唔同 —— 電郵 '}
          <a href={`mailto:${CONTACT}`} className="font-medium text-accent-strong underline underline-offset-2">
            {CONTACT}
          </a>
          {en ? '. We are two people. Contact target: a reply within 7 days; urgent safety matters should use the hotlines above, not email.' : '。我哋得兩個人。聯絡目標：7 日內回覆；緊急安全事項請用上面熱線，唔好等電郵。'}
        </p>
      </section>
    </div>
  )
}
