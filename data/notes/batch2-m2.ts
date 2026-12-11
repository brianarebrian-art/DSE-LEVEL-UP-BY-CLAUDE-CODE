import type { StudyNote } from './types'

/**
 * M2 自學筆記升級（batch 2，原創撰寫，唔抄任何補習社／教科書／真題）。
 * 每份跟知識凝結模板 v2：學習目標、分節、速記表、原創例題、陷阱、checklist。
 * 微分法已在 showcase 完成，唔在此檔重複。
 */
export const BATCH2_M2: Record<string, Record<string, StudyNote>> = {
  m2: {
    integration: {
      subjectId: 'm2',
      topicId: 'integration',
      titleZh: '積分法',
      titleEn: 'Integration',
      conceptZh: '積分是微分的逆運算：不定積分求一族原函數，定積分則量度曲線與坐標軸之間的帶號面積。M2 要求熟練代換法與分部積分法，並能把面積、體積等幾何量寫成定積分。',
      conceptEn: 'Integration reverses differentiation: an indefinite integral gives a family of antiderivatives, while a definite integral measures signed area between a curve and an axis. In M2, substitution and integration by parts must be fluent, and areas and volumes must be set up as definite integrals.',
      mustKnowZh: ['基本公式：$\\int x^n\\,dx=\\dfrac{x^{n+1}}{n+1}+C\\ (n\\ne -1)$、$\\int\\dfrac1x\\,dx=\\ln|x|+C$、$\\int e^x\\,dx=e^x+C$、$\\int\\sin x\\,dx=-\\cos x+C$、$\\int\\cos x\\,dx=\\sin x+C$。', '代換法：見複合函數乘內層導數時設 $u=g(x)$，把 $dx$ 與上下限一併換成 $u$ 的語言，定積分換了限便不用換回 $x$。', '分部積分法：$\\int u\\,dv=uv-\\int v\\,du$，選 $u$ 時優先取求導後變簡單的因子，例如多項式乘 $e^x$、$\\sin x$ 或 $\\ln x$。', '定積分基本定理：$\\int_a^b f(x)\\,dx=F(b)-F(a)$，其中 $F$ 是 $f$ 的原函數；面積要取絕對值，曲線在軸下方的積分本身是負數。'],
      mustKnowEn: ['Basic formulae: $\\int x^n\\,dx=\\dfrac{x^{n+1}}{n+1}+C\\ (n\\ne -1)$, $\\int\\dfrac1x\\,dx=\\ln|x|+C$, $\\int e^x\\,dx=e^x+C$, $\\int\\sin x\\,dx=-\\cos x+C$, and $\\int\\cos x\\,dx=\\sin x+C$.', 'Substitution: when a composite function is multiplied by the derivative of its inner part, set $u=g(x)$ and convert $dx$ and both limits; with converted limits there is no need to return to $x$.', 'Integration by parts: $\\int u\\,dv=uv-\\int v\\,du$. Choose $u$ as the factor that becomes simpler on differentiation, as in a polynomial times $e^x$, $\\sin x$, or $\\ln x$.', 'The fundamental theorem gives $\\int_a^b f(x)\\,dx=F(b)-F(a)$ for an antiderivative $F$. Areas are positive, so take absolute values where a curve lies below the axis and its integral is negative.'],
      examTipZh: '見 $\\int x e^{x^2}\\,dx$、$\\int\\dfrac{f\'(x)}{f(x)}\\,dx$ 這類結構先想代換；見多項式乘三角或指數函數先想分部。求兩曲線之間的面積時，先解交點定上下限，再積「上減下」，並畫草圖確認哪條在上。',
      examTipEn: 'Structures such as $\\int x e^{x^2}\\,dx$ and $\\int\\dfrac{f\'(x)}{f(x)}\\,dx$ call for substitution, while a polynomial times a trigonometric or exponential function calls for parts. For the area between two curves, solve for the intersections to get the limits, integrate top minus bottom, and sketch to confirm which curve is on top.',
      commonTrapZh: '最常見錯誤是代換後忘記換上下限，卻把 $u$ 的原函數代入 $x$ 的限值。其次是不定積分漏寫 $+C$，以及把軸下方的負積分直接當作面積交出負數，例如 $\\int_0^{\\pi}\\sin x\\,dx$ 的符號與 $\\int_{\\pi}^{2\\pi}\\sin x\\,dx$ 相反，兩段面積要分開取絕對值。',
      commonTrapEn: 'A frequent error is substituting but keeping the old limits, then inserting $x$-limits into an antiderivative in $u$. Omitting $+C$ in an indefinite integral is another, as is reporting a negative integral below the axis as an area: $\\int_0^{\\pi}\\sin x\\,dx$ and $\\int_{\\pi}^{2\\pi}\\sin x\\,dx$ have opposite signs, so their areas need separate absolute values.',
      source: 'override',
      levelZh: 'M2 課題 · 基礎至進階',
      levelEn: 'M2 topic · Foundation to advanced',
      objectivesZh: ['能夠運用基本積分公式求不定積分並寫上積分常數。', '能夠按被積函數結構選用代換法或分部積分法。', '能夠用定積分計算曲線下及兩曲線之間的面積。'],
      objectivesEn: ['Be able to use the basic integral formulae and include the constant of integration.', 'Be able to choose substitution or integration by parts from the structure of the integrand.', 'Be able to use definite integrals for areas under a curve and between two curves.'],
      sectionsZh: [
        {
          heading: '1. 原函數與積分常數',
          body: '若 $F\'(x)=f(x)$，則 $F$ 是 $f$ 的一個原函數，而 $\\int f(x)\\,dx=F(x)+C$ 表示全部原函數，因為常數求導後消失。驗算積分最直接的方法是把答案求導，看是否還原被積函數；這一步能即時發現漏除係數或符號錯誤。',
        },
        {
          heading: '2. 代換與分部怎樣選',
          body: '代換法本質上是鏈式法則的逆運算，適合被積函數內含複合結構而且旁邊有內層導數的情況。分部積分法是乘積法則的逆運算，適合兩個不同類型函數相乘，而且其中一個求導後變簡單。選錯方法時新積分往往更複雜，應及早改用另一法。',
        },
        {
          heading: '3. 定積分與面積',
          body: '定積分 $\\int_a^b f(x)\\,dx$ 是帶號面積：軸上方計正、軸下方計負。若題目問幾何面積，要在函數變號處分段並取絕對值；兩曲線之間面積則積上曲線減下曲線。繞 $x$ 軸旋轉的體積用 $\\pi\\int_a^b [f(x)]^2\\,dx$，記得被積的是函數平方。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Antiderivatives and the constant',
          body: 'If $F\'(x)=f(x)$, then $F$ is an antiderivative of $f$, and $\\int f(x)\\,dx=F(x)+C$ describes all of them because constants vanish on differentiation. The quickest check of an integral is to differentiate the answer and confirm that the integrand returns; this exposes missing factors and sign errors at once.',
        },
        {
          heading: '2. Choosing substitution or parts',
          body: 'Substitution reverses the chain rule and suits a composite structure accompanied by the derivative of its inner part. Integration by parts reverses the product rule and suits a product of different types where one factor simplifies on differentiation. If the new integral looks harder, switch methods early.',
        },
        {
          heading: '3. Definite integrals and area',
          body: 'The definite integral $\\int_a^b f(x)\\,dx$ is signed area: positive above the axis and negative below it. For geometric area, split at sign changes and take absolute values; between two curves, integrate the upper curve minus the lower. A volume of revolution about the x-axis uses $\\pi\\int_a^b [f(x)]^2\\,dx$, with the function squared.',
        },
      ],
      quickRefZh: [
        {
          term: '冪函數積分',
          detail: '$\\int x^n\\,dx=\\dfrac{x^{n+1}}{n+1}+C\\ (n\\ne -1)$',
        },
        {
          term: '分部積分',
          detail: '$\\int u\\,dv=uv-\\int v\\,du$',
        },
        {
          term: '定積分',
          detail: '$\\int_a^b f(x)\\,dx=F(b)-F(a)$',
        },
        {
          term: '旋轉體體積',
          detail: '$V=\\pi\\int_a^b [f(x)]^2\\,dx$（繞 $x$ 軸）',
        },
      ],
      quickRefEn: [
        {
          term: 'Power rule',
          detail: '$\\int x^n\\,dx=\\dfrac{x^{n+1}}{n+1}+C\\ (n\\ne -1)$',
        },
        {
          term: 'Integration by parts',
          detail: '$\\int u\\,dv=uv-\\int v\\,du$',
        },
        {
          term: 'Definite integral',
          detail: '$\\int_a^b f(x)\\,dx=F(b)-F(a)$',
        },
        {
          term: 'Volume of revolution',
          detail: '$V=\\pi\\int_a^b [f(x)]^2\\,dx$ about the x-axis',
        },
      ],
      workedExampleZh: {
        question: '求 $\\int_0^2 (3x^2+2x)\\,dx$。',
        steps: ['逐項積分：$\\int (3x^2+2x)\\,dx=x^3+x^2+C$。', '代入上下限：$\\left[x^3+x^2\\right]_0^2=(8+4)-(0+0)$。', '化簡得 $12$，即曲線在 $0\\le x\\le 2$ 下方的面積是 12 平方單位。'],
        answer: '$\\int_0^2 (3x^2+2x)\\,dx=12$。',
      },
      workedExampleEn: {
        question: 'Evaluate $\\int_0^2 (3x^2+2x)\\,dx$.',
        steps: ['Integrate term by term: $\\int (3x^2+2x)\\,dx=x^3+x^2+C$.', 'Insert the limits: $\\left[x^3+x^2\\right]_0^2=(8+4)-(0+0)$.', 'This simplifies to $12$, the area under the curve for $0\\le x\\le 2$ in square units.'],
        answer: '$\\int_0^2 (3x^2+2x)\\,dx=12$.',
      },
      checklistZh: ['我能夠寫出基本積分公式並記得加 $C$。', '我能夠判斷用代換法還是分部積分法。', '我能夠在代換時同步轉換上下限。', '我能夠分清帶號積分與幾何面積。'],
      checklistEn: ['I can state the basic integral formulae and remember to add $C$.', 'I can decide between substitution and integration by parts.', 'I can convert the limits when substituting in a definite integral.', 'I can distinguish signed integrals from geometric areas.'],
    },
    limits: {
      subjectId: 'm2',
      topicId: 'limits',
      titleZh: '極限',
      titleEn: 'Limits',
      conceptZh: '極限描述函數在某點附近趨近的數值，不要求函數在該點有定義。當 $x\\to\\infty$ 時，極限則描述函數的長遠走勢，是理解連續性、導數定義與漸近線的基礎。',
      conceptEn: 'A limit describes the value a function approaches near a point, whether or not the function is defined there. As $x\\to\\infty$, a limit describes long-term behaviour, and limits underpin continuity, the definition of the derivative, and asymptotes.',
      mustKnowZh: ['極限運算法則：和、差、積、商的極限等於各極限的和、差、積、商，前提是各極限存在且商的分母極限不等於零。', '$\\dfrac00$ 型要先化簡：因式分解約去公因子、有理化分子或分母，或用已知極限 $\\lim_{x\\to 0}\\dfrac{\\sin x}{x}=1$（$x$ 以弧度計）。', '當 $x\\to\\infty$ 時，$\\dfrac1{x^n}\\to 0\\ (n>0)$；有理函數比較分子分母最高次項，次數相同時極限是首項係數之比。', '左右極限都存在且相等，雙側極限才存在；函數在該點連續還要求函數值等於極限值。'],
      mustKnowEn: ['Limit laws: the limit of a sum, difference, product, or quotient equals the corresponding combination of the limits, provided those limits exist and, for a quotient, the denominator limit is non-zero.', 'For a $\\dfrac00$ form, simplify first: factorise and cancel, rationalise, or use the standard limit $\\lim_{x\\to 0}\\dfrac{\\sin x}{x}=1$ with $x$ in radians.', 'As $x\\to\\infty$, $\\dfrac1{x^n}\\to 0$ for $n>0$. For a rational function compare the highest-degree terms; with equal degrees the limit is the ratio of the leading coefficients.', 'A two-sided limit exists only when both one-sided limits exist and are equal. Continuity at a point additionally requires the function value to equal the limit.'],
      examTipZh: '先直接代入：若得確定數值便是答案；若得 $\\dfrac00$ 才化簡，化簡後再代入。三角極限題先把式子湊成 $\\dfrac{\\sin(\\text{某式})}{\\text{同一式}}$ 的形狀，並確認角度用弧度；無窮極限則分子分母同除以最高次冪。',
      examTipEn: 'Substitute first: a definite value is the answer, and only a $\\dfrac00$ form needs simplification before substituting again. In trigonometric limits, reshape the expression into $\\dfrac{\\sin(\\text{expression})}{\\text{same expression}}$ and keep angles in radians; at infinity, divide numerator and denominator by the highest power.',
      commonTrapZh: '把 $\\lim_{x\\to 2}\\dfrac{x^2-4}{x-2}$ 直接代入寫成「無定義，所以極限不存在」是典型錯誤：約去 $(x-2)$ 後極限是 4，函數在 $x=2$ 無定義並不影響極限。另一個陷阱是用度數計算 $\\lim_{x\\to 0}\\dfrac{\\sin x}{x}$，該已知極限只在弧度制成立。',
      commonTrapEn: 'Substituting into $\\lim_{x\\to 2}\\dfrac{x^2-4}{x-2}$ and declaring that no limit exists because the function is undefined there is a classic error: cancelling $(x-2)$ shows the limit is 4. Using degrees in $\\lim_{x\\to 0}\\dfrac{\\sin x}{x}$ is another trap, since that standard limit holds only in radians.',
      source: 'override',
      levelZh: 'M2 課題 · 基礎至進階',
      levelEn: 'M2 topic · Foundation to advanced',
      objectivesZh: ['能夠用極限運算法則計算簡單極限。', '能夠處理 $\\dfrac00$ 型的因式分解、有理化與三角極限。', '能夠求 $x\\to\\infty$ 時有理函數的極限並判斷連續性。'],
      objectivesEn: ['Be able to evaluate simple limits with the limit laws.', 'Be able to handle $\\dfrac00$ forms by factorising, rationalising, and using trigonometric limits.', 'Be able to find limits of rational functions as $x\\to\\infty$ and test continuity.'],
      sectionsZh: [
        {
          heading: '1. 趨近不等於到達',
          body: '極限只看 $x$ 在目標點附近（但不等於該點）時函數值的走勢，所以函數在該點可以無定義，或定義為另一個值。圖像上一個「洞」不妨礙極限存在；只有左右兩邊趨向不同數值，或數值無界地增大，極限才不存在。',
        },
        {
          heading: '2. 化簡 $\\dfrac00$ 型',
          body: '代入得到 $\\dfrac00$ 只表示要先化簡，不表示答案是 0 或 1。因式分解約去令分母為零的因子後，剩下的式子在該點連續，可直接代入；含根號時乘共軛式有理化；含正弦時湊出 $\\dfrac{\\sin u}{u}$ 並確保 $u\\to 0$。',
        },
        {
          heading: '3. 無窮遠與漸近線',
          body: '當 $x\\to\\infty$，多項式由最高次項主導。分子分母同除以分母最高次冪後，含 $\\dfrac1x$ 的項全部趨向零，極限便一目了然。若 $\\lim_{x\\to\\infty}f(x)=L$，直線 $y=L$ 是水平漸近線；分母趨向零而分子不趨向零時，則出現鉛垂漸近線。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Approaching is not arriving',
          body: 'A limit depends only on values near the target point, not at it, so the function may be undefined there or defined differently. A hole in the graph does not prevent a limit; the limit fails only when the two sides approach different values or the values grow without bound.',
        },
        {
          heading: '2. Simplifying $\\dfrac00$ forms',
          body: 'Getting $\\dfrac00$ on substitution means simplify first, not that the answer is 0 or 1. Cancelling the factor that makes the denominator zero leaves an expression continuous at the point, ready for substitution. Rationalise when roots appear, and reshape sine expressions into $\\dfrac{\\sin u}{u}$ with $u\\to 0$.',
        },
        {
          heading: '3. Infinity and asymptotes',
          body: 'As $x\\to\\infty$, the highest-degree term dominates a polynomial. Dividing numerator and denominator by the highest power in the denominator sends every $\\dfrac1x$ term to zero and reveals the limit. If $\\lim_{x\\to\\infty}f(x)=L$, the line $y=L$ is a horizontal asymptote; a denominator tending to zero with a non-zero numerator gives a vertical asymptote.',
        },
      ],
      quickRefZh: [
        {
          term: '正弦極限',
          detail: '$\\lim_{x\\to 0}\\dfrac{\\sin x}{x}=1$（弧度）',
        },
        {
          term: '倒數冪極限',
          detail: '$\\lim_{x\\to\\infty}\\dfrac1{x^n}=0\\ (n>0)$',
        },
        {
          term: '連續條件',
          detail: '$\\lim_{x\\to a}f(x)=f(a)$',
        },
        {
          term: '水平漸近線',
          detail: '$\\lim_{x\\to\\infty}f(x)=L$ 則 $y=L$ 為漸近線',
        },
      ],
      quickRefEn: [
        {
          term: 'Sine limit',
          detail: '$\\lim_{x\\to 0}\\dfrac{\\sin x}{x}=1$ in radians',
        },
        {
          term: 'Reciprocal powers',
          detail: '$\\lim_{x\\to\\infty}\\dfrac1{x^n}=0$ for $n>0$',
        },
        {
          term: 'Continuity',
          detail: '$\\lim_{x\\to a}f(x)=f(a)$',
        },
        {
          term: 'Horizontal asymptote',
          detail: '$y=L$ when $\\lim_{x\\to\\infty}f(x)=L$',
        },
      ],
      workedExampleZh: {
        question: '求 $\\lim_{x\\to 2}\\dfrac{x^2-4}{x-2}$。',
        steps: ['直接代入得 $\\dfrac00$ 型，先因式分解分子：$x^2-4=(x-2)(x+2)$。', '當 $x\\ne 2$ 時約去 $(x-2)$，式子化簡為 $x+2$。', '代入 $x=2$ 得極限 $2+2=4$。'],
        answer: '$\\lim_{x\\to 2}\\dfrac{x^2-4}{x-2}=4$。',
      },
      workedExampleEn: {
        question: 'Evaluate $\\lim_{x\\to 2}\\dfrac{x^2-4}{x-2}$.',
        steps: ['Direct substitution gives a $\\dfrac00$ form, so factorise the numerator: $x^2-4=(x-2)(x+2)$.', 'For $x\\ne 2$, cancel $(x-2)$ to simplify the expression to $x+2$.', 'Substituting $x=2$ gives the limit $2+2=4$.'],
        answer: '$\\lim_{x\\to 2}\\dfrac{x^2-4}{x-2}=4$.',
      },
      checklistZh: ['我能夠先代入判斷極限是否為 $\\dfrac00$ 型。', '我能夠用因式分解或有理化化簡後再代入。', '我能夠正確使用 $\\lim_{x\\to 0}\\dfrac{\\sin x}{x}=1$ 並用弧度。', '我能夠求無窮極限並寫出水平漸近線。'],
      checklistEn: ['I can substitute first to check for a $\\dfrac00$ form.', 'I can factorise or rationalise before substituting again.', 'I can use $\\lim_{x\\to 0}\\dfrac{\\sin x}{x}=1$ correctly in radians.', 'I can evaluate limits at infinity and state horizontal asymptotes.'],
    },
    matrices: {
      subjectId: 'm2',
      topicId: 'matrices',
      titleZh: '矩陣與行列式',
      titleEn: 'Matrices & Determinants',
      conceptZh: '矩陣把數按行列排列，可表示線性變換或方程組的係數。行列式是方陣的一個數值，判斷矩陣是否可逆；逆矩陣則像倒數一樣，用來解矩陣方程。',
      conceptEn: 'A matrix arranges numbers in rows and columns and can represent a linear transformation or the coefficients of a system. The determinant of a square matrix is a single number that decides invertibility, and the inverse matrix acts like a reciprocal for solving matrix equations.',
      mustKnowZh: ['矩陣乘法：$AB$ 的第 $i$ 行第 $j$ 列元素等於 $A$ 第 $i$ 行與 $B$ 第 $j$ 列對應元素乘積之和；一般 $AB\\ne BA$，相乘前先核對維數。', '二階行列式 $\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc$；三階可用餘因子展開，並留意正負號棋盤格 $+,-,+$ 的排列。', '方陣可逆當且僅當行列式不等於零；二階逆矩陣 $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}^{-1}=\\dfrac1{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}$。', '單位矩陣 $I$ 滿足 $AI=IA=A$，逆矩陣滿足 $AA^{-1}=A^{-1}A=I$；$(AB)^{-1}=B^{-1}A^{-1}$，次序要倒轉。'],
      mustKnowEn: ['Matrix multiplication: the entry in row $i$, column $j$ of $AB$ is the sum of products of row $i$ of $A$ with column $j$ of $B$. In general $AB\\ne BA$, so check dimensions before multiplying.', 'A $2\\times2$ determinant is $\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc$. A $3\\times3$ determinant can be expanded by cofactors, watching the $+,-,+$ checkerboard of signs.', 'A square matrix is invertible exactly when its determinant is non-zero. For $2\\times2$, $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}^{-1}=\\dfrac1{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}$.', 'The identity matrix satisfies $AI=IA=A$, and an inverse satisfies $AA^{-1}=A^{-1}A=I$. Also $(AB)^{-1}=B^{-1}A^{-1}$, with the order reversed.'],
      examTipZh: '求逆矩陣前先計行列式：若為零便要說明不可逆，不要硬套公式。解 $AX=B$ 時在左邊同乘 $A^{-1}$ 得 $X=A^{-1}B$，乘的次序不可交換；三階行列式選零元素最多的一行或一列展開可減少運算。',
      examTipEn: 'Compute the determinant before finding an inverse: if it is zero, state that no inverse exists instead of forcing the formula. To solve $AX=B$, multiply on the left by $A^{-1}$ to get $X=A^{-1}B$ without swapping the order. For a $3\\times3$ determinant, expand along the row or column with the most zeros.',
      commonTrapZh: '二階逆矩陣公式中主對角元素互換、副對角元素變號，次序寫反是常見錯誤，例如 $\\begin{pmatrix}2&1\\\\1&3\\end{pmatrix}^{-1}$ 應是 $\\dfrac15\\begin{pmatrix}3&-1\\\\-1&2\\end{pmatrix}$ 而非 $\\dfrac15\\begin{pmatrix}2&-1\\\\-1&3\\end{pmatrix}$。另一個陷阱是假設 $AB=BA$，矩陣乘法一般不可交換。',
      commonTrapEn: 'In the $2\\times2$ inverse formula the main diagonal entries swap and the off-diagonal entries change sign; reversing this is a common error. For example, $\\begin{pmatrix}2&1\\\\1&3\\end{pmatrix}^{-1}=\\dfrac15\\begin{pmatrix}3&-1\\\\-1&2\\end{pmatrix}$, not $\\dfrac15\\begin{pmatrix}2&-1\\\\-1&3\\end{pmatrix}$. Assuming $AB=BA$ is another trap, since matrix multiplication is generally not commutative.',
      source: 'override',
      levelZh: 'M2 課題 · 基礎至進階',
      levelEn: 'M2 topic · Foundation to advanced',
      objectivesZh: ['能夠進行矩陣加法、純量乘法與矩陣乘法並核對維數。', '能夠計算二階與三階行列式。', '能夠判斷方陣是否可逆並求二階逆矩陣。'],
      objectivesEn: ['Be able to add matrices, multiply by scalars, and multiply matrices with dimension checks.', 'Be able to evaluate $2\\times2$ and $3\\times3$ determinants.', 'Be able to test invertibility and find the inverse of a $2\\times2$ matrix.'],
      sectionsZh: [
        {
          heading: '1. 矩陣運算與維數',
          body: '同維數矩陣才能相加或相減，對應元素逐個運算；純量乘法把每個元素同乘該數。矩陣乘法要求左矩陣的列數等於右矩陣的行數，結果維數由左矩陣行數與右矩陣列數決定。由於運算定義不對稱，$AB$ 與 $BA$ 可以維數不同，即使同維數也未必相等。',
        },
        {
          heading: '2. 行列式量度甚麼',
          body: '二階行列式 $ad-bc$ 是矩陣把單位正方形變換後平行四邊形的帶號面積，絕對值是面積放大倍數。行列式為零表示變換把平面壓成直線或一點，資訊遺失，因此不可逆。三階行列式可用餘因子展開化為二階行列式，符號按棋盤格交替。',
        },
        {
          heading: '3. 逆矩陣與矩陣方程',
          body: '逆矩陣 $A^{-1}$ 把 $A$ 的變換逆轉，滿足 $AA^{-1}=I$。解 $AX=B$ 時兩邊左乘 $A^{-1}$，得 $X=A^{-1}B$；若方程是 $XA=B$，則右乘 $A^{-1}$ 得 $X=BA^{-1}$。求得逆矩陣後可用 $AA^{-1}$ 是否等於 $I$ 快速驗算。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Operations and dimensions',
          body: 'Matrices of the same size can be added or subtracted entry by entry, and scalar multiplication multiplies every entry. A product requires the number of columns of the left matrix to equal the number of rows of the right one, and the result takes its rows from the left and columns from the right. Because the definition is not symmetric, $AB$ and $BA$ may differ in size and need not be equal even when both exist.',
        },
        {
          heading: '2. What the determinant measures',
          body: 'The $2\\times2$ determinant $ad-bc$ is the signed area of the parallelogram that the unit square becomes under the transformation, so its absolute value is the area scale factor. A zero determinant means the plane is flattened onto a line or a point, information is lost, and no inverse exists. A $3\\times3$ determinant expands by cofactors into $2\\times2$ determinants with alternating signs.',
        },
        {
          heading: '3. Inverses and matrix equations',
          body: 'The inverse $A^{-1}$ undoes the transformation $A$ and satisfies $AA^{-1}=I$. Solving $AX=B$ means multiplying on the left by $A^{-1}$ to get $X=A^{-1}B$; for $XA=B$, multiply on the right to get $X=BA^{-1}$. Checking that $AA^{-1}=I$ verifies an inverse quickly.',
        },
      ],
      quickRefZh: [
        {
          term: '二階行列式',
          detail: '$\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc$',
        },
        {
          term: '二階逆矩陣',
          detail: '$\\dfrac1{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}$',
        },
        {
          term: '可逆條件',
          detail: '$\\det A\\ne 0$',
        },
        {
          term: '乘積的逆',
          detail: '$(AB)^{-1}=B^{-1}A^{-1}$',
        },
      ],
      quickRefEn: [
        {
          term: 'Determinant ($2\\times2$)',
          detail: '$\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc$',
        },
        {
          term: 'Inverse ($2\\times2$)',
          detail: '$\\dfrac1{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}$',
        },
        {
          term: 'Invertibility',
          detail: '$\\det A\\ne 0$',
        },
        {
          term: 'Inverse of a product',
          detail: '$(AB)^{-1}=B^{-1}A^{-1}$',
        },
      ],
      workedExampleZh: {
        question: '設 $A=\\begin{pmatrix}2&1\\\\1&3\\end{pmatrix}$。求 $\\det A$ 及 $A^{-1}$。',
        steps: ['行列式 $\\det A=2\\times3-1\\times1=5\\ne0$，所以 $A$ 可逆。', '主對角元素互換、副對角元素變號，再除以行列式：$A^{-1}=\\dfrac15\\begin{pmatrix}3&-1\\\\-1&2\\end{pmatrix}$。', '驗算 $AA^{-1}=\\dfrac15\\begin{pmatrix}5&0\\\\0&5\\end{pmatrix}=I$，正確。'],
        answer: '$\\det A=5$，$A^{-1}=\\dfrac15\\begin{pmatrix}3&-1\\\\-1&2\\end{pmatrix}$。',
      },
      workedExampleEn: {
        question: 'Let $A=\\begin{pmatrix}2&1\\\\1&3\\end{pmatrix}$. Find $\\det A$ and $A^{-1}$.',
        steps: ['The determinant is $\\det A=2\\times3-1\\times1=5\\ne0$, so $A$ is invertible.', 'Swap the main diagonal, change the signs off the diagonal, and divide by the determinant: $A^{-1}=\\dfrac15\\begin{pmatrix}3&-1\\\\-1&2\\end{pmatrix}$.', 'Check: $AA^{-1}=\\dfrac15\\begin{pmatrix}5&0\\\\0&5\\end{pmatrix}=I$, as required.'],
        answer: '$\\det A=5$ and $A^{-1}=\\dfrac15\\begin{pmatrix}3&-1\\\\-1&2\\end{pmatrix}$.',
      },
      checklistZh: ['我能夠核對維數後才做矩陣乘法。', '我能夠計算二階與三階行列式。', '我能夠由行列式判斷矩陣是否可逆。', '我能夠寫出二階逆矩陣並用 $AA^{-1}=I$ 驗算。'],
      checklistEn: ['I can check dimensions before multiplying matrices.', 'I can evaluate $2\\times2$ and $3\\times3$ determinants.', 'I can use the determinant to test invertibility.', 'I can write a $2\\times2$ inverse and verify it with $AA^{-1}=I$.'],
    },
    vectors: {
      subjectId: 'm2',
      topicId: 'vectors',
      titleZh: '向量',
      titleEn: 'Vectors',
      conceptZh: '向量同時有大小和方向，可用坐標分量表示並逐分量運算。純量積把兩個向量變成一個數，用來求夾角、判斷垂直和計算投影，是平面幾何代數化的核心工具。',
      conceptEn: 'A vector has both magnitude and direction and can be handled component by component in coordinates. The scalar product turns two vectors into a single number used for angles, perpendicularity, and projections, making it the core tool for algebraising plane geometry.',
      mustKnowZh: ['向量 $\\mathbf{a}=\\begin{pmatrix}x\\\\y\\end{pmatrix}$ 的大小 $|\\mathbf{a}|=\\sqrt{x^2+y^2}$；單位向量是 $\\dfrac{\\mathbf{a}}{|\\mathbf{a}|}$，方向相同而大小為 1。', '純量積兩種計法：$\\mathbf{a}\\cdot\\mathbf{b}=|\\mathbf{a}||\\mathbf{b}|\\cos\\theta=x_1x_2+y_1y_2$，其中 $\\theta$ 是兩向量夾角，介乎 $0^\\circ$ 與 $180^\\circ$。', '兩非零向量垂直當且僅當 $\\mathbf{a}\\cdot\\mathbf{b}=0$；平行當且僅當一個是另一個的純量倍數，即分量成比例。', '分點公式：$P$ 在 $AB$ 上且 $AP:PB=m:n$ 時，位置向量 $\\mathbf{p}=\\dfrac{n\\mathbf{a}+m\\mathbf{b}}{m+n}$，權重與距離成反比。'],
      mustKnowEn: ['For $\\mathbf{a}=\\begin{pmatrix}x\\\\y\\end{pmatrix}$, the magnitude is $|\\mathbf{a}|=\\sqrt{x^2+y^2}$, and the unit vector $\\dfrac{\\mathbf{a}}{|\\mathbf{a}|}$ has the same direction with magnitude 1.', 'The scalar product has two forms: $\\mathbf{a}\\cdot\\mathbf{b}=|\\mathbf{a}||\\mathbf{b}|\\cos\\theta=x_1x_2+y_1y_2$, where $\\theta$ is the angle between the vectors, between $0^\\circ$ and $180^\\circ$.', 'Two non-zero vectors are perpendicular exactly when $\\mathbf{a}\\cdot\\mathbf{b}=0$, and parallel exactly when one is a scalar multiple of the other, so their components are proportional.', 'Section formula: if $P$ lies on $AB$ with $AP:PB=m:n$, its position vector is $\\mathbf{p}=\\dfrac{n\\mathbf{a}+m\\mathbf{b}}{m+n}$, with weights inversely proportional to the distances.'],
      examTipZh: '幾何證明題先選原點，把各點寫成位置向量，再用純量積為零證垂直、用倍數關係證平行或共線。求夾角時先計純量積和兩邊大小，再用 $\\cos\\theta=\\dfrac{\\mathbf{a}\\cdot\\mathbf{b}}{|\\mathbf{a}||\\mathbf{b}|}$，答案留意鈍角時餘弦為負。',
      examTipEn: 'In geometry proofs, choose an origin, write points as position vectors, then use a zero scalar product for perpendicularity and scalar multiples for parallelism or collinearity. For an angle, compute the scalar product and both magnitudes, then use $\\cos\\theta=\\dfrac{\\mathbf{a}\\cdot\\mathbf{b}}{|\\mathbf{a}||\\mathbf{b}|}$, remembering that an obtuse angle gives a negative cosine.',
      commonTrapZh: '把純量積寫成向量是常見錯誤：$\\mathbf{a}\\cdot\\mathbf{b}$ 是純量，沒有方向。另一個陷阱是分點公式權重寫反，例如 $AP:PB=1:2$ 時 $\\mathbf{p}=\\dfrac{2\\mathbf{a}+1\\mathbf{b}}{3}$，靠近 $A$ 所以 $\\mathbf{a}$ 的權重較大，寫成 $\\dfrac{\\mathbf{a}+2\\mathbf{b}}{3}$ 便錯。',
      commonTrapEn: 'Writing the scalar product as a vector is a common error: $\\mathbf{a}\\cdot\\mathbf{b}$ is a scalar with no direction. Reversing the weights in the section formula is another trap: when $AP:PB=1:2$, $\\mathbf{p}=\\dfrac{2\\mathbf{a}+1\\mathbf{b}}{3}$ because $P$ is nearer $A$, so $\\mathbf{a}$ carries the larger weight; $\\dfrac{\\mathbf{a}+2\\mathbf{b}}{3}$ is wrong.',
      source: 'override',
      levelZh: 'M2 課題 · 基礎至進階',
      levelEn: 'M2 topic · Foundation to advanced',
      objectivesZh: ['能夠計算向量的大小、單位向量與線性組合。', '能夠用純量積求夾角並判斷垂直。', '能夠用位置向量與分點公式處理共線和比例問題。'],
      objectivesEn: ['Be able to find magnitudes, unit vectors, and linear combinations of vectors.', 'Be able to use the scalar product to find angles and test perpendicularity.', 'Be able to use position vectors and the section formula for collinearity and ratio problems.'],
      sectionsZh: [
        {
          heading: '1. 分量、大小與方向',
          body: '把向量寫成分量後，加減和純量乘法都逐分量進行，幾何上對應平行四邊形法則與伸縮。大小由畢氏定理給出；除以大小便得到同方向的單位向量。兩向量平行時分量成同一比例，比例為負表示方向相反。',
        },
        {
          heading: '2. 純量積連繫角度',
          body: '純量積同時有坐標式 $x_1x_2+y_1y_2$ 和幾何式 $|\\mathbf{a}||\\mathbf{b}|\\cos\\theta$，兩式相等便能由分量求夾角。純量積為正表示夾角是銳角，為負表示鈍角，為零表示垂直。投影長度是 $\\dfrac{\\mathbf{a}\\cdot\\mathbf{b}}{|\\mathbf{b}|}$，即 $\\mathbf{a}$ 在 $\\mathbf{b}$ 方向上的分量。',
        },
        {
          heading: '3. 位置向量做幾何',
          body: '選定原點後，每點對應一個位置向量，$\\overrightarrow{AB}=\\mathbf{b}-\\mathbf{a}$。中點是兩位置向量的平均，分點按比例加權平均。證三點共線可證其中兩段向量成倍數；證四邊形是平行四邊形可證對邊向量相等。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Components, magnitude, and direction',
          body: 'Once a vector is written in components, addition, subtraction, and scalar multiplication act component by component, matching the parallelogram law and stretching geometrically. The magnitude comes from the Pythagorean theorem, and dividing by it gives a unit vector in the same direction. Parallel vectors have components in a common ratio, negative when the directions oppose.',
        },
        {
          heading: '2. The scalar product and angles',
          body: 'The scalar product has a coordinate form $x_1x_2+y_1y_2$ and a geometric form $|\\mathbf{a}||\\mathbf{b}|\\cos\\theta$; equating them gives the angle from components. A positive product means an acute angle, a negative one an obtuse angle, and zero means perpendicular. The projection length $\\dfrac{\\mathbf{a}\\cdot\\mathbf{b}}{|\\mathbf{b}|}$ is the component of $\\mathbf{a}$ along $\\mathbf{b}$.',
        },
        {
          heading: '3. Geometry with position vectors',
          body: 'After choosing an origin, each point has a position vector and $\\overrightarrow{AB}=\\mathbf{b}-\\mathbf{a}$. A midpoint is the average of two position vectors, and a dividing point is a weighted average. Collinearity follows when two of the joining vectors are scalar multiples, and a quadrilateral is a parallelogram when opposite side vectors are equal.',
        },
      ],
      quickRefZh: [
        {
          term: '大小',
          detail: '$|\\mathbf{a}|=\\sqrt{x^2+y^2}$',
        },
        {
          term: '純量積',
          detail: '$\\mathbf{a}\\cdot\\mathbf{b}=x_1x_2+y_1y_2=|\\mathbf{a}||\\mathbf{b}|\\cos\\theta$',
        },
        {
          term: '垂直條件',
          detail: '$\\mathbf{a}\\cdot\\mathbf{b}=0$',
        },
        {
          term: '分點公式',
          detail: '$AP:PB=m:n$ 則 $\\mathbf{p}=\\dfrac{n\\mathbf{a}+m\\mathbf{b}}{m+n}$',
        },
      ],
      quickRefEn: [
        {
          term: 'Magnitude',
          detail: '$|\\mathbf{a}|=\\sqrt{x^2+y^2}$',
        },
        {
          term: 'Scalar product',
          detail: '$\\mathbf{a}\\cdot\\mathbf{b}=x_1x_2+y_1y_2=|\\mathbf{a}||\\mathbf{b}|\\cos\\theta$',
        },
        {
          term: 'Perpendicularity',
          detail: '$\\mathbf{a}\\cdot\\mathbf{b}=0$',
        },
        {
          term: 'Section formula',
          detail: '$\\mathbf{p}=\\dfrac{n\\mathbf{a}+m\\mathbf{b}}{m+n}$ when $AP:PB=m:n$',
        },
      ],
      workedExampleZh: {
        question: '設 $\\mathbf{a}=\\begin{pmatrix}3\\\\4\\end{pmatrix}$，$\\mathbf{b}=\\begin{pmatrix}1\\\\-2\\end{pmatrix}$。求 $\\mathbf{a}\\cdot\\mathbf{b}$ 及兩向量的夾角（準確至一位小數）。',
        steps: ['純量積 $\\mathbf{a}\\cdot\\mathbf{b}=3\\times1+4\\times(-2)=-5$。', '大小 $|\\mathbf{a}|=\\sqrt{3^2+4^2}=5$，$|\\mathbf{b}|=\\sqrt{1^2+(-2)^2}=\\sqrt5$。', '$\\cos\\theta=\\dfrac{-5}{5\\sqrt5}=-\\dfrac1{\\sqrt5}$，所以 $\\theta=\\cos^{-1}\\left(-\\dfrac1{\\sqrt5}\\right)\\approx116.6^\\circ$。'],
        answer: '$\\mathbf{a}\\cdot\\mathbf{b}=-5$，夾角約為 $116.6^\\circ$。',
      },
      workedExampleEn: {
        question: 'Let $\\mathbf{a}=\\begin{pmatrix}3\\\\4\\end{pmatrix}$ and $\\mathbf{b}=\\begin{pmatrix}1\\\\-2\\end{pmatrix}$. Find $\\mathbf{a}\\cdot\\mathbf{b}$ and the angle between the vectors, correct to one decimal place.',
        steps: ['The scalar product is $\\mathbf{a}\\cdot\\mathbf{b}=3\\times1+4\\times(-2)=-5$.', 'The magnitudes are $|\\mathbf{a}|=\\sqrt{3^2+4^2}=5$ and $|\\mathbf{b}|=\\sqrt{1^2+(-2)^2}=\\sqrt5$.', 'Hence $\\cos\\theta=\\dfrac{-5}{5\\sqrt5}=-\\dfrac1{\\sqrt5}$, so $\\theta=\\cos^{-1}\\left(-\\dfrac1{\\sqrt5}\\right)\\approx116.6^\\circ$.'],
        answer: '$\\mathbf{a}\\cdot\\mathbf{b}=-5$ and the angle is about $116.6^\\circ$.',
      },
      checklistZh: ['我能夠計算向量的大小與單位向量。', '我能夠用兩種形式計算純量積。', '我能夠由純量積正負判斷夾角是銳角、直角還是鈍角。', '我能夠正確使用分點公式的權重。'],
      checklistEn: ['I can find the magnitude and unit vector of a vector.', 'I can compute the scalar product in both forms.', 'I can read acute, right, and obtuse angles from the sign of the scalar product.', 'I can apply the weights in the section formula correctly.'],
    },
    mathematical_induction: {
      subjectId: 'm2',
      topicId: 'mathematical_induction',
      titleZh: '數學歸納法',
      titleEn: 'Mathematical Induction',
      conceptZh: '數學歸納法證明一個關於正整數 $n$ 的命題對所有 $n$ 成立，方法像推骨牌：先證第一塊倒下，再證任何一塊倒下都會推倒下一塊。本課題集中用它證明有限序列求和的公式。',
      conceptEn: 'Mathematical induction proves a statement about a positive integer $n$ for every $n$, like toppling dominoes: show the first falls, then show that any falling domino topples the next. This topic focuses on proving formulae for sums of finite sequences.',
      mustKnowZh: ['三步結構：驗證 $n=1$（或題目指定的起始值）成立；假設 $n=k$ 時成立；在此假設下證明 $n=k+1$ 時成立，最後下結論。', '求和公式的歸納步：$n=k+1$ 的左邊等於 $n=k$ 的左邊加上第 $(k+1)$ 項，先用歸納假設換走前 $k$ 項之和，再因式分解成目標公式。', '歸納假設必須在證明中實際使用；若推導完全沒有用到假設，通常代表步驟出錯或命題寫錯。', '結論句要寫明：由歸納法，命題對所有正整數 $n$ 成立；起始值不是 1 時，結論範圍要相應改寫。'],
      mustKnowEn: ['The three-step structure: verify the statement for $n=1$ (or the given starting value); assume it holds for $n=k$; prove it for $n=k+1$ using that assumption; then state the conclusion.', 'Inductive step for sums: the left side for $n=k+1$ equals the left side for $n=k$ plus the $(k+1)$-th term. Replace the sum of the first $k$ terms using the induction hypothesis, then factorise into the target formula.', 'The induction hypothesis must actually be used. A proof that never uses it usually signals a mistake in the working or in the statement.', 'The concluding sentence states that, by induction, the statement holds for all positive integers $n$; adjust the range when the starting value is not 1.'],
      examTipZh: '動筆前先把 $n=k+1$ 時右邊的目標式寫出來，推導時朝該形狀因式分解。左邊多出的第 $(k+1)$ 項要把公式中的 $n$ 換成 $k+1$，不要照抄第 $k$ 項；每步寫清「由歸納假設」用在哪一行。',
      examTipEn: 'Write down the target right-hand side for $n=k+1$ before starting, and factorise towards that shape. The extra $(k+1)$-th term comes from replacing $n$ by $k+1$ in the general term, not by copying the $k$-th term. Mark clearly which line uses the induction hypothesis.',
      commonTrapZh: '只驗證 $n=1,2,3$ 便宣稱對所有 $n$ 成立是典型錯誤，那只是舉例，不是證明。另一個陷阱是歸納步中假設了要證的 $n=k+1$ 結論再倒推，或加上第 $k$ 項而非第 $(k+1)$ 項，令因式分解永遠湊不回目標式。',
      commonTrapEn: 'Checking $n=1,2,3$ and then claiming the result for all $n$ is a classic error: examples are not a proof. Assuming the $n=k+1$ conclusion and working backwards is another trap, as is adding the $k$-th term instead of the $(k+1)$-th, which makes the factorisation miss the target formula.',
      source: 'override',
      levelZh: 'M2 課題 · 基礎至進階',
      levelEn: 'M2 topic · Foundation to advanced',
      objectivesZh: ['能夠寫出歸納法證明求和公式的完整三步結構。', '能夠在歸納步正確加上第 $(k+1)$ 項並使用歸納假設。', '能夠把代數式因式分解成 $n=k+1$ 的目標公式並下結論。'],
      objectivesEn: ['Be able to write the full three-step structure of an induction proof for a sum formula.', 'Be able to add the $(k+1)$-th term and apply the induction hypothesis in the inductive step.', 'Be able to factorise into the target formula for $n=k+1$ and state the conclusion.'],
      sectionsZh: [
        {
          heading: '1. 骨牌原理',
          body: '歸納法需要兩個條件：第一塊骨牌倒下，而且任何一塊倒下都會推倒下一塊。對應到命題就是基礎步驟與歸納步驟，缺一不可。只證歸納步驟而沒有基礎，鏈條無從開始；只驗證幾個數值，則沒有保證後面的情況。',
        },
        {
          heading: '2. 求和公式的歸納步',
          body: '設 $S_n$ 是前 $n$ 項之和，則 $S_{k+1}=S_k+u_{k+1}$，其中 $u_{k+1}$ 是第 $(k+1)$ 項。把歸納假設給出的 $S_k$ 公式代入，再合併 $u_{k+1}$ 並因式分解，目標是得到把原公式中 $n$ 換成 $k+1$ 的式子。先寫目標形狀，分解方向便清楚。',
        },
        {
          heading: '3. 寫法與結論',
          body: '完整證明要標明基礎步驟、歸納假設和歸納步驟，並在用上假設的一行註明。最後寫結論：命題對所有正整數 $n$ 成立。若題目由 $n=0$ 或其他值開始，基礎步驟與結論範圍都要跟隨題目，不能機械地寫 $n=1$。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. The domino principle',
          body: 'Induction needs two conditions: the first domino falls, and every falling domino topples the next. These correspond to the base step and the inductive step, and both are essential. Without a base step the chain never starts; checking a few values gives no guarantee for later cases.',
        },
        {
          heading: '2. The inductive step for sums',
          body: 'If $S_n$ is the sum of the first $n$ terms, then $S_{k+1}=S_k+u_{k+1}$, where $u_{k+1}$ is the $(k+1)$-th term. Substitute the formula for $S_k$ from the induction hypothesis, add $u_{k+1}$, and factorise towards the original formula with $n$ replaced by $k+1$. Writing the target shape first makes the factorisation direction clear.',
        },
        {
          heading: '3. Presentation and conclusion',
          body: 'A complete proof labels the base step, the induction hypothesis, and the inductive step, and notes where the hypothesis is used. It ends by concluding that the statement holds for all positive integers $n$. If a question starts at $n=0$ or another value, the base step and the stated range must follow the question rather than defaulting to $n=1$.',
        },
      ],
      quickRefZh: [
        {
          term: '基礎步驟',
          detail: '驗證起始值（通常 $n=1$）成立',
        },
        {
          term: '歸納假設',
          detail: '假設命題對 $n=k$ 成立',
        },
        {
          term: '歸納步驟',
          detail: '用假設證明 $n=k+1$ 成立',
        },
        {
          term: '求和關係',
          detail: '$S_{k+1}=S_k+u_{k+1}$',
        },
      ],
      quickRefEn: [
        {
          term: 'Base step',
          detail: 'Verify the starting value, usually $n=1$',
        },
        {
          term: 'Induction hypothesis',
          detail: 'Assume the statement holds for $n=k$',
        },
        {
          term: 'Inductive step',
          detail: 'Prove the case $n=k+1$ from the assumption',
        },
        {
          term: 'Sum relation',
          detail: '$S_{k+1}=S_k+u_{k+1}$',
        },
      ],
      workedExampleZh: {
        question: '用數學歸納法證明：對所有正整數 $n$，$\\sum_{r=1}^{n} r(r+1)=\\dfrac{n(n+1)(n+2)}{3}$。',
        steps: ['基礎步驟：$n=1$ 時左邊 $=1\\times2=2$，右邊 $=\\dfrac{1\\times2\\times3}{3}=2$，命題成立。', '假設 $n=k$ 時成立，即 $\\sum_{r=1}^{k} r(r+1)=\\dfrac{k(k+1)(k+2)}{3}$。當 $n=k+1$，左邊 $=\\dfrac{k(k+1)(k+2)}{3}+(k+1)(k+2)$（用歸納假設並加上第 $(k+1)$ 項）。', '因式分解：$(k+1)(k+2)\\left(\\dfrac{k}{3}+1\\right)=\\dfrac{(k+1)(k+2)(k+3)}{3}$，正是 $n=k+1$ 的右邊。由歸納法，命題對所有正整數 $n$ 成立。'],
        answer: '證明完成：$\\sum_{r=1}^{n} r(r+1)=\\dfrac{n(n+1)(n+2)}{3}$ 對所有正整數 $n$ 成立。',
      },
      workedExampleEn: {
        question: 'Prove by mathematical induction that for every positive integer $n$, $\\sum_{r=1}^{n} r(r+1)=\\dfrac{n(n+1)(n+2)}{3}$.',
        steps: ['Base step: for $n=1$, the left side is $1\\times2=2$ and the right side is $\\dfrac{1\\times2\\times3}{3}=2$, so the statement holds.', 'Assume the statement holds for $n=k$, that is, $\\sum_{r=1}^{k} r(r+1)=\\dfrac{k(k+1)(k+2)}{3}$. For $n=k+1$, the left side equals $\\dfrac{k(k+1)(k+2)}{3}+(k+1)(k+2)$ by the hypothesis plus the $(k+1)$-th term.', 'Factorising gives $(k+1)(k+2)\\left(\\dfrac{k}{3}+1\\right)=\\dfrac{(k+1)(k+2)(k+3)}{3}$, exactly the right side for $n=k+1$. By induction, the statement holds for every positive integer $n$.'],
        answer: 'The proof is complete: $\\sum_{r=1}^{n} r(r+1)=\\dfrac{n(n+1)(n+2)}{3}$ for every positive integer $n$.',
      },
      checklistZh: ['我能夠寫齊基礎步驟、歸納假設、歸納步驟與結論。', '我能夠正確寫出第 $(k+1)$ 項。', '我能夠在歸納步實際使用歸納假設。', '我能夠朝目標式因式分解並寫明適用範圍。'],
      checklistEn: ['I can write the base step, hypothesis, inductive step, and conclusion in full.', 'I can write the $(k+1)$-th term correctly.', 'I can actually use the induction hypothesis in the inductive step.', 'I can factorise towards the target formula and state the range of validity.'],
    },
    binomial_theorem: {
      subjectId: 'm2',
      topicId: 'binomial_theorem',
      titleZh: '二項式定理',
      titleEn: 'Binomial Theorem',
      conceptZh: '二項式定理把 $(a+b)^n$ 展開為 $n+1$ 項，每項係數是組合數 $\\binom{n}{r}$。它既能快速求指定項的係數，也能透過代入特殊值求係數之和等整體量。',
      conceptEn: 'The binomial theorem expands $(a+b)^n$ into $n+1$ terms whose coefficients are the binomial coefficients $\\binom{n}{r}$. It gives specified coefficients quickly and, by substituting special values, also yields global quantities such as the sum of all coefficients.',
      mustKnowZh: ['展開式：$(a+b)^n=\\sum_{r=0}^{n}\\binom{n}{r}a^{n-r}b^r$，其中 $\\binom{n}{r}=\\dfrac{n!}{r!(n-r)!}$，且 $\\binom{n}{r}=\\binom{n}{n-r}$。', '通項是第 $(r+1)$ 項：$T_{r+1}=\\binom{n}{r}a^{n-r}b^r$；求 $x^m$ 的係數時先由指數方程解出 $r$，再計係數，記得連同 $a$、$b$ 內的常數因子一併乘。', '係數之和：把變量代入 1，展開式的值就是全部係數之和；奇偶項係數之差則代入 $-1$。', '展開式中 $a$ 的指數逐項遞減、$b$ 的指數逐項遞增，兩者之和恆等於 $n$，可用來檢查有沒有漏項或指數寫錯。'],
      mustKnowEn: ['The expansion is $(a+b)^n=\\sum_{r=0}^{n}\\binom{n}{r}a^{n-r}b^r$, where $\\binom{n}{r}=\\dfrac{n!}{r!(n-r)!}$ and $\\binom{n}{r}=\\binom{n}{n-r}$.', 'The general term is the $(r+1)$-th term, $T_{r+1}=\\binom{n}{r}a^{n-r}b^r$. To find the coefficient of $x^m$, solve the exponent equation for $r$ first, then compute the coefficient including constant factors inside $a$ and $b$.', 'The sum of all coefficients is the value of the expansion when the variable is set to 1; setting it to $-1$ gives the difference between even and odd term coefficients.', 'Across the expansion, the exponent of $a$ falls by one each term while that of $b$ rises by one, and the two always sum to $n$, which checks for missing terms or wrong exponents.'],
      examTipZh: '求指定冪次的係數時不要全展開：寫通項、令 $x$ 的指數等於目標冪次解 $r$，再代入計係數。若題目是兩個展開式相乘，求某冪次係數要把指數互補的配對逐對相乘再相加，不要漏掉任何配對。',
      examTipEn: 'For a specified power, do not expand fully: write the general term, set the exponent of $x$ equal to the target power to solve for $r$, then compute the coefficient. For a product of two expansions, multiply every pair of terms whose exponents complement to the target power and add the results, missing no pair.',
      commonTrapZh: '求 $(1+2x)^6$ 中 $x^3$ 的係數時只寫 $\\binom63=20$ 是典型錯誤，漏乘了 $(2x)^3$ 中的 $2^3=8$，正確係數是 $20\\times8=160$。另一個陷阱是把第 $(r+1)$ 項誤當第 $r$ 項，令 $r$ 的取值整體錯一位。',
      commonTrapEn: 'Giving only $\\binom63=20$ for the coefficient of $x^3$ in $(1+2x)^6$ is a classic error: the factor $2^3=8$ from $(2x)^3$ is missing, and the correct coefficient is $20\\times8=160$. Confusing the $(r+1)$-th term with the $r$-th term also shifts every value of $r$ by one.',
      source: 'override',
      levelZh: 'M2 課題 · 基礎至進階',
      levelEn: 'M2 topic · Foundation to advanced',
      objectivesZh: ['能夠寫出 $(a+b)^n$ 的展開式與通項。', '能夠用通項求指定冪次的係數。', '能夠代入特殊值求係數之和與奇偶項係數之差。'],
      objectivesEn: ['Be able to write the expansion and general term of $(a+b)^n$.', 'Be able to find the coefficient of a specified power using the general term.', 'Be able to substitute special values to find sums of coefficients and differences between even and odd terms.'],
      sectionsZh: [
        {
          heading: '1. 係數從組合而來',
          body: '展開 $(a+b)^n$ 相當於在 $n$ 個因子中逐個選 $a$ 或 $b$。選出 $r$ 個因子取 $b$、其餘取 $a$，便得到 $a^{n-r}b^r$，選法有 $\\binom{n}{r}$ 種，這就是該項的係數。由此也明白為何係數左右對稱：選 $r$ 個 $b$ 與選 $n-r$ 個 $a$ 是同一件事。',
        },
        {
          heading: '2. 通項求指定係數',
          body: '通項 $T_{r+1}=\\binom{n}{r}a^{n-r}b^r$ 把每一項寫成 $r$ 的函數。求 $x^m$ 的係數時，先把 $a$、$b$ 中的 $x$ 指數合併，令總指數等於 $m$ 解出 $r$；若 $r$ 不是介乎 0 與 $n$ 的整數，該冪次便不出現，係數為零。解出 $r$ 後要連同常數因子的冪一併計算。',
        },
        {
          heading: '3. 代入特殊值',
          body: '展開式是恆等式，代入任何數都成立。令 $x=1$，左邊成為 $(a+b)^n$ 的數值，右邊成為全部係數之和；令 $x=-1$，奇次項變號，可分離奇偶項係數之和。這類題目不需要逐項展開，關鍵是認出要代入哪個值。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Coefficients come from combinations',
          body: 'Expanding $(a+b)^n$ means choosing $a$ or $b$ from each of the $n$ factors. Choosing $b$ from exactly $r$ factors gives $a^{n-r}b^r$, and there are $\\binom{n}{r}$ such choices, which is the coefficient. This also explains the symmetry: choosing $r$ copies of $b$ is the same as choosing $n-r$ copies of $a$.',
        },
        {
          heading: '2. Specified coefficients from the general term',
          body: 'The general term $T_{r+1}=\\binom{n}{r}a^{n-r}b^r$ expresses every term through $r$. For the coefficient of $x^m$, combine the exponents of $x$ in $a$ and $b$, set the total equal to $m$, and solve for $r$. If $r$ is not an integer between 0 and $n$, that power does not occur and its coefficient is zero. After finding $r$, include powers of any constant factors.',
        },
        {
          heading: '3. Substituting special values',
          body: 'The expansion is an identity, valid for every substituted value. Setting $x=1$ turns the left side into a number and the right side into the sum of all coefficients; setting $x=-1$ flips odd-power terms and separates even and odd coefficient sums. Such questions need no term-by-term expansion, only the right value to substitute.',
        },
      ],
      quickRefZh: [
        {
          term: '二項式定理',
          detail: '$(a+b)^n=\\sum_{r=0}^{n}\\binom{n}{r}a^{n-r}b^r$',
        },
        {
          term: '通項',
          detail: '$T_{r+1}=\\binom{n}{r}a^{n-r}b^r$',
        },
        {
          term: '組合數',
          detail: '$\\binom{n}{r}=\\dfrac{n!}{r!(n-r)!}$',
        },
        {
          term: '係數之和',
          detail: '代入變量 $=1$ 後展開式的值',
        },
      ],
      quickRefEn: [
        {
          term: 'Binomial theorem',
          detail: '$(a+b)^n=\\sum_{r=0}^{n}\\binom{n}{r}a^{n-r}b^r$',
        },
        {
          term: 'General term',
          detail: '$T_{r+1}=\\binom{n}{r}a^{n-r}b^r$',
        },
        {
          term: 'Binomial coefficient',
          detail: '$\\binom{n}{r}=\\dfrac{n!}{r!(n-r)!}$',
        },
        {
          term: 'Sum of coefficients',
          detail: 'Value of the expansion with the variable set to 1',
        },
      ],
      workedExampleZh: {
        question: '求 $(1+2x)^6$ 的展開式中 $x^3$ 的係數。',
        steps: ['通項 $T_{r+1}=\\binom6r(1)^{6-r}(2x)^r=\\binom6r2^rx^r$。', '要得到 $x^3$，取 $r=3$。', '係數 $=\\binom63\\times2^3=20\\times8=160$。'],
        answer: '$x^3$ 的係數是 160。',
      },
      workedExampleEn: {
        question: 'Find the coefficient of $x^3$ in the expansion of $(1+2x)^6$.',
        steps: ['The general term is $T_{r+1}=\\binom6r(1)^{6-r}(2x)^r=\\binom6r2^rx^r$.', 'To obtain $x^3$, take $r=3$.', 'The coefficient is $\\binom63\\times2^3=20\\times8=160$.'],
        answer: 'The coefficient of $x^3$ is 160.',
      },
      checklistZh: ['我能夠寫出展開式與通項並分清項數與 $r$。', '我能夠由指數方程解出 $r$ 再求係數。', '我能夠記得乘上常數因子的冪。', '我能夠代入 1 或 $-1$ 求係數之和或差。'],
      checklistEn: ['I can write the expansion and general term and distinguish term number from $r$.', 'I can solve the exponent equation for $r$ before finding a coefficient.', 'I can remember to include powers of constant factors.', 'I can substitute 1 or $-1$ to find sums or differences of coefficients.'],
    },
    calculus_app: {
      subjectId: 'm2',
      topicId: 'calculus_app',
      titleZh: '微積分應用',
      titleEn: 'Applications of Calculus',
      conceptZh: '微積分應用把導數與積分用在切線、極值、變化率和面積體積等問題上。關鍵是先把情境翻譯成函數，再按問題選用求導或積分，最後把數值答案放回情境解釋。',
      conceptEn: 'Applications of calculus use derivatives and integrals for tangents, extreme values, rates of change, areas, and volumes. The key is to translate a situation into a function, choose differentiation or integration to match the question, and interpret the numerical answer back in context.',
      mustKnowZh: ['切線斜率等於該點導數 $f\'(a)$，切線方程 $y-f(a)=f\'(a)(x-a)$；法線斜率是 $-\\dfrac1{f\'(a)}$（$f\'(a)\\ne0$）。', '駐點滿足 $f\'(x)=0$；用一階導數符號變化或二階導數 $f\'\'(x)$ 的正負判斷極大、極小，閉區間最值還要比較端點。', '變化率：若 $y$ 隨 $t$ 變而 $x$ 也隨 $t$ 變，鏈式法則給出 $\\dfrac{dy}{dt}=\\dfrac{dy}{dx}\\cdot\\dfrac{dx}{dt}$；位移、速度、加速度依次求導，速度求積分得位移變化。', '面積用定積分「上減下」，繞 $x$ 軸旋轉體積 $V=\\pi\\int_a^b[f(x)]^2\\,dx$；答案要附單位，面積是平方單位、體積是立方單位。'],
      mustKnowEn: ['The tangent slope at a point is the derivative $f\'(a)$, with equation $y-f(a)=f\'(a)(x-a)$. The normal slope is $-\\dfrac1{f\'(a)}$ when $f\'(a)\\ne0$.', 'Stationary points satisfy $f\'(x)=0$. Classify them by the sign change of the first derivative or the sign of $f\'\'(x)$, and on a closed interval also compare the endpoints for extreme values.', 'Rates of change use the chain rule: $\\dfrac{dy}{dt}=\\dfrac{dy}{dx}\\cdot\\dfrac{dx}{dt}$. Displacement, velocity, and acceleration follow by successive differentiation, and integrating velocity gives the change in displacement.', 'Areas use definite integrals of top minus bottom, and a volume of revolution about the x-axis is $V=\\pi\\int_a^b[f(x)]^2\\,dx$. State units: square units for area and cubic units for volume.'],
      examTipZh: '最優化題先寫目標函數並消去多餘變量，註明定義域，再求導找駐點，最後說明為何是最大或最小。相關變化率題先寫連繫各量的關係式，對時間求導後才代入該瞬間的數值，次序不可倒轉。',
      examTipEn: 'In optimisation, write the target function, eliminate extra variables, state the domain, differentiate to find stationary points, and justify maximum or minimum. In related-rates questions, write the relation between the quantities, differentiate with respect to time, and only then substitute the values at the instant in question.',
      commonTrapZh: '把駐點直接當作最大值或最小值是常見錯誤：$f\'(x)=0$ 也可能是拐點，必須檢查符號變化或二階導數。另一個陷阱是相關變化率題在求導前先代入常數數值，令本應隨時間變的量變成常數，導數全變成零。',
      commonTrapEn: 'Treating every stationary point as a maximum or minimum is a common error: $f\'(x)=0$ can also mark a point of inflexion, so check the sign change or second derivative. In related-rates questions, substituting numbers before differentiating turns quantities that vary with time into constants and makes their derivatives zero.',
      source: 'override',
      levelZh: 'M2 課題 · 基礎至進階',
      levelEn: 'M2 topic · Foundation to advanced',
      objectivesZh: ['能夠求曲線在指定點的切線與法線方程。', '能夠找駐點並判斷極大值、極小值與閉區間最值。', '能夠用鏈式法則處理相關變化率，並用積分求面積與旋轉體體積。'],
      objectivesEn: ['Be able to find tangent and normal equations at a given point on a curve.', 'Be able to locate stationary points and classify maxima, minima, and extremes on a closed interval.', 'Be able to handle related rates with the chain rule and areas and volumes of revolution with integrals.'],
      sectionsZh: [
        {
          heading: '1. 切線、法線與駐點',
          body: '導數 $f\'(a)$ 是曲線在 $x=a$ 的瞬時斜率，也就是切線斜率；法線與切線垂直，斜率互為負倒數。駐點處切線水平，可能是極大、極小或拐點。判斷性質可用一階導數在駐點左右的符號，或二階導數在該點的正負。',
        },
        {
          heading: '2. 最優化與變化率',
          body: '最優化先把要最大化或最小化的量寫成單一變量的函數，限制條件用來消去其他變量。相關變化率則先寫幾何或物理關係式，對時間求導得到各變化率之間的關係，再代入瞬間數值。兩類題都要檢查答案是否符合定義域與情境。',
        },
        {
          heading: '3. 面積與體積',
          body: '兩曲線之間的面積是上曲線減下曲線的定積分，上下限是交點的橫坐標。繞 $x$ 軸旋轉時，每個薄片近似圓盤，體積是 $\\pi\\int_a^b[f(x)]^2\\,dx$。若區域不貼軸或兩曲線之間旋轉，要用外半徑平方減內半徑平方。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Tangents, normals, and stationary points',
          body: 'The derivative $f\'(a)$ is the instantaneous slope of the curve at $x=a$, which is the tangent slope. The normal is perpendicular to the tangent, so their slopes are negative reciprocals. At a stationary point the tangent is horizontal and the point may be a maximum, a minimum, or a point of inflexion, distinguished by the sign of the first derivative on each side or of the second derivative at the point.',
        },
        {
          heading: '2. Optimisation and rates of change',
          body: 'Optimisation expresses the quantity to be maximised or minimised as a function of one variable, using constraints to eliminate the others. Related rates start from a geometric or physical relation, differentiate with respect to time to link the rates, and then substitute the values at the given instant. Both types require checking the answer against the domain and the context.',
        },
        {
          heading: '3. Areas and volumes',
          body: 'The area between two curves is the definite integral of the upper curve minus the lower, between the x-coordinates of their intersections. Revolving about the x-axis gives disc-like slices and volume $\\pi\\int_a^b[f(x)]^2\\,dx$. When the region does not touch the axis, subtract the square of the inner radius from the square of the outer radius.',
        },
      ],
      quickRefZh: [
        {
          term: '切線方程',
          detail: '$y-f(a)=f\'(a)(x-a)$',
        },
        {
          term: '駐點',
          detail: '$f\'(x)=0$，再驗符號變化或 $f\'\'(x)$',
        },
        {
          term: '相關變化率',
          detail: '$\\dfrac{dy}{dt}=\\dfrac{dy}{dx}\\cdot\\dfrac{dx}{dt}$',
        },
        {
          term: '旋轉體體積',
          detail: '$V=\\pi\\int_a^b[f(x)]^2\\,dx$',
        },
      ],
      quickRefEn: [
        {
          term: 'Tangent equation',
          detail: '$y-f(a)=f\'(a)(x-a)$',
        },
        {
          term: 'Stationary point',
          detail: '$f\'(x)=0$, then check sign change or $f\'\'(x)$',
        },
        {
          term: 'Related rates',
          detail: '$\\dfrac{dy}{dt}=\\dfrac{dy}{dx}\\cdot\\dfrac{dx}{dt}$',
        },
        {
          term: 'Volume of revolution',
          detail: '$V=\\pi\\int_a^b[f(x)]^2\\,dx$',
        },
      ],
      workedExampleZh: {
        question: '設 $y=x^3-3x^2-9x+5$。求曲線的駐點，並判斷各駐點是極大值點還是極小值點，求相應的極值。',
        steps: ['求導：$\\dfrac{dy}{dx}=3x^2-6x-9=3(x-3)(x+1)$，令導數為零得 $x=-1$ 或 $x=3$。', '二階導數 $\\dfrac{d^2y}{dx^2}=6x-6$；在 $x=-1$ 時為 $-12<0$，是極大值點，極大值 $y=(-1)^3-3(-1)^2-9(-1)+5=10$。', '在 $x=3$ 時二階導數為 $12>0$，是極小值點，極小值 $y=27-27-27+5=-22$。'],
        answer: '極大值 10 在 $x=-1$ 取得；極小值 $-22$ 在 $x=3$ 取得。',
      },
      workedExampleEn: {
        question: 'Let $y=x^3-3x^2-9x+5$. Find the stationary points of the curve, classify each as a maximum or minimum point, and give the corresponding extreme values.',
        steps: ['Differentiate: $\\dfrac{dy}{dx}=3x^2-6x-9=3(x-3)(x+1)$, so the derivative is zero when $x=-1$ or $x=3$.', 'The second derivative is $\\dfrac{d^2y}{dx^2}=6x-6$. At $x=-1$ it equals $-12<0$, giving a maximum point with value $y=(-1)^3-3(-1)^2-9(-1)+5=10$.', 'At $x=3$ the second derivative is $12>0$, giving a minimum point with value $y=27-27-27+5=-22$.'],
        answer: 'The maximum value is 10 at $x=-1$, and the minimum value is $-22$ at $x=3$.',
      },
      checklistZh: ['我能夠用導數寫切線與法線方程。', '我能夠找駐點並正確判斷其性質。', '我能夠先求導後代入處理相關變化率。', '我能夠用積分求面積與旋轉體體積並附單位。'],
      checklistEn: ['I can write tangent and normal equations using the derivative.', 'I can find stationary points and classify them correctly.', 'I can differentiate before substituting in related-rates problems.', 'I can find areas and volumes of revolution by integration, with units.'],
    },
    m2_vectors_3d: {
      subjectId: 'm2',
      topicId: 'm2_vectors_3d',
      titleZh: '三維向量',
      titleEn: '3-D vectors',
      conceptZh: '三維向量把平面向量推廣到空間，每個向量有三個分量。純量積依然量度夾角與垂直，向量積則產生同時垂直於兩向量的新向量，用來求平面法向量和面積。',
      conceptEn: 'Vectors in three dimensions extend plane vectors into space with three components each. The scalar product still measures angles and perpendicularity, while the vector product produces a new vector perpendicular to both given vectors, used for plane normals and areas.',
      mustKnowZh: ['向量 $\\mathbf{a}=\\begin{pmatrix}x\\\\y\\\\z\\end{pmatrix}$ 的大小 $|\\mathbf{a}|=\\sqrt{x^2+y^2+z^2}$；兩點距離是位移向量的大小，$\\overrightarrow{AB}=\\mathbf{b}-\\mathbf{a}$。', '純量積 $\\mathbf{a}\\cdot\\mathbf{b}=x_1x_2+y_1y_2+z_1z_2=|\\mathbf{a}||\\mathbf{b}|\\cos\\theta$；為零表示垂直，方向餘弦是單位向量的三個分量。', '向量積 $\\mathbf{a}\\times\\mathbf{b}$ 垂直於 $\\mathbf{a}$ 與 $\\mathbf{b}$，大小 $|\\mathbf{a}||\\mathbf{b}|\\sin\\theta$，等於兩向量所張平行四邊形的面積；$\\mathbf{a}\\times\\mathbf{b}=-\\mathbf{b}\\times\\mathbf{a}$。', '直線參數式 $\\mathbf{r}=\\mathbf{a}+t\\mathbf{d}$，其中 $\\mathbf{a}$ 是直線上位置向量、$\\mathbf{d}$ 是方向向量；平面方程 $\\mathbf{n}\\cdot(\\mathbf{r}-\\mathbf{a})=0$，其中 $\\mathbf{n}$ 是法向量。'],
      mustKnowEn: ['For $\\mathbf{a}=\\begin{pmatrix}x\\\\y\\\\z\\end{pmatrix}$, the magnitude is $|\\mathbf{a}|=\\sqrt{x^2+y^2+z^2}$. The distance between two points is the magnitude of the displacement vector, with $\\overrightarrow{AB}=\\mathbf{b}-\\mathbf{a}$.', 'The scalar product is $\\mathbf{a}\\cdot\\mathbf{b}=x_1x_2+y_1y_2+z_1z_2=|\\mathbf{a}||\\mathbf{b}|\\cos\\theta$. Zero means perpendicular, and the direction cosines are the three components of the unit vector.', 'The vector product $\\mathbf{a}\\times\\mathbf{b}$ is perpendicular to both $\\mathbf{a}$ and $\\mathbf{b}$, with magnitude $|\\mathbf{a}||\\mathbf{b}|\\sin\\theta$, the area of the parallelogram they span. Also $\\mathbf{a}\\times\\mathbf{b}=-\\mathbf{b}\\times\\mathbf{a}$.', 'A line has parametric form $\\mathbf{r}=\\mathbf{a}+t\\mathbf{d}$, where $\\mathbf{a}$ is a position vector on the line and $\\mathbf{d}$ is a direction vector. A plane has equation $\\mathbf{n}\\cdot(\\mathbf{r}-\\mathbf{a})=0$, where $\\mathbf{n}$ is a normal vector.'],
      examTipZh: '求平面方程先找法向量：平面上兩向量作向量積便得法向量，再代入一點。求直線與平面交點時，把直線參數式代入平面方程解參數 $t$，再回代得交點；求夾角要分清是兩直線、兩平面還是直線與平面，公式各有不同。',
      examTipEn: 'For a plane equation, find a normal first: the vector product of two vectors in the plane gives one, then insert a point. For the intersection of a line and a plane, substitute the parametric line into the plane equation, solve for the parameter $t$, and substitute back. Distinguish angles between two lines, two planes, and a line and a plane, since the formulae differ.',
      commonTrapZh: '向量積次序寫反會令方向完全相反：$\\mathbf{a}\\times\\mathbf{b}=-\\mathbf{b}\\times\\mathbf{a}$，用來作法向量時正負兩者皆可，但題目指定方向時不可交換。另一個陷阱是直線與平面夾角用了兩法向量夾角的餘弦而忘記取餘角，該角與直線平面夾角互餘。',
      commonTrapEn: 'Reversing a vector product flips its direction: $\\mathbf{a}\\times\\mathbf{b}=-\\mathbf{b}\\times\\mathbf{a}$. Either sign serves as a plane normal, but the order matters when a direction is specified. For the angle between a line and a plane, using the angle between the direction and the normal without taking the complement is another trap, since the two angles sum to $90^\\circ$.',
      source: 'override',
      levelZh: 'M2 課題 · 基礎至進階',
      levelEn: 'M2 topic · Foundation to advanced',
      objectivesZh: ['能夠計算三維向量的大小、單位向量與方向餘弦。', '能夠用純量積與向量積處理夾角、垂直、面積與法向量。', '能夠寫出直線參數式與平面方程並求交點。'],
      objectivesEn: ['Be able to find magnitudes, unit vectors, and direction cosines in three dimensions.', 'Be able to use scalar and vector products for angles, perpendicularity, areas, and normals.', 'Be able to write parametric lines and plane equations and find intersections.'],
      sectionsZh: [
        {
          heading: '1. 空間中的分量與距離',
          body: '三維向量有三個分量，運算逐分量進行，大小是三個分量平方和的平方根。兩點之間的向量是終點位置向量減起點位置向量，其大小就是距離。單位向量的三個分量正是向量與三條坐標軸夾角的餘弦，稱為方向餘弦，平方和等於 1。',
        },
        {
          heading: '2. 純量積與向量積分工',
          body: '純量積給出一個數，量度兩向量的「同向程度」，用來求夾角、判斷垂直和計算投影。向量積給出一個向量，方向同時垂直於兩向量，大小是所張平行四邊形面積，三角形面積是其一半。求平面法向量、判斷共面等問題通常用向量積起步。',
        },
        {
          heading: '3. 直線與平面方程',
          body: '直線由一點和方向向量決定，參數式 $\\mathbf{r}=\\mathbf{a}+t\\mathbf{d}$ 中 $t$ 取遍實數描出整條直線。平面由一點和法向量決定，方程 $\\mathbf{n}\\cdot(\\mathbf{r}-\\mathbf{a})=0$ 表示平面上向量與法向量垂直。直線與平面平行當且僅當方向向量與法向量垂直，即純量積為零。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Components and distance in space',
          body: 'A three-dimensional vector has three components, operations act component by component, and the magnitude is the square root of the sum of the squared components. The vector between two points is the final position vector minus the initial one, and its magnitude is the distance. The components of a unit vector are the cosines of its angles with the three axes, the direction cosines, whose squares sum to 1.',
        },
        {
          heading: '2. Roles of the two products',
          body: 'The scalar product gives a number measuring how aligned two vectors are, used for angles, perpendicularity, and projections. The vector product gives a vector perpendicular to both, with magnitude equal to the area of the parallelogram they span; a triangle has half that area. Plane normals and coplanarity questions usually start with the vector product.',
        },
        {
          heading: '3. Equations of lines and planes',
          body: 'A line is fixed by a point and a direction vector, and $\\mathbf{r}=\\mathbf{a}+t\\mathbf{d}$ traces the whole line as $t$ ranges over the reals. A plane is fixed by a point and a normal vector, and $\\mathbf{n}\\cdot(\\mathbf{r}-\\mathbf{a})=0$ says every vector in the plane is perpendicular to the normal. A line is parallel to a plane exactly when its direction is perpendicular to the normal, that is, when their scalar product is zero.',
        },
      ],
      quickRefZh: [
        {
          term: '大小',
          detail: '$|\\mathbf{a}|=\\sqrt{x^2+y^2+z^2}$',
        },
        {
          term: '純量積',
          detail: '$\\mathbf{a}\\cdot\\mathbf{b}=x_1x_2+y_1y_2+z_1z_2$',
        },
        {
          term: '向量積大小',
          detail: '$|\\mathbf{a}\\times\\mathbf{b}|=|\\mathbf{a}||\\mathbf{b}|\\sin\\theta$',
        },
        {
          term: '平面方程',
          detail: '$\\mathbf{n}\\cdot(\\mathbf{r}-\\mathbf{a})=0$',
        },
      ],
      quickRefEn: [
        {
          term: 'Magnitude',
          detail: '$|\\mathbf{a}|=\\sqrt{x^2+y^2+z^2}$',
        },
        {
          term: 'Scalar product',
          detail: '$\\mathbf{a}\\cdot\\mathbf{b}=x_1x_2+y_1y_2+z_1z_2$',
        },
        {
          term: 'Vector product magnitude',
          detail: '$|\\mathbf{a}\\times\\mathbf{b}|=|\\mathbf{a}||\\mathbf{b}|\\sin\\theta$',
        },
        {
          term: 'Plane equation',
          detail: '$\\mathbf{n}\\cdot(\\mathbf{r}-\\mathbf{a})=0$',
        },
      ],
      workedExampleZh: {
        question: '設 $A(1,2,3)$，$B(3,0,4)$。求 $\\overrightarrow{AB}$、其大小，及沿 $\\overrightarrow{AB}$ 方向的單位向量。',
        steps: ['$\\overrightarrow{AB}=(3-1,\\ 0-2,\\ 4-3)=(2,-2,1)$。', '大小 $|\\overrightarrow{AB}|=\\sqrt{2^2+(-2)^2+1^2}=\\sqrt9=3$。', '單位向量 $=\\dfrac1{3}(2,-2,1)=\\left(\\dfrac23,-\\dfrac23,\\dfrac13\\right)$。'],
        answer: '$\\overrightarrow{AB}=(2,-2,1)$，大小為 3，單位向量是 $\\left(\\dfrac23,-\\dfrac23,\\dfrac13\\right)$。',
      },
      workedExampleEn: {
        question: 'Let $A(1,2,3)$ and $B(3,0,4)$. Find $\\overrightarrow{AB}$, its magnitude, and the unit vector in the direction of $\\overrightarrow{AB}$.',
        steps: ['$\\overrightarrow{AB}=(3-1,\\ 0-2,\\ 4-3)=(2,-2,1)$.', 'Its magnitude is $|\\overrightarrow{AB}|=\\sqrt{2^2+(-2)^2+1^2}=\\sqrt9=3$.', 'The unit vector is $\\dfrac1{3}(2,-2,1)=\\left(\\dfrac23,-\\dfrac23,\\dfrac13\\right)$.'],
        answer: '$\\overrightarrow{AB}=(2,-2,1)$ with magnitude 3, and the unit vector is $\\left(\\dfrac23,-\\dfrac23,\\dfrac13\\right)$.',
      },
      checklistZh: ['我能夠計算三維向量的大小與單位向量。', '我能夠用純量積判斷垂直並求夾角。', '我能夠用向量積求法向量與平行四邊形面積。', '我能夠寫直線參數式與平面方程並求交點。'],
      checklistEn: ['I can find magnitudes and unit vectors in three dimensions.', 'I can use the scalar product for perpendicularity and angles.', 'I can use the vector product for normals and parallelogram areas.', 'I can write parametric lines and plane equations and find intersections.'],
    },
    linear_systems: {
      subjectId: 'm2',
      topicId: 'linear_systems',
      titleZh: '線性方程組',
      titleEn: 'Systems of Linear Equations',
      conceptZh: '線性方程組是多條一次方程同時成立的條件，可寫成矩陣方程 $A\\mathbf{x}=\\mathbf{b}$。解的情況只有三種：唯一解、無解、無限多解，由係數矩陣的行列式與方程之間的關係決定。',
      conceptEn: 'A system of linear equations imposes several first-degree conditions at once and can be written as a matrix equation $A\\mathbf{x}=\\mathbf{b}$. There are only three possibilities, a unique solution, no solution, or infinitely many solutions, decided by the determinant of the coefficient matrix and the relations among the equations.',
      mustKnowZh: ['二元方程組寫成 $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}\\begin{pmatrix}x\\\\y\\end{pmatrix}=\\begin{pmatrix}e\\\\f\\end{pmatrix}$；行列式 $ad-bc\\ne0$ 時有唯一解，可用逆矩陣 $\\mathbf{x}=A^{-1}\\mathbf{b}$ 求解。', '行列式等於零時不是無解便是無限多解：兩方程代表平行而不同的直線則無解，代表同一直線則無限多解，要代回原方程分辨。', '高斯消元法用初等行運算把增廣矩陣化為階梯形：交換兩行、一行乘非零數、一行加上另一行的倍數，解集不變。', '三元方程組幾何上是三個平面的交集：交於一點是唯一解，交於直線是無限多解，沒有共同點則無解。'],
      mustKnowEn: ['A two-variable system becomes $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}\\begin{pmatrix}x\\\\y\\end{pmatrix}=\\begin{pmatrix}e\\\\f\\end{pmatrix}$. When the determinant $ad-bc\\ne0$ there is a unique solution, found from $\\mathbf{x}=A^{-1}\\mathbf{b}$.', 'When the determinant is zero there is either no solution or infinitely many: parallel distinct lines give no solution, while the same line twice gives infinitely many. Substitute back into the original equations to distinguish the cases.', 'Gaussian elimination uses elementary row operations on the augmented matrix to reach echelon form: swapping rows, scaling a row by a non-zero number, and adding a multiple of one row to another, all preserving the solution set.', 'Geometrically, a three-variable system is the intersection of three planes: a single point means a unique solution, a line means infinitely many solutions, and no common point means no solution.'],
      examTipZh: '題目問「解的情況」而含參數時，先令行列式等於零求參數的臨界值，再逐個代回分辨無解還是無限多解，不要只寫行列式為零便收尾。用消元法時每步只做一種行運算並寫清，減少算術錯誤。',
      examTipEn: 'When a parameter governs the number of solutions, set the determinant to zero to find the critical parameter values, then substitute each back to distinguish no solution from infinitely many instead of stopping at a zero determinant. In elimination, perform one row operation at a time and record it, to cut arithmetic errors.',
      commonTrapZh: '行列式等於零便宣稱無解是典型錯誤：例如 $x+y=2$ 與 $2x+2y=4$ 行列式為零卻有無限多解，因為兩方程代表同一直線。另一個陷阱是消元時把一行乘以零，或只改增廣矩陣左邊而忘記右邊常數項同步運算。',
      commonTrapEn: 'Declaring no solution merely because the determinant is zero is a classic error: $x+y=2$ and $2x+2y=4$ have a zero determinant yet infinitely many solutions, since both equations describe the same line. Scaling a row by zero during elimination, or operating on the left of the augmented matrix while forgetting the constants on the right, are further traps.',
      source: 'override',
      levelZh: 'M2 課題 · 基礎至進階',
      levelEn: 'M2 topic · Foundation to advanced',
      objectivesZh: ['能夠把線性方程組寫成矩陣方程並用逆矩陣求唯一解。', '能夠用高斯消元法解二元與三元方程組。', '能夠按行列式與方程關係判斷唯一解、無解或無限多解。'],
      objectivesEn: ['Be able to write a linear system as a matrix equation and solve for a unique solution with an inverse matrix.', 'Be able to solve two- and three-variable systems by Gaussian elimination.', 'Be able to classify a system as having a unique solution, no solution, or infinitely many solutions.'],
      sectionsZh: [
        {
          heading: '1. 矩陣形式與唯一解',
          body: '把係數、未知數和常數分別排成矩陣，方程組便成為 $A\\mathbf{x}=\\mathbf{b}$。若 $A$ 可逆，兩邊左乘 $A^{-1}$ 得唯一解 $\\mathbf{x}=A^{-1}\\mathbf{b}$。二階情況可逆等價於行列式不等於零，幾何上即兩直線不平行、交於一點。',
        },
        {
          heading: '2. 高斯消元法',
          body: '消元法把方程組逐步化簡為階梯形：先消去第二、三條方程的第一個未知數，再消去第三條的第二個未知數，然後由下而上回代。寫成增廣矩陣後，每次行運算對應方程的等價變形。出現 $0=\\text{非零數}$ 表示無解，出現 $0=0$ 且未知數多於獨立方程則有無限多解，要用參數表示。',
        },
        {
          heading: '3. 解的情況與幾何意義',
          body: '二元方程組是兩直線的位置關係：相交、平行不同、重合，分別對應唯一解、無解、無限多解。三元方程組是三平面的交集，情況更豐富，但分類原則相同：獨立方程數等於未知數數且相容時唯一解，方程互相矛盾時無解，相容但獨立方程不足時無限多解。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Matrix form and the unique solution',
          body: 'Arranging coefficients, unknowns, and constants into matrices turns the system into $A\\mathbf{x}=\\mathbf{b}$. If $A$ is invertible, multiplying on the left by $A^{-1}$ gives the unique solution $\\mathbf{x}=A^{-1}\\mathbf{b}$. In the $2\\times2$ case invertibility means a non-zero determinant, geometrically two non-parallel lines meeting at one point.',
        },
        {
          heading: '2. Gaussian elimination',
          body: 'Elimination reduces the system to echelon form: remove the first unknown from the second and third equations, then the second unknown from the third, and back-substitute from the bottom. In augmented-matrix form each row operation is an equivalent transformation of the equations. A row reading $0=\\text{non-zero}$ means no solution, while $0=0$ with fewer independent equations than unknowns means infinitely many solutions, expressed with a parameter.',
        },
        {
          heading: '3. Classification and geometric meaning',
          body: 'A two-variable system is the relative position of two lines: intersecting, parallel and distinct, or coincident, giving a unique solution, no solution, or infinitely many solutions. A three-variable system is the intersection of three planes, with richer configurations but the same principle: a unique solution when independent equations match the unknowns and are consistent, no solution when equations contradict, and infinitely many when the system is consistent but short of independent equations.',
        },
      ],
      quickRefZh: [
        {
          term: '矩陣方程',
          detail: '$A\\mathbf{x}=\\mathbf{b}$，唯一解 $\\mathbf{x}=A^{-1}\\mathbf{b}$',
        },
        {
          term: '唯一解條件',
          detail: '$\\det A\\ne0$',
        },
        {
          term: '無解訊號',
          detail: '消元後出現 $0=\\text{非零數}$',
        },
        {
          term: '無限多解訊號',
          detail: '消元後出現 $0=0$ 且獨立方程不足',
        },
      ],
      quickRefEn: [
        {
          term: 'Matrix equation',
          detail: '$A\\mathbf{x}=\\mathbf{b}$ with unique solution $\\mathbf{x}=A^{-1}\\mathbf{b}$',
        },
        {
          term: 'Unique solution condition',
          detail: '$\\det A\\ne0$',
        },
        {
          term: 'No-solution signal',
          detail: 'A row $0=\\text{non-zero}$ after elimination',
        },
        {
          term: 'Infinite-solutions signal',
          detail: 'A row $0=0$ with too few independent equations',
        },
      ],
      workedExampleZh: {
        question: '解方程組 $\\begin{cases}2x+y=7\\\\x-y=2\\end{cases}$。',
        steps: ['係數矩陣 $A=\\begin{pmatrix}2&1\\\\1&-1\\end{pmatrix}$，行列式 $=2\\times(-1)-1\\times1=-3\\ne0$，有唯一解。', '兩式相加消去 $y$：$3x=9$，得 $x=3$。', '代入 $x-y=2$ 得 $3-y=2$，所以 $y=1$。驗算：$2\\times3+1=7$，正確。'],
        answer: '唯一解是 $x=3$，$y=1$。',
      },
      workedExampleEn: {
        question: 'Solve the system $\\begin{cases}2x+y=7\\\\x-y=2\\end{cases}$.',
        steps: ['The coefficient matrix is $A=\\begin{pmatrix}2&1\\\\1&-1\\end{pmatrix}$ with determinant $2\\times(-1)-1\\times1=-3\\ne0$, so there is a unique solution.', 'Add the equations to eliminate $y$: $3x=9$, giving $x=3$.', 'Substituting into $x-y=2$ gives $3-y=2$, so $y=1$. Check: $2\\times3+1=7$, as required.'],
        answer: 'The unique solution is $x=3$, $y=1$.',
      },
      checklistZh: ['我能夠把方程組寫成矩陣方程。', '我能夠用行列式判斷是否有唯一解。', '我能夠用消元法求解並回代驗算。', '我能夠分辨無解與無限多解的情況。'],
      checklistEn: ['I can write a system as a matrix equation.', 'I can use the determinant to test for a unique solution.', 'I can solve by elimination and verify by substitution.', 'I can distinguish no solution from infinitely many solutions.'],
    },
  },
}
