import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumb, InternalLinkCard } from '@/components/Seo/SeoNavigation'
import EditorialBilingual from '@/components/EditorialBilingual'
import { JsonLd } from '@/components/Seo/JsonLd'
import { articleJsonLd, createSeoMetadata } from '@/lib/seo'
import ExternalLinkGate from '@/components/ExternalLinkGate'

const h1 = 'DSE Maths 二次方程判別式題型解析（非官方題解）' // i18n-exempt: zh-Hant editorial content
const description = '以原創參數題逐步拆解 DSE Maths 二次方程判別式：辨認係數、由 Δ 的正負判斷根的數目、解參數不等式並代入驗算；另附兩題相似原創練習、常見失分提醒、二次方程筆記與練習入口，說明本站不轉載考評局試題或建立年份／試卷／題號路由，方便按概念自學及核對下一步。亦同時說明重根、實根與二次項係數的檢查。' // i18n-exempt: zh-Hant SEO metadata

export const metadata: Metadata = createSeoMetadata({
  title: 'DSE Maths 二次方程判別式題型解析：原創參數題與驗算 | DSE Level Up', // i18n-exempt: zh-Hant SEO metadata
  description, // i18n-exempt: zh-Hant SEO metadata
  path: '/dse-maths/question-types/quadratic-discriminant',
  type: 'article',
})

export default function QuadraticDiscriminantQuestionTypePage() {
  return (
    <>
      <Breadcrumb
        items={[
          { name: '首頁', path: '/' }, // i18n-exempt: zh-Hant editorial content
          { name: 'DSE Maths', path: '/dse-maths' },
          { name: h1, nameEn: 'Quadratic discriminant question types', path: '/dse-maths/question-types/quadratic-discriminant' },
        ]}
      />
      <JsonLd data={articleJsonLd({ title: h1, description, path: '/dse-maths/question-types/quadratic-discriminant' })} />
      <EditorialBilingual
        zh={
      <section lang="zh-Hant" data-editorial-content className="mx-auto max-w-5xl px-4 py-10">
        <article className="max-w-3xl">

          <header>
            <p className="text-sm font-medium text-accent">DSE Maths · Number and Algebra · 原創題型解析</p> {/* i18n-exempt: zh-Hant editorial content */}
            <h1 className="mt-3 text-4xl font-medium leading-tight text-ink sm:text-5xl">{h1}</h1>
            <p className="mt-5 text-lg leading-8 text-ink-muted">參數題不必先把兩個根完全求出。先把方程整理成標準形式，以判別式描述根的情況，再把條件翻成參數範圍；最後用一個符合條件和一個不符合條件的數值驗算。</p> {/* i18n-exempt: zh-Hant editorial content */}
          </header>

          <section className="mt-12 rounded-2xl border border-line bg-surface-raised p-6" aria-labelledby="original-scope">
            <h2 id="original-scope" className="text-2xl font-medium text-ink">先釐清：這是原創題型解析，不是官方題解</h2> {/* i18n-exempt: zh-Hant editorial content */}
            <p className="mt-4 leading-8 text-ink-soft">本站沒有獲授權轉載考評局官方原題、年份、試卷內容或題號答案，因此不會建立以 <code>/year/paper/q</code> 形式指向官方題目的路由。以下問題、數字和解法步驟均為本站自行編寫，只用來練習「由判別式判斷根的性質」這個概念，不能當作任何官方評分參考。</p> {/* i18n-exempt: zh-Hant editorial content */}
            <p className="mt-4 leading-8 text-ink-soft">如要查閱課程及官方資源，請使用考評局的<ExternalLinkGate className="text-accent underline underline-offset-4" href="https://www.hkeaa.edu.hk/en/hkdse/assessment/subject_information/category_b_subjects/hkdse_subj.html?A1&1&4" platform="HKEAA">數學科資料頁</ExternalLinkGate>；該頁列出 Assessment Framework、Curriculum and Assessment Guide 及其他資源。閱讀官方材料時，請自行確認適用考試年度與版本。</p> {/* i18n-exempt: zh-Hant editorial content */}
          </section>

          <section className="mt-12" aria-labelledby="what-is-tested">
            <h2 id="what-is-tested" className="text-2xl font-medium text-ink">這類參數題考甚麼？</h2> {/* i18n-exempt: zh-Hant editorial content */}
            <p className="mt-4 leading-8 text-ink-soft">題目會以一個字母控制二次方程的係數，要求你判斷何時有兩個不同實根、一個重根，或沒有實根。重點不是背誦三個結論，而是把「根的數目」精準配對到判別式的等式或不等式。</p> {/* i18n-exempt: zh-Hant editorial content */}
            <div className="mt-5 overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-sm leading-7 text-ink-soft">
                <caption className="caption-top px-4 py-3 text-left text-ink-muted">判別式參數題的概念、涉及章節與作答要求</caption> {/* i18n-exempt: zh-Hant editorial content */}
                <thead className="bg-surface-sunken text-ink">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">題目語句</th> {/* i18n-exempt: zh-Hant editorial content */}
                    <th scope="col" className="px-4 py-3 font-medium">必須建立的條件</th> {/* i18n-exempt: zh-Hant editorial content */}
                    <th scope="col" className="px-4 py-3 font-medium">涉及章節</th> {/* i18n-exempt: zh-Hant editorial content */}
                    <th scope="col" className="px-4 py-3 font-medium">作答時要寫出</th> {/* i18n-exempt: zh-Hant editorial content */}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">兩個不同實根</th> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">Δ &gt; 0</td>
                    <td className="px-4 py-3">一元二次方程、實數根</td> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">代入 Δ = b² − 4ac，並解出嚴格不等式</td> {/* i18n-exempt: zh-Hant editorial content */}
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">一個重根</th> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">Δ = 0</td>
                    <td className="px-4 py-3">一元二次方程、因式分解</td> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">列等式、求參數，並可代回確認平方因式</td> {/* i18n-exempt: zh-Hant editorial content */}
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">沒有實根</th> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">Δ &lt; 0</td>
                    <td className="px-4 py-3">一元二次方程、實數範圍</td> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">說明結論是「沒有實根」，不是「沒有解」</td> {/* i18n-exempt: zh-Hant editorial content */}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-12" aria-labelledby="worked-example">
            <h2 id="worked-example" className="text-2xl font-medium text-ink">代表性原創參數題：先判斷根，再處理 p</h2> {/* i18n-exempt: zh-Hant editorial content */}
            <div className="mt-5 rounded-2xl bg-surface-sunken p-6 text-ink-soft">
              <p><strong className="text-ink">題目：</strong>設 p 為實數。求 p 的範圍，使方程 <strong className="text-ink">x² − 2(p + 1)x + (p − 1)² = 0</strong> 有兩個不同實根。</p> {/* i18n-exempt: zh-Hant editorial content */}
            </div>
            <ol className="mt-6 list-decimal space-y-4 pl-6 leading-8 text-ink-soft">
              <li><strong className="text-ink">辨認係數：</strong>a = 1、b = −2(p + 1)、c = (p − 1)²。這一步先把括號連同負號保留，避免把 b 誤寫成 2(p + 1)。</li> {/* i18n-exempt: zh-Hant editorial content */}
              <li><strong className="text-ink">把題目語句翻成判別式條件：</strong>「兩個不同實根」表示 Δ &gt; 0。</li> {/* i18n-exempt: zh-Hant editorial content */}
              <li><strong className="text-ink">代入並逐行化簡：</strong><br />Δ = [−2(p + 1)]² − 4(1)(p − 1)²<br />= 4(p + 1)² − 4(p − 1)²<br />= 4[(p² + 2p + 1) − (p² − 2p + 1)]<br />= 16p。</li> {/* i18n-exempt: zh-Hant editorial content */}
              <li><strong className="text-ink">解參數不等式：</strong>16p &gt; 0，所以 <strong className="text-ink">p &gt; 0</strong>。由於 16 為正數，除以 16 時不等號方向不變。</li> {/* i18n-exempt: zh-Hant editorial content */}
            </ol>
          </section>

          <section className="mt-12" aria-labelledby="verification">
            <h2 id="verification" className="text-2xl font-medium text-ink">用代入檢查結論，而不是只看最後一行</h2> {/* i18n-exempt: zh-Hant editorial content */}
            <p className="mt-4 leading-8 text-ink-soft">已得出 p &gt; 0，現在各取一個正數、零和負數。這種核對可檢查你是否把「不同實根」誤當成「至少一個實根」。</p> {/* i18n-exempt: zh-Hant editorial content */}
            <div className="mt-5 overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-sm leading-7 text-ink-soft">
                <caption className="caption-top px-4 py-3 text-left text-ink-muted">以三個 p 值驗算 Δ = 16p 的結論</caption> {/* i18n-exempt: zh-Hant editorial content */}
                <thead className="bg-surface-sunken text-ink">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">代入的 p 值</th> {/* i18n-exempt: zh-Hant editorial content */}
                    <th scope="col" className="px-4 py-3 font-medium">方程與判別式</th> {/* i18n-exempt: zh-Hant editorial content */}
                    <th scope="col" className="px-4 py-3 font-medium">根的情況</th> {/* i18n-exempt: zh-Hant editorial content */}
                    <th scope="col" className="px-4 py-3 font-medium">是否符合 p &gt; 0</th> {/* i18n-exempt: zh-Hant editorial content */}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">p = 2</th>
                    <td className="px-4 py-3">x² − 6x + 1 = 0，Δ = 32</td> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">兩個不同實根</td> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">符合</td> {/* i18n-exempt: zh-Hant editorial content */}
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">p = 0</th>
                    <td className="px-4 py-3">x² − 2x + 1 = 0，Δ = 0</td> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">一個重根</td> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">不符合</td> {/* i18n-exempt: zh-Hant editorial content */}
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">p = −1</th>
                    <td className="px-4 py-3">x² + 4 = 0，Δ = −16</td> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">沒有實根</td> {/* i18n-exempt: zh-Hant editorial content */}
                    <td className="px-4 py-3">不符合</td> {/* i18n-exempt: zh-Hant editorial content */}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-12" aria-labelledby="mistakes">
            <h2 id="mistakes" className="text-2xl font-medium text-ink">常見失分位：每一個都會改變參數範圍</h2> {/* i18n-exempt: zh-Hant editorial content */}
            <ul className="mt-5 list-disc space-y-3 pl-6 leading-8 text-ink-soft">
              <li><strong className="text-ink">把「不同」漏掉：</strong>題目要求兩個不同實根時，條件是 Δ &gt; 0；寫成 Δ ≥ 0 會把重根錯誤包括在答案內。</li> {/* i18n-exempt: zh-Hant editorial content */}
              <li><strong className="text-ink">只平方 2，沒有平方整個 b：</strong>b 是 −2(p + 1)，所以 b² = [−2(p + 1)]²，而不是 −4(p + 1)。先加方括號可減少符號錯誤。</li> {/* i18n-exempt: zh-Hant editorial content */}
              <li><strong className="text-ink">在展開平方差時遺漏負號：</strong>減去 (p − 1)² 時，括號內每一項都受減號影響；先完整寫括號，再合併同類項。</li> {/* i18n-exempt: zh-Hant editorial content */}
              <li><strong className="text-ink">忘記先確認仍是二次方程：</strong>若參數位於 a，必須同時寫 a ≠ 0。例如 tx² − 4x + 1 = 0 在 t = 0 時已變成一次方程，不能用二次方程的根數結論處理。</li> {/* i18n-exempt: zh-Hant editorial content */}
            </ul>
          </section>

          <section className="mt-12" aria-labelledby="similar-questions">
            <h2 id="similar-questions" className="text-2xl font-medium text-ink">兩題相似原創題與解法</h2> {/* i18n-exempt: zh-Hant editorial content */}
            <div className="mt-5 space-y-6">
              <section className="rounded-2xl border border-line p-6" aria-labelledby="similar-one">
                <h3 id="similar-one" className="text-xl font-medium text-ink">相似題一：重根條件會給出兩個參數值嗎？</h3> {/* i18n-exempt: zh-Hant editorial content */}
                <p className="mt-3 leading-8 text-ink-soft"><strong className="text-ink">題目：</strong>求 m 的值，使 x² + (m − 3)x + m = 0 有一個重根。</p> {/* i18n-exempt: zh-Hant editorial content */}
                <p className="mt-3 leading-8 text-ink-soft"><strong className="text-ink">解法：</strong>一個重根表示 Δ = 0。故 (m − 3)² − 4m = 0，整理得 m² − 10m + 9 = 0，即 (m − 1)(m − 9) = 0。因此 <strong className="text-ink">m = 1 或 m = 9</strong>。代回後分別是 (x − 1)² = 0 與 (x + 3)² = 0，兩個值都符合。</p> {/* i18n-exempt: zh-Hant editorial content */}
              </section>
              <section className="rounded-2xl border border-line p-6" aria-labelledby="similar-two">
                <h3 id="similar-two" className="text-xl font-medium text-ink">相似題二：二次項係數也含有參數時</h3> {/* i18n-exempt: zh-Hant editorial content */}
                <p className="mt-3 leading-8 text-ink-soft"><strong className="text-ink">題目：</strong>求 t 的範圍，使 tx² − 4x + 1 = 0 有兩個不同實根。</p> {/* i18n-exempt: zh-Hant editorial content */}
                <p className="mt-3 leading-8 text-ink-soft"><strong className="text-ink">解法：</strong>先保留二次方程身分：t ≠ 0。再用 Δ &gt; 0：16 − 4t &gt; 0，得 t &lt; 4。兩個條件要同時成立，因此答案是 <strong className="text-ink">t &lt; 4 且 t ≠ 0</strong>。t = 0 雖使 16 − 4t 為正，但原式已不是二次方程，所以必須剔除。</p> {/* i18n-exempt: zh-Hant editorial content */}
              </section>
            </div>
          </section>

          <section className="mt-12" aria-labelledby="related-concepts">
            <h2 id="related-concepts" className="text-2xl font-medium text-ink">相關概念：何時用判別式，何時改用其他工具？</h2> {/* i18n-exempt: zh-Hant editorial content */}
            <p className="mt-4 leading-8 text-ink-soft">若問題只問根的數目、實根與否或重根條件，判別式通常最快。若題目要求求出根的實際數值，仍要在 Δ 的基礎上使用因式分解、配方法或二次公式。從圖像看，Δ &gt; 0、Δ = 0、Δ &lt; 0 分別對應拋物線與 x 軸有兩個交點、相切或沒有交點；這是檢查結論的另一種語言，不是另一條公式。</p> {/* i18n-exempt: zh-Hant editorial content */}
          </section>

          <section className="mt-12 rounded-2xl bg-surface-sunken p-6" aria-labelledby="calculator-check">
            <h2 id="calculator-check" className="text-2xl font-medium text-ink">計數機只用來核對，不代替條件推導</h2> {/* i18n-exempt: zh-Hant editorial content */}
            <p className="mt-4 leading-8 text-ink-soft">在 Casio fx-50FH II 或 3650P 的 Program 功能中，可把參數輸入值存作 A，計算 16A 來核對本例的判別式；例如 A = 2 應顯示 32，A = 0 應顯示 0。程式的輸出只驗證個別代入值，不能代替由 16p &gt; 0 推得 p &gt; 0 的不等式步驟。不同機型的編輯與執行操作請以該機說明書為準。</p> {/* i18n-exempt: zh-Hant editorial content */}
          </section>

          <section className="mt-12 rounded-2xl border border-accent/30 p-6" aria-labelledby="sensei-cta">
            <h2 id="sensei-cta" className="text-2xl font-medium text-ink">用 SENSEI 先查核概念，再自己完成計算</h2> {/* i18n-exempt: zh-Hant editorial content */}
            <p className="mt-3 leading-8 text-ink-soft">SENSEI 是本站的 AI 學習助手，只會檢索已由真人審核的知識卡，不會自行生成答案，也不會為長答或作文評分。若你想先重溫概念用語，可查找已有的數學知識卡；本題的推導與驗算仍應由你自行完成。</p> {/* i18n-exempt: zh-Hant editorial content */}
            <Link href="/sensei" className="mt-5 inline-flex rounded-xl bg-accent-strong px-5 py-3 font-medium text-white">開啟 SENSEI，檢索已審核的數學知識卡</Link> {/* i18n-exempt: zh-Hant editorial content */}
          </section>

          <section className="mt-12 rounded-2xl border border-line p-6" aria-labelledby="copyright-note">
            <h2 id="copyright-note" className="text-2xl font-medium text-ink">版權與試題來源說明</h2> {/* i18n-exempt: zh-Hant editorial content */}
            <p className="mt-4 leading-8 text-ink-soft">© DSE Level Up 2026. Not affiliated with HKEAA. All questions are independently rewritten for educational purposes.</p>
            <p className="mt-4 leading-8 text-ink-soft">本平台提供之試題均為獨立改寫版本，旨在協助考生練習應試技巧，並非香港考試及評核局（HKEAA）官方試題。官方歷屆試題請前往 HKEAA 網站下載。練習表現估算僅供參考，最終成績以 HKEAA 公布為準。</p> {/* i18n-exempt: zh-Hant editorial content */}
          </section>
        </article>

        <section className="mt-12" aria-labelledby="next-learning">
          <h2 id="next-learning" className="text-2xl font-medium text-ink">下一步：按卡住的位置選擇內容</h2> {/* i18n-exempt: zh-Hant editorial content */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <InternalLinkCard href="/dse-maths/quadratic-equations" title="重溫一元二次方程三種解法" description="先釐清因式分解、公式法和判別式各自適用的問題，再回來處理參數條件。" /> {/* i18n-exempt: zh-Hant editorial content */}
            <InternalLinkCard href="/notes/math" title="瀏覽 Maths 課題筆記" description="按課題重溫數學概念與常見陷阱，為下一組原創練習建立基礎。" /> {/* i18n-exempt: zh-Hant editorial content */}
            <InternalLinkCard href="/subjects/math" title="進入 Maths 原創練習題" description="完成題庫練習後核對解析，記下是符號、條件還是計算步驟需要重做。" /> {/* i18n-exempt: zh-Hant editorial content */}
            <InternalLinkCard href="/dse-physics/motion-equations" title="延伸閱讀物理運動方程教學" description="比較代數中整理條件的做法，如何用在物理量、單位與方程的關係上。" /> {/* i18n-exempt: zh-Hant editorial content */}
          </div>
        </section>
      </section>
        }
        en={
      <section lang="en" data-editorial-content className="mx-auto max-w-5xl px-4 py-10">
        <article className="max-w-3xl">
          <header>
            <p className="text-sm font-medium text-accent">DSE Maths · Number and Algebra · Original question-type explanation</p>
            <h1 className="mt-3 text-4xl font-medium leading-tight text-ink sm:text-5xl">DSE Maths quadratic discriminant question types explained (not an official solution)</h1>
            <p className="mt-5 text-lg leading-8 text-ink-muted">For parameter questions, you do not need to find both roots in full first. Rearrange the equation into standard form, use the discriminant to describe the roots, turn the condition into a range for the parameter, and finally check with one value that fits the condition and one that does not.</p>
          </header>

          <section className="mt-12 rounded-2xl border border-line bg-surface-raised p-6" aria-labelledby="original-scope">
            <h2 id="original-scope" className="text-2xl font-medium text-ink">First, to be clear: this is an original explanation, not an official solution</h2>
            <p className="mt-4 leading-8 text-ink-soft">This site has no licence to reproduce official HKEAA questions, years, paper content or question-number answers, so it will not build routes in the form <code>/year/paper/q</code> pointing at official questions. The questions, numbers and solution steps below were written by this site, purely to practise the concept of judging the nature of the roots from the discriminant; they cannot be treated as any kind of official marking reference.</p>
            <p className="mt-4 leading-8 text-ink-soft">For the syllabus and official resources, use the HKEAA <ExternalLinkGate className="text-accent underline underline-offset-4" href="https://www.hkeaa.edu.hk/en/hkdse/assessment/subject_information/category_b_subjects/hkdse_subj.html?A1&1&4" platform="HKEAA">Mathematics subject information page</ExternalLinkGate>; that page lists the Assessment Framework, the Curriculum and Assessment Guide and other resources. When reading official material, check for yourself which exam year and version apply.</p>
          </section>

          <section className="mt-12" aria-labelledby="what-is-tested">
            <h2 id="what-is-tested" className="text-2xl font-medium text-ink">What do these parameter questions test?</h2>
            <p className="mt-4 leading-8 text-ink-soft">The question uses a letter to control the coefficients of a quadratic equation and asks when it has two distinct real roots, one repeated root, or no real roots. The point is not memorising three conclusions, but matching &ldquo;the number of roots&rdquo; precisely to an equation or inequality for the discriminant.</p>
            <div className="mt-5 overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-sm leading-7 text-ink-soft">
                <caption className="caption-top px-4 py-3 text-left text-ink-muted">Concepts, related chapters and answering requirements for discriminant parameter questions</caption>
                <thead className="bg-surface-sunken text-ink">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Wording in the question</th>
                    <th scope="col" className="px-4 py-3 font-medium">Condition you must set up</th>
                    <th scope="col" className="px-4 py-3 font-medium">Related chapters</th>
                    <th scope="col" className="px-4 py-3 font-medium">What to write in your answer</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">Two distinct real roots</th>
                    <td className="px-4 py-3">Δ &gt; 0</td>
                    <td className="px-4 py-3">Quadratic equations, real roots</td>
                    <td className="px-4 py-3">Substitute into Δ = b² − 4ac and solve the strict inequality</td>
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">One repeated root</th>
                    <td className="px-4 py-3">Δ = 0</td>
                    <td className="px-4 py-3">Quadratic equations, factorisation</td>
                    <td className="px-4 py-3">Set up the equation, find the parameter, and substitute back to confirm the squared factor</td>
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">No real roots</th>
                    <td className="px-4 py-3">Δ &lt; 0</td>
                    <td className="px-4 py-3">Quadratic equations, the real-number range</td>
                    <td className="px-4 py-3">State the conclusion as &ldquo;no real roots&rdquo;, not &ldquo;no solution&rdquo;</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-12" aria-labelledby="worked-example">
            <h2 id="worked-example" className="text-2xl font-medium text-ink">A representative original parameter question: judge the roots first, then deal with p</h2>
            <div className="mt-5 rounded-2xl bg-surface-sunken p-6 text-ink-soft">
              <p><strong className="text-ink">Question:</strong> Let p be a real number. Find the range of p for which the equation <strong className="text-ink">x² − 2(p + 1)x + (p − 1)² = 0</strong> has two distinct real roots.</p>
            </div>
            <ol className="mt-6 list-decimal space-y-4 pl-6 leading-8 text-ink-soft">
              <li><strong className="text-ink">Identify the coefficients:</strong> a = 1, b = −2(p + 1), c = (p − 1)². Keep the brackets together with the negative sign at this step, so that you do not write b wrongly as 2(p + 1).</li>
              <li><strong className="text-ink">Turn the wording into a discriminant condition:</strong> &ldquo;two distinct real roots&rdquo; means Δ &gt; 0.</li>
              <li><strong className="text-ink">Substitute and simplify line by line:</strong><br />Δ = [−2(p + 1)]² − 4(1)(p − 1)²<br />= 4(p + 1)² − 4(p − 1)²<br />= 4[(p² + 2p + 1) − (p² − 2p + 1)]<br />= 16p.</li>
              <li><strong className="text-ink">Solve the parameter inequality:</strong> 16p &gt; 0, so <strong className="text-ink">p &gt; 0</strong>. Because 16 is positive, dividing by 16 does not change the direction of the inequality.</li>
            </ol>
          </section>

          <section className="mt-12" aria-labelledby="verification">
            <h2 id="verification" className="text-2xl font-medium text-ink">Check the conclusion by substitution, not just by the last line</h2>
            <p className="mt-4 leading-8 text-ink-soft">We have obtained p &gt; 0; now take one positive number, zero and one negative number. This kind of check shows whether you have mistaken &ldquo;distinct real roots&rdquo; for &ldquo;at least one real root&rdquo;.</p>
            <div className="mt-5 overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-sm leading-7 text-ink-soft">
                <caption className="caption-top px-4 py-3 text-left text-ink-muted">Checking the conclusion Δ = 16p with three values of p</caption>
                <thead className="bg-surface-sunken text-ink">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Value of p substituted</th>
                    <th scope="col" className="px-4 py-3 font-medium">Equation and discriminant</th>
                    <th scope="col" className="px-4 py-3 font-medium">Nature of the roots</th>
                    <th scope="col" className="px-4 py-3 font-medium">Fits p &gt; 0?</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">p = 2</th>
                    <td className="px-4 py-3">x² − 6x + 1 = 0, Δ = 32</td>
                    <td className="px-4 py-3">Two distinct real roots</td>
                    <td className="px-4 py-3">Yes</td>
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">p = 0</th>
                    <td className="px-4 py-3">x² − 2x + 1 = 0, Δ = 0</td>
                    <td className="px-4 py-3">One repeated root</td>
                    <td className="px-4 py-3">No</td>
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink">p = −1</th>
                    <td className="px-4 py-3">x² + 4 = 0, Δ = −16</td>
                    <td className="px-4 py-3">No real roots</td>
                    <td className="px-4 py-3">No</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-12" aria-labelledby="mistakes">
            <h2 id="mistakes" className="text-2xl font-medium text-ink">Common ways to lose marks: each one changes the parameter range</h2>
            <ul className="mt-5 list-disc space-y-3 pl-6 leading-8 text-ink-soft">
              <li><strong className="text-ink">Dropping &ldquo;distinct&rdquo;:</strong> when the question asks for two distinct real roots, the condition is Δ &gt; 0; writing Δ ≥ 0 wrongly includes the repeated-root case in the answer.</li>
              <li><strong className="text-ink">Squaring only the 2, not the whole of b:</strong> b is −2(p + 1), so b² = [−2(p + 1)]², not −4(p + 1). Adding square brackets first reduces sign errors.</li>
              <li><strong className="text-ink">Losing the negative sign when expanding a difference of squares:</strong> when subtracting (p − 1)², every term inside the brackets is affected by the minus sign; write the brackets out in full first, then combine like terms.</li>
              <li><strong className="text-ink">Forgetting to confirm it is still a quadratic equation:</strong> if the parameter sits in a, you must also write a ≠ 0. For example, tx² − 4x + 1 = 0 becomes a linear equation when t = 0, so the conclusions about the number of roots of a quadratic cannot be used.</li>
            </ul>
          </section>

          <section className="mt-12" aria-labelledby="similar-questions">
            <h2 id="similar-questions" className="text-2xl font-medium text-ink">Two similar original questions, with solutions</h2>
            <div className="mt-5 space-y-6">
              <section className="rounded-2xl border border-line p-6" aria-labelledby="similar-one">
                <h3 id="similar-one" className="text-xl font-medium text-ink">Similar question 1: can the repeated-root condition give two parameter values?</h3>
                <p className="mt-3 leading-8 text-ink-soft"><strong className="text-ink">Question:</strong> Find the values of m for which x² + (m − 3)x + m = 0 has one repeated root.</p>
                <p className="mt-3 leading-8 text-ink-soft"><strong className="text-ink">Solution:</strong> One repeated root means Δ = 0. So (m − 3)² − 4m = 0, which simplifies to m² − 10m + 9 = 0, that is, (m − 1)(m − 9) = 0. Hence <strong className="text-ink">m = 1 or m = 9</strong>. Substituting back gives (x − 1)² = 0 and (x + 3)² = 0 respectively, so both values fit.</p>
              </section>
              <section className="rounded-2xl border border-line p-6" aria-labelledby="similar-two">
                <h3 id="similar-two" className="text-xl font-medium text-ink">Similar question 2: when the coefficient of x² also contains the parameter</h3>
                <p className="mt-3 leading-8 text-ink-soft"><strong className="text-ink">Question:</strong> Find the range of t for which tx² − 4x + 1 = 0 has two distinct real roots.</p>
                <p className="mt-3 leading-8 text-ink-soft"><strong className="text-ink">Solution:</strong> First keep its identity as a quadratic equation: t ≠ 0. Then use Δ &gt; 0: 16 − 4t &gt; 0, giving t &lt; 4. Both conditions must hold together, so the answer is <strong className="text-ink">t &lt; 4 and t ≠ 0</strong>. Although t = 0 makes 16 − 4t positive, the original expression is then no longer a quadratic equation, so it must be excluded.</p>
              </section>
            </div>
          </section>

          <section className="mt-12" aria-labelledby="related-concepts">
            <h2 id="related-concepts" className="text-2xl font-medium text-ink">Related concepts: when to use the discriminant, and when to switch tools</h2>
            <p className="mt-4 leading-8 text-ink-soft">If the question only asks about the number of roots, whether they are real, or the repeated-root condition, the discriminant is usually fastest. If it asks for the actual values of the roots, you still need factorisation, completing the square or the quadratic formula on top of Δ. Graphically, Δ &gt; 0, Δ = 0 and Δ &lt; 0 correspond to the parabola meeting the x-axis at two points, touching it, or not meeting it at all; that is another language for checking the conclusion, not another formula.</p>
          </section>

          <section className="mt-12 rounded-2xl bg-surface-sunken p-6" aria-labelledby="calculator-check">
            <h2 id="calculator-check" className="text-2xl font-medium text-ink">Use the calculator only to check, not to replace deriving the condition</h2>
            <p className="mt-4 leading-8 text-ink-soft">In the Program function of a Casio fx-50FH II or 3650P, you can store a substituted parameter value as A and calculate 16A to check the discriminant in this example; for instance, A = 2 should display 32 and A = 0 should display 0. The program output only verifies individual substituted values; it cannot replace the inequality step that derives p &gt; 0 from 16p &gt; 0. For editing and running operations on different models, follow that model&apos;s manual.</p>
          </section>

          <section className="mt-12 rounded-2xl border border-accent/30 p-6" aria-labelledby="sensei-cta">
            <h2 id="sensei-cta" className="text-2xl font-medium text-ink">Use SENSEI to check the concept first, then do the calculation yourself</h2>
            <p className="mt-3 leading-8 text-ink-soft">SENSEI is this site&apos;s AI study assistant. It only retrieves knowledge cards that have been reviewed by people; it does not generate answers by itself, and it does not mark long answers or essays. If you want to revisit the terminology first, look up the existing Maths knowledge cards; the derivation and checking for this question should still be done by you.</p>
            <Link href="/sensei" className="mt-5 inline-flex rounded-xl bg-accent-strong px-5 py-3 font-medium text-white">Open SENSEI and retrieve reviewed Maths knowledge cards</Link>
          </section>

          <section className="mt-12 rounded-2xl border border-line p-6" aria-labelledby="copyright-note">
            <h2 id="copyright-note" className="text-2xl font-medium text-ink">Copyright and question-source note</h2>
            <p className="mt-4 leading-8 text-ink-soft">© DSE Level Up 2026. Not affiliated with HKEAA. All questions are independently rewritten for educational purposes.</p>
            <p className="mt-4 leading-8 text-ink-soft">The questions on this platform are independently rewritten versions, intended to help candidates practise exam technique; they are not official questions of the Hong Kong Examinations and Assessment Authority (HKEAA). For official past papers, download them from the HKEAA website. Practice performance estimates are for reference only; final results are as announced by the HKEAA.</p>
          </section>
        </article>

        <section className="mt-12" aria-labelledby="next-learning">
          <h2 id="next-learning" className="text-2xl font-medium text-ink">Next step: choose content by where you are stuck</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <InternalLinkCard href="/dse-maths/quadratic-equations" title="Revisit the three methods for quadratic equations" description="First clarify which problems factorisation, the formula and the discriminant each suit, then come back to parameter conditions." />
            <InternalLinkCard href="/notes/math" title="Browse the Maths topic notes" description="Revisit Maths concepts and common traps by topic, to build a base for the next set of original practice." />
            <InternalLinkCard href="/subjects/math" title="Go to original Maths practice questions" description="After finishing question-bank practice, check the explanations and note whether signs, conditions or calculation steps need redoing." />
            <InternalLinkCard href="/dse-physics/motion-equations" title="Further reading: the Physics equations of motion guide" description="Compare how organising conditions in algebra is used for the relationships between physical quantities, units and equations." />
          </div>
        </section>
      </section>
        }
      />
    </>
  )
}
