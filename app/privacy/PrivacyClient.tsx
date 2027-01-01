'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import { CLOUD_PROGRESS_KEYS, CLOUD_SETTINGS_KEYS } from '@/components/StoredDataInspector'
import { HASHED_USER_TABLES, USER_SCOPED_TABLES } from '@/lib/privacy/userData'

// 見 page.tsx 檔頭：呢版每一句都對過實物。數量由 import 嚟嘅常數即時算，
// 唔硬編 —— 硬編一個「12」落去，同步代碼改嗰日呢版就會靜靜哋講錯。
const CLOUD_COUNT = CLOUD_PROGRESS_KEYS.length + CLOUD_SETTINGS_KEYS.length

const CONTACT = 'dselevelup@gmail.com'

// 章節殼。必須留喺 module scope —— 定義喺 render function 入面嘅話，每次
// `locale` 一變，React 就會當佢係一個【全新嘅組件類型】，成版嘢連 <details>
// 開合狀態一齊被拆走重建。同 components/BlindTestQuestion.tsx 嗰個係同一類錯。
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-lg font-medium text-ink">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-ink-soft">{children}</div>
    </section>
  )
}

export default function PrivacyClient({ storesEmail = false }: { storesEmail?: boolean }) {
  const { locale } = useLocale()
  const en = locale === 'en'

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-medium text-ink">{en ? 'Privacy policy' : '私隱政策'}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {en
            ? 'Written against Hong Kong’s Personal Data (Privacy) Ordinance. Every statement below was last checked against the actual code on 30 December 2026 — not against a specification.'
            : '對照香港《個人資料（私隱）條例》寫。以下每一句最近一次喺 2026 年 12 月 30 日對住實際代碼核實過 —— 唔係對住一份文件。'}
        </p>
      </header>
      <section id="student-summary" aria-labelledby="student-summary-title" className="mb-10 rounded-2xl border border-line bg-surface-raised p-5">
        <h2 id="student-summary-title" className="text-lg font-medium text-ink">{en ? 'The short version for students' : '學生摘要（一分鐘睇完）'}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{en ? 'Core features are free with no ads. The paid items are printable practice papers and paid notes, which are not on public sale yet. This summary does not replace the full policy below.' : '基本功能免費，冇廣告；收費項目係列印練習卷，同未公開開賣嘅付費筆記。呢段摘要唔代替下面完整版。'}</p>
        <dl className="mt-4 space-y-3 text-sm leading-relaxed">
          <div><dt className="font-medium text-ink">{en ? 'Without signing in' : '唔登入'}</dt><dd className="text-ink-soft">{en ? 'You can do one free set of 10 questions every day and read all notes. Scores, mistakes, saved questions and drafts stay in your browser; we cannot see them. Clearing browser data deletes them.' : '每日可以免費做 1 節 10 題，筆記照睇。分數、錯題、收藏同草稿只存喺你瀏覽器，我哋睇唔到。清除瀏覽器資料就會刪走。'}</dd></div>
          <div><dt className="font-medium text-ink">{en ? 'If you sign in' : '登入之後'}</dt><dd className="text-ink-soft">{en ? 'Signing in is free and never charges you automatically. Sync starts only after you agree to the current policy, and covers only the items listed below, including writing-draft and logic-log text stored on the server for your account. Time capsules and your latest result are never uploaded.' : '登入免費，唔會自動收費。你同意現行政策之後先開始同步，只同步下面清單寫明嘅嘢，包括寫作草稿同邏輯日誌文字，會存喺伺服器只畀你帳戶用。時間囊同最近一次結果永遠唔上傳。'}</dd></div>
          <div><dt className="font-medium text-ink">{en ? 'Who else handles data' : '資料去咗邊'}</dt><dd className="text-ink-soft">{en ? 'Data is processed outside Hong Kong: Supabase in Tokyo stores synced progress, Vercel hosts the site, Sentry reports errors, Google handles sign-in, and Stripe handles card payment. We do not sell data and run no ads or tracking pixels.' : '資料會喺香港以外處理：Supabase 喺東京存同步進度，Vercel 寄存網站，Sentry 報告錯誤，Google 處理登入，Stripe 處理付款。我哋唔賣數據，冇廣告，冇追蹤像素。'}</dd></div>
          <div><dt className="font-medium text-ink">{en ? 'Reporting a question' : '報告題目問題'}</dt><dd className="text-ink-soft">{en ? 'No sign-in needed. The report stores only the question ID, category, interface language and time, plus a reference number for checking status. It does not store your account, email or IP.' : '唔使登入。報告只存題號、類別、介面語言、時間，同一個查狀態用嘅回條編號。唔存帳戶、電郵或 IP。'}</dd></div>
          <div><dt className="font-medium text-ink">{en ? 'Delete' : '點刪除'}</dt><dd className="text-ink-soft">{en ? 'Sign in, go to /account, and use the delete option there. Payment records may be kept only as long as accounting, refunds or disputes require. Help: dselevelup@gmail.com.' : '登入，去 /account，用嗰度嘅刪除功能。付款紀錄只保留會計、退款或爭議所需時間。求助：dselevelup@gmail.com。'}</dd></div>
          <div><dt className="font-medium text-ink">{en ? 'Under 18' : '未夠 18 歲'}</dt><dd className="text-ink-soft">{en ? 'We collect only what this page lists, build no profile of you, and share nothing for marketing.' : '我哋只收集呢版列明嘅嘢，唔建立個人檔案，唔為營銷分享任何嘢。'}</dd></div>
        </dl>
      </section>

      <Section title={en ? 'Who we are' : '我哋係邊個'}>
        <p>
          {en
            ? 'DSE Level Up is a study platform run by DSE students and alumni. Core features are free with no ads; the paid items are printable practice papers and paid notes, which are not on public sale yet. It is not a school and is not affiliated with the HKEAA. For anything in this policy — including asking us to delete your data — email '
            : 'DSE Level Up 係一個由 DSE 學生同舊生營運嘅溫習平台。基本功能免費，冇廣告；收費項目係列印練習卷，同未公開開賣嘅付費筆記。唔係學校，亦同考評局冇任何從屬關係。就本政策嘅任何事（包括要求我哋刪除你嘅資料），請電郵 '}
          <a href={`mailto:${CONTACT}`} className="font-medium text-accent-strong underline underline-offset-2">
            {CONTACT}
          </a>
          {en ? '.' : '。'}
        </p>
      </Section>

      <Section title={en ? 'You do not have to sign in' : '你唔使登入'}>
        <p>
          {en
            ? 'You can do one free set of 10 practice questions every day without signing in (resets 4am Hong Kong time; only the date is stored on this device), and read all the notes and wellbeing tools. To do more today, sign in with Google. If you never sign in, your data never leaves your browser — there is no account for us to look at.'
            : '唔登入可以免費做 1 節 10 題練習，同埋睇晒所有筆記同情緒工具。做完呢 1 節之後，要用 Google 登入先可以繼續做其他科目／下一節。如果你由頭到尾都唔登入，你嘅資料完全唔會離開你部瀏覽器 —— 我哋根本冇一個帳戶可以睇。'}
        </p>
        <p>
          {en
            ? 'Signing in with Google lets your progress follow you to another device and lets you keep practising after the free allowance. Signing in itself is free. Core features are free with no ads; the paid items are printable practice papers and paid notes, which are not on public sale yet, after one free trial paper per account.'
            : 'Google 登入令你嘅進度可以跟你去另一部機，亦可以喺免費額度之後繼續練習。登入本身免費。基本功能免費，冇廣告；收費項目係列印練習卷，同未公開開賣嘅付費筆記，每帳戶免費試 1 份之後先收費。'}
        </p>
      </Section>

      <Section title={en ? 'What is stored on your own device' : '存喺你自己部機嘅嘢'}>
        <p>
          {en
            ? 'By default everything lives in your browser’s local storage: your scores, the questions and topics you get wrong, the causes you pick during error diagnosis, your bookmarks, your accessibility settings, your writing drafts, and anything you sealed in a time capsule.'
            : '預設情況下所有嘢都存喺你瀏覽器嘅本機儲存：你嘅分數、你答錯嘅題同易錯嘅課題、你喺錯因自診揀嘅原因、你嘅收藏、你嘅無障礙設定、你嘅寫作草稿，同埋你封存喺時間囊入面嘅字。'}
        </p>
        <p>
          {en ? 'You can see the exact list, on your own device, at ' : '你可以喺你自己部機睇到完整清單：'}
          <Link href="/account" className="font-medium text-accent-strong underline underline-offset-2">
            /account
          </Link>
          {en
            ? '. Clearing your browser data removes all of it. We cannot see any of it unless it is in the synced list below.'
            : '。清除瀏覽器資料就會全部消失。除非佢喺下面嗰張同步清單，否則我哋一律睇唔到。'}
        </p>
      </Section>

      <Section title={en ? `What is synced when you sign in (${CLOUD_COUNT} items)` : `登入之後會同步嘅嘢（${CLOUD_COUNT} 項）`}>
        <p>
          {en
            ? `Signing in uploads exactly these ${CLOUD_COUNT} synced items, grouped below into categories, and nothing else. The app-open dates listed separately are not part of that count:`
            : `登入之後上傳嘅【只有】以下 ${CLOUD_COUNT} 項同步項目，下面分類列出，冇其他。另外列出嘅開 app 日期唔計入呢個數：`}
        </p>
        <ul className="ml-4 list-disc space-y-1">
          <li>
            {en ? 'Practice progress (3 items): ' : '練習進度（3 項）：'}
            <span className="text-ink-muted">
              {en
                ? 'your scores and time per set, your accuracy per topic, and how many sets you have done.'
                : '每份卷嘅分數同用時、逐個課題嘅答對率、做過幾多份卷。'}
            </span>
          </li>
          <li>
            {en ? 'An unfinished set (1 item), so you can resume it elsewhere: ' : '未做完嗰份卷（1 項），等你可以喺另一部機接住做：'}
            <span className="text-ink-muted">
              {en
                ? 'which questions were drawn, how far you got, and — being honest with you — which option you picked on each one. We need the option itself, not just right-or-wrong, or the score would come out wrong when you resume. It is deleted the moment you finish or abandon the set.'
                : '嗰份卷抽咗邊啲題、你做到第幾題，以及 —— 老實同你講 —— 每題你揀咗邊個選項。我哋要嘅係「揀咗邊個」，唔淨止「啱定錯」，因為淨係留啱錯，你續做嗰陣個分數會計錯。你一交卷或者放棄咗，佢即刻刪走。'}
            </span>
          </li>
          <li>
            {en ? 'Your wrong answers (1 item): ' : '你嘅錯題紀錄（1 項）：'}
            <span className="text-ink-muted">
              {en
                ? 'for each question you got wrong, the option you chose and the correct one; on the paper answer sheet and long questions, also which of the three causes you picked — so your due reviews and error radar follow you to another device instead of starting from zero.'
                : '每條答錯嘅題，你揀嗰個選項同正解；喺紙筆答題紙同長題，亦包括你喺三個原因入面揀咗邊個 —— 咁你部機換咗，到期重溫同錯題雷達圖唔使由零開始。'}
            </span>
          </li>
          <li>
            {en ? 'Your saved questions (1 item): ' : '你嘅收藏（1 項）：'}
            <span className="text-ink-muted">
              {en
                ? 'only the reference (subject, question id, topic label and folder) plus a marker for ones you deleted, so deletions reach your other devices. The question text itself is never copied into your account. Without signing in, saved questions stay on this device only.'
                : '只存指標（科目、題目編號、課題標籤同資料夾），加埋已刪除收藏嘅記號，等刪除傳得到去其他裝置。題目全文唔會抄入你帳戶。未登入嘅話，收藏只留喺呢部裝置。'}
            </span>
          </li>
          <li>
            {en ? 'Your elective choices (1 item): ' : '你揀咗嘅選修單元（1 項）：'}
            <span className="text-ink-muted">
              {en
                ? 'which elective units (or strand) you picked for each subject, so you do not have to choose again on another device.'
                : '每科你揀咗邊啲選修單元（或者範疇），等你換部機唔使再揀過。'}
            </span>
          </li>
          <li>
            {en ? 'Exam-day choices and saved notes (4 items): ' : '考試日選擇同筆記收藏（4 項）：'}
            <span className="text-ink-muted">
              {en
                ? 'the subjects you picked, your checklists and memo text, your exam time, travel mode, start and destination place names and travel minutes, whether the home-page countdown is on, and which notes you saved (with a marker for ones you deleted). Push subscriptions stay per device and are not part of this.'
                : '你揀嘅科目、清單同備忘文字、考試時間、交通模式、出發同目的地名、車程分鐘、首頁倒數開關，同你收藏嘅筆記（加已刪除收藏嘅記號）。推送訂閱每部機獨立，唔喺呢度。'}
            </span>
          </li>
          <li>
            {en ? 'Interface preferences and review records: ' : '介面偏好同複習紀錄：'}
            <span className="text-ink-muted">
              {en
                ? 'theme, language, timer choices, answer sound, quiet mode, rest days, notes text size, reduced motion, focus light, stronger contrast, always-expanded explanations, reading-tone preferences, and which review questions you finished on which date.'
                : '主題、語言、計時選擇、答題音效、安靜模式、休息日、筆記字級、減少動態、專注燈光、加強對比、解析攤開、閱讀語氣偏好，同你邊日完成咗邊啲複習題。'}
            </span>
          </li>
          <li>
            {en ? 'Your writing draft and logic-log notes (2 items): ' : '你嘅寫作草稿同邏輯日誌備註（2 項）：'}
            <span className="text-ink-muted">
              {en
                ? 'the actual text you wrote, stored on the server so it follows your account to another device. Only you can read it through your account; it is never shown to other students, schools, teachers or parents, and never used to compare or rank you. Clearing the draft, or deleting a day note, syncs the deletion to your other devices. Deleting your account data at /account deletes the server copy.'
                : '你寫嘅實際文字，會存喺伺服器，等佢跟帳戶去另一部機。只有你自己經帳戶睇到；唔會畀其他學生、學校、老師或者家長睇，亦唔會攞嚟比較或者排名。清空草稿、或者刪走某日備註，刪除會同步到你其他裝置。喺 /account 刪除帳戶資料，會刪走伺服器嗰份。'}
            </span>
          </li>
          <li>
            {en ? 'The dates you opened the app (separate record, not counted in the synced items above): ' : '你開過 app 嘅日期（另一項紀錄，唔計入上面同步項目數）：'}
            <span className="text-ink-muted">
              {en
                ? 'one row per day: the date, and the time you first opened the app that day — nothing else. Not how many times you opened it after that, not which pages, not your IP or device. We added this to answer one question we could not otherwise answer: how many people open the app and never actually practise. Knowing that is how we find out the first screen is in the way.'
                : '一日一行：日期，同埋你嗰日第一次開 app 嘅時間，冇其他。唔記你嗰日第一次之後開過幾多次，唔記你揭過邊啲頁，唔記你嘅 IP 或者裝置。加呢樣係為咗答一條我哋本來答唔到嘅問題：有幾多人開咗 app，但一題都冇做過。知道咗，先揾得出係咪第一版畫面攔住咗人。'}
            </span>
          </li>
          <li>
            {en ? 'Accessibility and display settings (7 items): ' : '無障礙同顯示設定（7 項）：'}
            <span className="text-ink-muted">
              {en
                ? 'easy-read font, reading ruler, hidden timer, font size, line height, letter spacing, and your sensory preferences. Only if you turn “sync these settings” on in the accessibility panel; accounts created before 26 September 2026 that were already syncing stay on. Turning it off deletes our copy.'
                : '易讀字體、閱讀尺、隱藏計時器、字級、行距、字距，同你嘅感官偏好。要你喺無障礙設定打開「同步呢啲設定」先會上傳；2026 年 9 月 26 日之前已經同步緊嘅帳戶維持開住。閂咗會刪走我哋手上嗰份。'}
            </span>
          </li>
        </ul>
        <p className="rounded-xl border border-gold/25 bg-gold/[0.06] p-3">
          {en
            ? 'If you are not signed in, we keep no record that is about you — no tracking cookie, no account, no row in our database that is about you. The one cookie we do set is your interface language (zh or en), only after you switch language yourself, so page titles come back in the language you picked; it holds nothing else, is never sent anywhere except back to this site, and “delete my data” on this device clears it. (A question report is an anonymous ticket: it is kept without sign-in, with no account, email or IP, so we cannot tell who sent it. The two questions after practice and anonymous feedback are kept only after you sign in with Google; if you are not signed in, sending those writes nothing. See “Reporting a problem with a question”, “Two questions after practice” and “Anonymous feedback” below. Signing in itself is free; core features are free with no ads, and the paid items are printable practice papers and paid notes, which are not on public sale yet.) (When you are signed in, we count how many practice sets start and finish each day, as totals only; see “Counting practice sets” below.) (Vercel Web Analytics counts page views in total, without cookies; see “Where it goes” below.) Deliberately NOT synced, even when you are signed in: your time capsules, encouragement notes you wrote for yourself, your most recent result, push subscriptions, guest allowance and consent records. Those stay on your device. Writing drafts and logic-log notes are the stated exception above: they sync only after you agree to the current policy, so you can continue on another device. The only exception is a few sentences you choose to send on the anonymous feedback page after you sign in: we keep those with the options you picked, without your account, email or IP, so we cannot tell who sent them. If you are not signed in, that page writes nothing.'
            : '未登入嘅話，我哋唔會留低任何關於你嘅紀錄 —— 冇 cookie 追蹤、冇帳戶，資料庫冇任何一行係關於你嘅。我哋唯一會寫嘅 cookie 係你嘅介面語言（zh 或 en），要你自己切換過語言先會寫，令頁面標題跟返你揀嘅語言；入面冇其他嘢，唔會送去本站以外任何地方，喺呢部機「刪除我的資料」會一齊清走。（題目問題報告係匿名工單，唔使登入都會保存，唔記帳戶、電郵或 IP，認唔出係邊個。做完練習嗰兩條問題同匿名意見，要先用 Google 登入先會保存；未登入送出嗰啲唔會寫入資料庫。見下面「報告題目問題」、「做完練習嘅兩條問題」同「匿名意見」。登入本身免費；基本功能免費，冇廣告，收費項目係列印練習卷，同未公開開賣嘅付費筆記。）（你登入咗之後，我哋會數每日有幾多節練習開始同做完，只存總數，見下面「數練習次數」。）（Vercel Web Analytics 會計網站整體瀏覽量，唔用 cookie，見下面「啲資料去咗邊」。）就算你登入咗，以下都【刻意唔會】上傳：你嘅時間囊、你寫畀自己嘅打氣說話、最近一次練習結果、推送訂閱、訪客額度同同意紀錄。呢啲留喺你部機。寫作草稿同邏輯日誌備註係上面寫明嘅例外：你同意現行政策之後先同步，等你可以換機接住寫。唯一例外：你登入之後喺匿名意見頁自己撳送出嗰幾句，會同你揀嘅選項一齊收低，但唔記帳戶、電郵或 IP，認唔出係邊個。未登入送出唔會寫入。'}
        </p>
      </Section>

      <Section title={en ? 'What Google tells us' : 'Google 會話畀我哋知咩'}>
        <p>
          {en
            ? 'When you sign in with Google, we receive a stable account identifier for you. That identifier is what we store next to your progress so we can hand it back to you on your next device.'
            : '你用 Google 登入嗰陣，我哋會收到一個屬於你嘅穩定帳戶識別碼。我哋就係用呢個識別碼去對應你嘅進度，等你換機嗰陣攞得返。'}
        </p>
        <p>
          {storesEmail
            ? en
              ? 'If you sign up with an email address and password, we store that email address and a one-way hash of your password. We never store the password itself, and we cannot read it. If you only ever sign in with Google, no email address of yours is stored.'
              : '如果你用電郵同密碼註冊，我哋會存低嗰個電郵地址，同埋你密碼嘅單向雜湊值。密碼本身我哋唔會存，亦讀唔到。如果你由頭到尾都只係用 Google 登入，就冇存過你任何電郵地址。'
            : en
              ? 'We do not store your email address in our database. We checked: there is no path in the code that writes a student’s email address to any table.'
              : '我哋唔會將你嘅電郵地址存入資料庫。呢點我哋查過：代碼入面冇任何路徑會將學生嘅電郵地址寫入任何一張表。'}
        </p>
        <p>
          {en
            ? 'Your use of Google’s own sign-in is governed by Google’s privacy policy, not ours.'
            : '你使用 Google 本身嘅登入服務，係受 Google 自己嘅私隱政策規管，唔係受我哋規管。'}
        </p>
      </Section>

      <Section title={en ? 'Where it goes' : '啲資料去咗邊'}>
        <ul className="ml-4 list-disc space-y-1">
          <li>
            {en
              ? 'Supabase (PostgreSQL), hosted in Tokyo (ap-northeast-1) — this is where synced progress and settings sit, along with question reports, the answers to the two questions after practice, the daily totals of practice sets started and finished, and anything you choose to send on the anonymous feedback page after you sign in.'
              : 'Supabase（PostgreSQL），伺服器喺東京（ap-northeast-1）—— 同步嘅進度同設定、題目問題報告、做完練習嗰兩條問題嘅答案、每日練習開始同做完嘅總數，同你登入之後喺匿名意見頁選擇送出嘅內容，就放喺度。'}
          </li>
          <li>
            {en ? 'Vercel — this is where the website itself is hosted and served from.' : 'Vercel —— 個網站本身就係喺度寄存同發送。'}
          </li>
          <li>
            {en ? 'Cross-border processing: synced data sits in Tokyo, Japan. Hosting, error monitoring, Google sign-in and Stripe payment may process data on infrastructure outside Hong Kong. We use these providers only for the purposes listed on this page, do not sell data, and do not share it for marketing. Their own privacy policies govern their handling.' : '跨境處理：同步資料放喺日本東京。寄存、錯誤監察、Google 登入同 Stripe 付款，可能喺香港以外嘅基礎設施處理資料。我哋只會為本頁列明目的使用呢啲供應商，唔賣數據，唔為營銷分享。佢哋嘅處理受佢哋自己私隱政策規管。'}
          </li>
        </ul>
        <p>
          {en
            ? 'We use two measurement tools from Vercel, the company that hosts the site. Vercel Web Analytics counts traffic in total — how many visits, which pages, which country, and phone or computer — plus aggregate counts of a fixed list of actions: practice-entry, share-button and printable-paper entry clicks, a practice set starting, each question being answered (only which question number in the set), a set finishing, leaving a set early through an on-screen exit, and a sign-in prompt being shown or set aside through an explicit secondary action such as closing it or choosing notes or the result instead. Each count carries only categories: the entry or prompt position, the subject, the practice format, whether you are signed in or visiting as a guest, and a source category worked out at that moment from the referring site (Google, Threads, Instagram, none, or other). We do not store the referring address itself, and opening a link inside an app often provides no referrer, so those visits count as none. These counts carry no name, email, account, answer content or payment information, and share links from this site carry no tracking parameters. Vercel Speed Insights measures how fast pages load for real visitors (Core Web Vitals). Both use no cookies for advertising, do not record your name, email or account, and we cannot see any one person in them. Separately, we use Sentry for error monitoring so we can see when the site breaks and fix it. Sentry is not an analytics product here: we do not turn on Session Replay (screen recording), we do not ask it to send your name or email by default, and we do not use it for advertising. Apart from Vercel Web Analytics, Vercel Speed Insights and Sentry error monitoring there is no other analytics service, no advertising network and no tracking pixel — we scanned for the usual ones (Google Analytics, Tag Manager, PostHog, Mixpanel, Hotjar, Meta Pixel, Plausible, Umami) and there are none. We do not sell data, and we have never shared it with anyone for marketing.'
            : '我哋用兩個嚟自 Vercel（寄存網站嗰間公司）嘅量度工具。Vercel Web Analytics 只計網站整體流量 —— 幾多人次瀏覽、睇咗邊啲頁、喺邊個地區、用手機定電腦 —— 同一張固定清單入面嘅行動總數：練習入口、分享掣同列印卷入口點擊、一節練習開始、每題答完（只記係嗰節第幾題）、一節做完、經畫面上面嘅離開掣提早離開，同登入提示出現或者經明確次要行動擱置（例如關閉提示，或者揀睇筆記／睇結果）。每個總數只帶類別：入口或提示位置、科目、練習形式、你係已登入定訪客，同即時由來源網站分出嘅來源類別（Google、Threads、Instagram、無、其他）。我哋唔儲存來源網址本身；在 App 入面開連結好多時冇來源資料，嗰啲會歸入「無」。呢啲總數唔帶名、電郵、帳戶、答案內容或付款資料，本站分享連結亦唔帶追蹤參數。Vercel Speed Insights 量度真實訪客嘅頁面載入速度（Core Web Vitals）。兩者都唔用嚟做廣告嘅 cookie，唔會記低你嘅名、電郵或帳戶，我哋亦睇唔到任何一個人。另外，我哋用 Sentry 做錯誤監察，等網站壞咗可以睇到同修。呢度唔當分析工具用：唔開 Session Replay（畫面錄影）、預設唔送你嘅名或電郵、亦唔用嚟做廣告。除咗 Vercel Web Analytics、Vercel Speed Insights 同 Sentry 錯誤監察之外，冇其他分析服務、冇廣告網絡、冇追蹤像素 —— 我哋掃過常見嗰批（Google Analytics、Tag Manager、PostHog、Mixpanel、Hotjar、Meta Pixel、Plausible、Umami），一個都冇。我哋唔賣數據，亦從來冇為咗營銷而分享畀任何人。'}
        </p>
      </Section>

      {/* 2026-10-04（審計 #7，創辦人回覆「a」）：報錯可直接送出，只存題號、類別、語言及時間。 */}
      <Section title={en ? 'Reporting a problem with a question' : '報告題目問題'}>
        <p>
          {en
            ? 'Under every question there is “Something wrong with this question?”. Press Send and we receive three things: the question ID, the kind of problem you picked, and whether you use the site in Chinese or English, plus the time it arrived and a reference number for checking status. No sign-in is needed. We do not record your account, IP address or device, so a report cannot be traced back to you. Reports are used only to find and fix faulty questions. To stop abuse, sending is rate-limited per connection in memory only; that limit is never written down.'
            : '每條題目下面都有「呢條題有問題？話我哋知」。撳「送出」，我哋只會收到三樣嘢：題號、你揀嘅問題類別、你用緊中文定英文介面，加上收到嘅時間同一個查狀態用嘅回條編號。唔使登入。唔會記低你嘅帳戶、IP 位址或者裝置，所以份報告認唔出係邊個送嘅。報告只會用嚟搵出同修正有問題嘅題目。為防濫用，送出有次數限制，只喺伺服器記憶體計，唔會寫低。'}
        </p>
        <p>
          {en
            ? 'If you want to tell us more, you can email us. What you write goes only through your own email app; this site does not store it.'
            : '想講多啲，可以用電郵寄畀我哋。你寫嘅字只會經你自己嘅電郵寄出，本站唔會儲存。'}
        </p>
      </Section>

      {/* 2026-10-04（審計 #8，創辦人回覆 5a）：完卷兩條問題，只存科目、問題、答案、語言及時間。 */}
      <Section title={en ? 'Two questions after practice' : '做完練習嘅兩條問題'}>
        <p>
          {en
            ? 'After a practice set, the result page asks two questions you can skip: whether any of the questions looked wrong, and whether you will use the site again. If you are signed in with Google and you answer, we receive the subject, the question, the answer you picked, and whether you use the site in Chinese or English, plus the time it arrived. We do not record your account, IP address or device, and the two answers are not linked to each other, so they cannot be traced back to you. We use them only to see whether the questions and the site are working for students. If you are not signed in, the page can still say thank you, but nothing is saved. Signing in itself is free; core features are free with no ads, and the paid items are printable practice papers and paid notes, which are not on public sale yet.'
            : '做完一節練習，結果頁會問兩條可以唔答嘅問題：你覺得有冇題目出錯，同埋你會唔會再用呢度。已用 Google 登入先答，我哋只會收到：科目、邊條問題、你揀嘅答案、你用緊中文定英文介面，加上收到嘅時間。唔會記低你嘅帳戶、IP 位址或者裝置，兩條答案亦唔會連埋一齊，所以認唔出係邊個答。我哋只會用嚟睇吓題目同網站對學生有冇用。未登入仍然可以喺呢一頁見到多謝，但唔會寫入資料庫。登入本身免費；基本功能免費，冇廣告，收費項目係列印練習卷，同未公開開賣嘅付費筆記。'}
        </p>
      </Section>

      {/* 2026-11-06：/feedback 匿名意見。只存 payload，唔記帳戶、電郵、IP。 */}
      <Section title={en ? 'Anonymous feedback' : '匿名意見'}>
        <p>
          {en
            ? 'The page /feedback is optional. If you are signed in with Google and you send it, we store one row: the scenario you picked for each part of the site, your accessibility answers, how it felt while answering, whether you would mention this free site to a classmate, whether you had an “oh, so that’s how” moment, any short note you typed, and the time it arrived. We do not store your account, email, IP address, device, or any score. The row is not linked to you, and other students cannot read it. We use it only to see which parts help. If you are not signed in, sending writes nothing. Signing in itself is free; core features are free with no ads, and the paid items are printable practice papers and paid notes, which are not on public sale yet. This section was added on 6 November 2026, narrowed on 20 November 2026, and on 1 January 2027 it added the optional comfort and word-of-mouth questions.'
            : '/feedback 可以唔填。已用 Google 登入先送出，我哋只存一行：每個部分你揀嘅情況、無障礙嗰幾條、答題時舒唔舒服、會唔會向同學提起呢個免費網站、有冇「原來係咁」嘅瞬間、你自願寫低嘅短句，加上收到嘅時間。唔會記低帳戶、電郵、IP 位址、裝置或者任何分數。呢一行認唔出係邊個，其他學生亦睇唔到。我哋只會用嚟睇吓邊部分有幫助。未登入送出唔會寫入資料庫。登入本身免費；基本功能免費，冇廣告，收費項目係列印練習卷，同未公開開賣嘅付費筆記。本節於 2026 年 11 月 6 日加入，2026 年 11 月 20 日收窄為要登入先保存，2027 年 1 月 1 日補上可以留空嘅舒服同口碑問題。'}
        </p>
      </Section>

      <Section title={en ? 'Feedback and support tickets' : '意見同支援工單'}>
        <p>
          {en
            ? 'The ticket form on /feedback does not need sign-in. We store the category, whether you say you are a student, parent, teacher or other, your message, the language, the time, a random reference, the ticket status and any reply we write for that reference. An email address is stored only if you choose to leave one and tick consent for a reply. A screenshot is stored only if you choose one; your browser resizes and re-encodes it first to remove photo location data, and it sits in a private file area that other students cannot open. We do not store your account, IP address or device with the ticket. Anyone who has the reference can see the status and reply, so keep it private. We aim to delete resolved tickets and attachments when they are no longer needed for support, and you can ask us to delete one sooner by email with the reference. This section was added on 16 December 2026.'
            : '/feedback 上面嘅工單唔使登入。我哋會存分類、你自稱學生／家長／老師／其他、你寫嘅內容、語言、時間、隨機回條編號、工單狀態，同我哋為呢個編號寫嘅回覆。電郵只會喺你主動留下並剔同意回覆時先存。截圖只會喺你主動揀時先存；瀏覽器會先縮細同重新編碼，去走相片定位資料，檔案放私人位置，其他學生開唔到。工單唔會存帳戶、IP 位址或裝置。任何人有回條編號都睇到狀態同回覆，所以要自己保管。已處理工單同附件唔再需要支援時，我哋目標係刪除；你亦可以連回條編號電郵要求早啲刪除。本節於 2026 年 12 月 16 日加入。'}
        </p>
      </Section>

      {/* 2026-10-08（創辦人回覆 40a、42a、43a）：匿名練習計數，只存每日每科總數（migration 0023）。 */}
      <Section title={en ? 'Counting practice sets' : '數練習次數'}>
        <p>
          {en
            ? 'After you sign in and agree to the current privacy policy, we count practice in two ways. First, daily totals per subject: full sets and one-question sets are counted separately, a start counts when you submit your first answer, and a finish counts when you complete a set. The totals record no account, IP address, device, exact time, questions or answers. Second, cohort measurement: to count how many people finish a set and whether they practise again within 7 days of first finishing, the server uses a secret kept only on the server to hash your account identifier into a code, and stores only that code, the date you first started a full set, the date you first finished a full set, and whether you started or finished a full set again within 7 days. It stores no subject, answers, score, email, IP address, device or exact time. Because our server can recompute the code, we treat it as your personal data: nothing is written before you agree to the current policy, founder and admin testing is not counted, the record is kept for at most 30 days, and deleting your account deletes it too. Reports show totals only, are never shown to students, and are never used to compare or rank you. Nothing is written to the cohort record while you are signed out. This section was updated on 22 December 2026.'
            : '你登入並同意現行私隱政策之後，我哋會用兩種方法數練習。第一，每日每科總數：完整練習同只做 1 題分開數，開始以提交第一題答案為準，完成以做完一組為準。總數唔記帳戶、IP 位址、裝置、精確時間、題目或者答案。第二，cohort 量度：為咗計有幾多人完成練習、同首次完成後 7 日內有冇再練習，伺服器會用一把只存喺伺服器嘅密鑰，將你嘅帳戶識別碼雜湊成一串代碼，只存呢串代碼、你首次開始完整練習嘅日期、首次完成完整練習嘅日期，同 7 日內有冇再開始或完成完整練習。唔存科目、答案、成績、電郵、IP 位址、裝置或者精確時間。呢串代碼仍然可以由我哋伺服器重算，所以我哋當佢係你嘅個人資料處理：未同意現行政策唔會寫入，創辦人同管理員測試唔計入，紀錄最多保留 30 日，刪帳戶時一併刪除。報告只睇總數，唔會顯示畀學生，唔會用嚟比較或者排名。未登入唔會寫入 cohort 紀錄。本節於 2026 年 12 月 22 日更新。'}
        </p>
      </Section>

      <Section title={en ? 'Printable papers, payment and referral records' : '列印卷、付款同推薦紀錄'}>
        <p>
          {en
            ? 'Core features are free, with no ads. Printable practice papers are paid: one free trial paper per account, then HK$12 for a single paper or HK$79 for a pack of 10. Paid notes are not on public sale yet. Printable-paper charging started on 15 December 2026.'
            : '基本功能免費，冇廣告。列印練習卷收費：每帳戶免費試 1 份，單份 HK$12、10 份套裝 HK$79。付費筆記未公開開賣。列印卷已於 2026 年 12 月 15 日開始收費。'}
        </p>
        <p>
          {en
            ? 'Card payment is handled by Stripe. Card numbers go to Stripe, not to this site, and we never see or store your full card number. To add credits and handle refunds we keep, linked to your account: trial and credit balance, a ledger of trial use, paper generation, purchases and refunds, the Stripe checkout session and payment intent identifiers, the amount, the guardian-consent statement version and confirmation time (no age or date of birth), and referral records (your referral code, who redeemed it, and the 5-paper reward for each side). We use these records only to run credits, prevent duplicate charging, process refunds and answer account questions.'
            : '信用卡付款由 Stripe 處理。卡號直接交俾 Stripe，唔經本站，我哋唔會見到或儲存你嘅完整卡號。為咗加額同處理退款，我哋會保存同你帳戶連結嘅紀錄：免費試用同額度餘額、試用／出卷／購買／退款帳本、Stripe 結帳 session 同 payment intent 識別碼、金額、家長同意聲明版本同確認時間（唔記年齡或出生日期），同推薦紀錄（你嘅推薦碼、邊個兌換過、雙向各送 5 份嘅獎勵）。呢啲紀錄只用嚟管理額度、防重複扣額、處理退款同回覆帳戶查詢。'}
        </p>
        <p>
          {en
            ? 'Printable-paper history: after you agree to the current policy, each paper you generate is saved to your account with its paper code, specification, a snapshot of its questions and answer booklet, and the generation time, so you can reopen and reprint the same paper after closing the page, even if the question bank later changes. Only you can read your history. You can delete a paper from your history, and deleting your account deletes the history. If you have not agreed to the current policy, no history is saved and generation still works. This paragraph was added on 30 December 2026.'
            : '列印卷歷史：你同意現行政策之後，每份生成嘅列印卷會存入你帳戶，包括卷號、規格、題目同答案卷快照、生成時間，等你關咗頁都開得返、重印得返同一份，題庫之後改版都唔變。歷史只限你自己睇。你可以喺歷史刪走一份卷，刪帳戶會一併刪走歷史。未同意現行政策就唔存歷史，生成照常。本段於 2026 年 12 月 30 日加入。'}
        </p>
        <p>
          {en
            ? 'Payment and ledger records are kept while your account is in use and afterwards only as long as needed for accounting, refund and dispute handling. Ask us by email to delete your data; records we must keep for accounting or a live dispute are explained in the reply. Stripe keeps its own payment records under its own privacy policy.'
            : '付款同帳本紀錄喺你帳戶使用期間保留，之後只保留會計、退款同爭議處理所需嘅時間。你可以電郵要求刪除資料；如有紀錄因會計或未完爭議要暫時保留，我哋會喺回覆講明。Stripe 會按佢自己嘅私隱政策保存付款紀錄。'}
        </p>
      </Section>

      <Section title={en ? 'Technical logs' : '技術日誌'}>
        <p>
          {en
            ? 'To stop abuse, the server counts requests per IP address in memory. That count is not written to a database and disappears when the server restarts.'
            : '為咗防濫用，伺服器會喺記憶體按 IP 位址計算請求次數。呢個計數唔會寫入資料庫，伺服器重啟就會消失。'}
        </p>
        <p>
          {en
            ? 'When something breaks, we log the error message and code only — never the contents of your data. Those logs are private to the project.'
            : '出錯嗰陣，我哋只記錄錯誤訊息同代碼 —— 唔會記錄你資料嘅內容。呢啲日誌只有專案本身睇到。'}
        </p>
      </Section>

      <Section title={en ? 'No user content, so nothing about you is public' : '冇用戶內容，所以冇任何關於你嘅嘢係公開嘅'}>
        <p>
          {en
            ? 'This site has no messaging, no posts, no comments and no likes — nothing you do here is visible to another user. The anonymous encouragement wall that used to exist was removed from the site on 21 August 2026, and everything it stored was deleted from our database on 9 September 2026.'
            : '本站冇訊息、冇留言、冇回覆、冇心心 —— 你喺呢度做嘅嘢，冇一樣係另一個用戶睇得到。以前嗰個匿名打氣互助牆已經喺 2026 年 8 月 21 日由網站移除，佢儲存過嘅嘢亦已經喺 2026 年 9 月 9 日由資料庫刪走。'}
        </p>
        <p>
          {en ? 'Why, and what took its place: see ' : '點解，同埋用咩接住：見'}
          <Link href="/transparency#student-safety" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'student safety' : '學生安全'}
          </Link>
          {en ? '.' : '。'}
        </p>
      </Section>

      <Section title={en ? 'How long we keep it, and how you delete it' : '我哋留幾耐、你點樣刪除'}>
        <p>
          {en
            ? 'Synced data is kept while your account is in use. There is no fixed expiry — instead, you can erase it yourself at any time.'
            : '同步嘅資料喺你仲用緊嘅期間會保留。冇固定到期日 —— 取而代之，你隨時可以自己刪除。'}
        </p>
        <p>
          {en ? 'Sign in and go to ' : '登入之後去 '}
          <Link href="/account" className="font-medium text-accent-strong underline underline-offset-2">
            /account
          </Link>
          {en
            ? `. That deletes your rows from every table that holds anything keyed to you (${USER_SCOPED_TABLES.length + HASHED_USER_TABLES.length} tables). If any part of the deletion fails, we tell you rather than reporting success.`
            : `。呢個動作會刪走你喺每一張帶住你識別碼嘅表入面嘅資料（共 ${USER_SCOPED_TABLES.length + HASHED_USER_TABLES.length} 張表）。如果有任何一部分刪唔到，我哋會話你知，唔會扮成功。`}
        </p>
        <p>
          {en
            ? 'Data stored only on your device is removed by clearing your browser data — we cannot do that for you, because we cannot reach it.'
            : '只存喺你部機嘅資料，清除瀏覽器資料就會移除 —— 呢部分我哋幫你唔到，因為我哋根本掂唔到。'}
        </p>
        <p>
          {en
            ? 'You also have the right to ask what we hold about you and to have it corrected. Email us and we will answer.'
            : '你亦有權查詢我哋持有你咩資料，以及要求改正。電郵我哋，我哋會回覆。'}
        </p>
      </Section>

      <Section title={en ? 'If you are under 18' : '如果你未夠 18 歲'}>
        <p>
          {en
            ? 'This site is built for DSE candidates, so most of you are. We collect only what this page lists, and as little as we can, and we do not profile you, target you with advertising, or share anything with third parties for marketing.'
            : '呢個網站係為 DSE 考生而做，所以你哋大部分都係。我哋只會收集呢版列明嘅嘢，而且盡量收少啲；唔會為你建立個人檔案、唔會用廣告針對你，亦唔會為營銷而向第三方分享任何嘢。'}
        </p>
        <p>
          {en
            ? 'If you are a parent, a teacher or a school and you want something removed or explained, email us at '
            : '如果你係家長、老師或者學校，想移除或者了解任何嘢，請電郵 '}
          <a href={`mailto:${CONTACT}`} className="font-medium text-accent-strong underline underline-offset-2">
            {CONTACT}
          </a>
          {en ? '. We will answer a real email from a real person.' : '。會有真人回覆你。'}
        </p>
      </Section>

      <Section title={en ? 'Leaving this site' : '離開呢個網站'}>
        <p>
          {en
            ? 'Some pages link out — for example to our official Instagram and Threads accounts, or to YouTube. Once you leave, this policy stops applying and the other platform’s rules take over. We show you where you are going before you go.'
            : '有啲頁會連出去 —— 例如我哋嘅官方 Instagram 同 Threads 帳戶，或者 YouTube。你一離開，本政策就唔再適用，改由對方平台嘅規則接手。我哋會喺你去之前話你知你去緊邊。'}
        </p>
      </Section>

      <p className="mt-10 text-sm leading-relaxed text-ink-soft">
        {en ? 'What the site does not promise is in the ' : '本站不承諾嘅範圍寫喺'}
        <Link href="/terms" className="font-medium text-accent-strong underline underline-offset-2">
          {en ? 'terms of use' : '使用條款'}
        </Link>
        {en ? '.' : '。'}
      </p>
      <p className="mt-10 border-t border-line pt-5 text-xs leading-relaxed text-ink-muted">
        {en
          ? 'If we change how any of this works, we change this page at the same time. If you ever find a statement here that does not match what the site actually does, tell us — that is a bug, and we will treat it as one.'
          : '如果以上任何做法有改變，我哋會同一時間改呢版。如果你發現呢版有任何一句同個站實際做法唔同，話我哋知 —— 嗰個係 bug，我哋會當 bug 處理。'}
      </p>
    </div>
  )
}
