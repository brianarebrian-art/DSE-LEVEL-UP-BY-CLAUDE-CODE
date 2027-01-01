// Home and footer trust copy (UX loop 22, 2026-09-30; Yuna decision 6 and hardening prompt §31).
//
// 「2026 DSE 考生製作」said who made the site, not whether the questions can be trusted, and
// 「改寫版歷屆試題」／「拆穿歷屆試題嘅底層邏輯」implied the questions come from past papers.
// The replacement states what is true: topics have had a first-pass check against the 2027
// curriculum guides (docs/topic-syllabus-map-2027.md, AI first pass, not yet reviewed by a
// subject lead) and questions go live after automated checks without item-by-item review.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const dict = readFileSync('lib/dictionary.ts', 'utf8')
const home = readFileSync('app/HomePageClient.tsx', 'utf8')
const layout = readFileSync('app/layout.tsx', 'utf8')
const strip = (s: string) => s.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^\s*\/\/.*$/gm, '')

test('the maker line is gone in both languages', () => {
  assert.doesNotMatch(strip(dict), /2026 DSE 考生製作|Made by a 2026 DSE candidate/)
})

test('the trust copy states curriculum and review status, and says first pass', () => {
  // 2026-10-31：emoji／✓ 標記已禁；trust 文案用純文字。
  assert.match(dict, /trust1: ' 課題初步對照 2027 年課程指引',/)
  assert.match(dict, /trust1: ' Topics checked against the 2027 curriculum guides \(first pass\)',/)
  // 2026-10-02 founder decision (charter §12.1 constraint 1): the "not reviewed by hand"
  // half-sentence is gone; the copy still says the questions are machine-checked.
  assert.match(dict, /tagline2: '課題初步對照 2027 年文憑試課程指引；題目經自動檢查上線。',/)
  // Inventory totals are live-only; withdrawal reasons remain qualitative.
  // 2026-12-11 首頁信任摘要改版：總數只喺即時統計載入到先顯示（counts !== null），
  // 載入唔到就成段數字唔出，唔用本機／生成檔補數。
  assert.match(home, /\{counts !== null && \(/)
  assert.match(home, /\{counts\.total\.toLocaleString\(\)\}/)
  assert.match(home, /條已上線改寫題目/)
  assert.match(home, /題目經自動檢查上線，未經註冊教師審定。/)
  assert.match(home, /收起原因不一定係答案錯誤/)
  assert.match(home, /已換走的純背誦題、重複題幹，以及只存在於雲端鏡像而從未寫入官方題庫的題/)
  assert.match(home, /not necessarily answer errors: reasons include replaced pure-recall items, duplicate stems, and items that exist only in the cloud mirror and were never written into the official bank/)
  assert.doesNotMatch(home, /CONTENT_STATS|WITHDRAWN_FOR_FAULT/)
  assert.doesNotMatch(home, /其餘係純背誦題，已經換走|the rest were pure recall and have been replaced/)
  // Link 可跨行；prefetch={false} 可夾喺 href 同 className 之間。
  // 現用 btn-text：globals 定 min-height 44px（粗指標 48px），逐字核對。
  assert.match(
    home,
    /<Link[\s\S]*?href="\/transparency"[\s\S]*?className="btn-text /,
    'btn-text target',
  )
  const globals = readFileSync('app/globals.css', 'utf8')
  const btnText = globals.match(/\.btn-text \{[^}]*min-height: (\d+)px/)
  assert.ok(btnText && Number(btnText[1]) >= 44, '.btn-text min-height 至少 44px')
})

test('nothing presents the questions as past papers', () => {
  const visible = strip(dict) + strip(home)
  assert.doesNotMatch(visible, /改寫版歷屆試題|Rewritten past-paper|拆穿歷屆試題|logic of past papers/)
  const keywords = layout.match(/keywords: en\s*\? (\[[^\]]*\])\s*: (\[[^\]]*\])/)
  assert.ok(keywords, 'layout keywords 必須係中英雙版陣列')
  assert.doesNotMatch(keywords[1] + keywords[2], /歷屆試題|past[- ]papers?/i)
  assert.match(dict, /tagline1: '原創 DSE 練習題。選擇題練判斷，唔等於成卷掌握。',/)
})

// Removing the disclosure must not turn into the opposite claim (charter §16.D, §8).
// The trust and methodology pages were scanned too (audit #7, 2026-10-04): both said
// 「出唔出街由人決定」 / "a person decides what goes live" for a month after charter §12.1 made
// the machine gate the default way questions go live. 2026-12-11 階段 3 合併後，
// /trust 內容入咗 /transparency、/methodology 入咗 /about，舊頁檔案刪除，
// 所以掃描對象就係呢兩版新頁（正向句子「經自動檢查之後上線…」而家喺 /about）。
const pages = ['app/transparency/TransparencyClient.tsx', 'app/about/AboutClient.tsx']
  .map((f) => strip(readFileSync(f, 'utf8')))
  .join('\n')

test('no visible copy claims the questions were reviewed by a person', () => {
  const visible = strip(dict) + strip(home) + pages
  assert.doesNotMatch(visible, /已(經)?(由.{0,12})?(人手|真人|老師|教師|考生)(逐題|逐條)?覆核|逐題人手覆核過|reviewed by (a person|teachers|students|hand)/)
  // Founders' reply 29a (audit #11, 2026-10-04): no "peer reviewed" wording either. There is no
  // review record (deleted 2026-09-25 on Yuna's order), so the claim cannot be made.
  assert.doesNotMatch(visible, /同儕覆核|同儕審|應屆生逐(條|題)覆核|peer[- ]review/i)
})

test('no visible copy says a person approves each question before it goes live', () => {
  assert.doesNotMatch(strip(dict) + strip(home) + pages, /出唔出街由人決定|上線由人決定|a person decides what goes live/)
  assert.match(pages, /經自動檢查之後上線；發現有錯，我哋會落架或者修正/)
  assert.match(pages, /go live after automated checks, and we withdraw or fix any that turn out to be wrong/)
})

// Audit #8 (2026-10-04, founders' reply 4a): /transparency says plainly that no registered
// teacher has reviewed the questions.
test('/transparency says the questions have not been reviewed by registered teachers', () => {
  const t = readFileSync('app/transparency/TransparencyClient.tsx', 'utf8')
  assert.match(t, /'每一條題目都由 DSE 舊生 \+ AI 協作編寫，上線前要通過自動檢查。題目未經註冊教師審定。'/)
  assert.match(t, /The questions have not been reviewed by registered teachers\./)
})

// Audit #8 (2026-10-04, founders' reply 3a, draft approved "3ok"): /about no longer claims to
// track "every thinking trap" or calls accuracy a "life-and-death line"; it says what the site does.
test('/about describes what the site really does', () => {
  const a = strip(readFileSync('app/about/AboutClient.tsx', 'utf8'))
  assert.doesNotMatch(a, /每一種思維陷阱|逆向清錯策略|學術精準度是生死線|every trap you fall for|Academic precision is the red line/)
  // Wording since founders' reply 21a ("21 ok", audit #10, 2026-10-04): same meaning, in Cantonese.
  assert.match(a, /練習按課題分好，你可以揀自己想練嘅課題，答錯嘅題亦可以再做一次/)
  assert.match(a, /經自動檢查之後上線；發現有錯，我哋會落架或者修正/)
})

// Founders' reply 21a (audit #10): the Chinese About copy drops the overstatements.
test('/about Chinese copy drops the nobility, fast-food and "zero noise" lines', () => {
  const a = strip(readFileSync('app/about/AboutClient.tsx', 'utf8'))
  assert.doesNotMatch(a, /貴族|麥當勞|最極致|零雜訊|純粹降噪/)
})

// Founders' reply 8a (2026-10-04): the FAQ on /about drops "academic accuracy is our red line" too.
test('the FAQ no longer calls accuracy a red line', () => {
  const faq = strip(readFileSync('lib/faq.ts', 'utf8')) // the FAQ text moved here (reply 61a)
  assert.doesNotMatch(faq, /生死線|red line/)
  assert.match(faq, /我哋會對照課綱核實，屬實即修正。/)
})

// 2026-10-04 (founders' reply 15a): withdrawals now have more than one reason, so the home line
// names none. Every reason code must have a plain-words label on /transparency (withdrawal-log test).
test('the home line does not name one withdrawal reason', () => {
  assert.doesNotMatch(strip(home), /因解析有錯暫時收起|because their explanations were wrong/)
})

// Founders' reply 11a (2026-10-04): the home demo question says it is a demo.
test('the home demo question is labelled as a demo', () => {
  const b = readFileSync('components/BlindTestQuestion.tsx', 'utf8')
  assert.match(b, /tr\('示範題，唔計分', 'Demo — not scored'\)/)
})
