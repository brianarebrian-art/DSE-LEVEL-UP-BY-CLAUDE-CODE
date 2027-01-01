import type { StudyNote } from './types'

/**
 * 人手覆寫的自學筆記（優先於 generated）。
 * 只放已覆核、可當溫書讀嘅正文；其餘課題靠 generated。
 * trigonometry／probability 正文已同步第一批升級筆記（batch1-math.ts），保留 explainer 圖。
 */
export const STUDY_NOTE_OVERRIDES: Record<string, Record<string, StudyNote>> = {
  math: {
    quadratic_equations: {
      subjectId: 'math',
      topicId: 'quadratic_equations',
      titleZh: '二次方程',
      titleEn: 'Quadratic Equations',
      conceptZh:
        '二次方程 ax² + bx + c = 0（a ≠ 0）可用因式分解、配方法或求根公式求解。判別式 Δ = b² − 4ac 決定實根數目：Δ > 0 兩實根、Δ = 0 重根、Δ < 0 無實根。',
      conceptEn:
        'A quadratic ax² + bx + c = 0 (a ≠ 0) can be solved by factorising, completing the square, or the quadratic formula. The discriminant Δ = b² − 4ac decides the number of real roots.',
      mustKnowZh: [
        '求根公式：x = (−b ± √Δ) / (2a)',
        '兩根之和 = −b/a，兩根之積 = c/a',
        '先移項成一般式再讀 a、b、c',
        '圖像與 x 軸交點個數 = 實根個數',
      ],
      mustKnowEn: [
        'Formula: x = (−b ± √Δ) / (2a)',
        'Sum of roots = −b/a; product = c/a',
        'Rearrange to general form before reading a, b, c',
        'x-intercepts of the graph match the real roots',
      ],
      examTipZh:
        '題目問「交點個數」或「有冇實根」時，先算 Δ；問對稱式（α²+β² 等）時，化成 (α+β)² − 2αβ，唔使先求根。',
      examTipEn:
        'For “how many intersections” or “real roots?”, compute Δ first. For symmetric expressions in the roots, rewrite via sum and product instead of solving.',
      commonTrapZh:
        '未整理成 ax²+bx+c=0 就讀係數；把兩根之和寫成 −b 而漏除 a；判別式開方後漏 ±。',
      commonTrapEn:
        'Reading coefficients before rearranging to general form; writing sum of roots as −b instead of −b/a; dropping the ± after the square root.',
      explainerSrc: '/explainers/math-quadratic.svg',
      source: 'override',
    },
    trigonometry: {
      "subjectId": "math",
      "topicId": "trigonometry",
      "titleZh": "三角函數",
      "titleEn": "Trigonometry",
      "conceptZh": "三角函數把角度與邊長比例連繫起來。直角三角形用正弦、餘弦、正切的定義，一般三角形則用正弦定律、餘弦定律和面積公式；解三角方程時還要按象限找出全部角度。",
      "conceptEn": "Trigonometric functions link angles with ratios of sides. Right-angled triangles use the definitions of sine, cosine, and tangent, while general triangles use the sine rule, cosine rule, and area formula; trigonometric equations also require finding every angle by quadrant.",
      "mustKnowZh": [
        "直角三角形中 $\\sin\\theta=\\dfrac{\\text{對邊}}{\\text{斜邊}}$、$\\cos\\theta=\\dfrac{\\text{鄰邊}}{\\text{斜邊}}$、$\\tan\\theta=\\dfrac{\\text{對邊}}{\\text{鄰邊}}$，對邊和鄰邊隨所選角度而定。",
        "恆等式 $\\sin^2\\theta+\\cos^2\\theta=1$ 及 $\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}$ 可互相換算三個比值。",
        "正弦定律 $\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}$；餘弦定律 $c^2=a^2+b^2-2ab\\cos C$。",
        "三角形面積 $=\\dfrac12ab\\sin C$，其中 $C$ 是邊 $a$、$b$ 的夾角。"
      ],
      "mustKnowEn": [
        "In a right-angled triangle, $\\sin\\theta=\\dfrac{\\text{opposite}}{\\text{hypotenuse}}$, $\\cos\\theta=\\dfrac{\\text{adjacent}}{\\text{hypotenuse}}$, and $\\tan\\theta=\\dfrac{\\text{opposite}}{\\text{adjacent}}$, with opposite and adjacent depending on the chosen angle.",
        "The identities $\\sin^2\\theta+\\cos^2\\theta=1$ and $\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}$ convert between the three ratios.",
        "The sine rule is $\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}$; the cosine rule is $c^2=a^2+b^2-2ab\\cos C$.",
        "The area of a triangle is $\\dfrac12ab\\sin C$, where $C$ is the included angle between sides $a$ and $b$."
      ],
      "examTipZh": "先畫圖標邊角：已知兩邊夾角求第三邊用餘弦定律，已知一邊一對角用正弦定律。解 $\\sin\\theta=k$ 等方程時，先找銳角解，再按象限寫出範圍內全部解，唔好只按計算機的反三角鍵交一個答案。",
      "examTipEn": "Draw and label the triangle first: use the cosine rule for two sides and the included angle, and the sine rule when a side and its opposite angle are known. For equations such as $\\sin\\theta=k$, find the acute solution, then use quadrants to list every solution in the range instead of reporting only the calculator inverse.",
      "commonTrapZh": "用正弦定律求角時可能有兩個解，因為 $\\sin\\theta=\\sin(180^\\circ-\\theta)$，漏掉鈍角解是常見失分位。另一個陷阱是面積公式用了非夾角，或把仰角、俯角畫成與鉛垂線的夾角。",
      "commonTrapEn": "The sine rule can give two possible angles because $\\sin\\theta=\\sin(180^\\circ-\\theta)$; missing the obtuse solution loses marks. Using a non-included angle in the area formula, or measuring angles of elevation from the vertical, are also common traps.",
      "explainerSrc": "/explainers/math-trigonometry.svg",
      "source": "override"
    },
    probability: {
      "subjectId": "math",
      "topicId": "probability",
      "titleZh": "概率",
      "titleEn": "Probability",
      "conceptZh": "概率量度事件發生的可能性，數值介乎 0 與 1 之間。當所有結果機會均等時，概率等於有利結果數目除以全部結果數目；涉及多個步驟時，要分清放回與不放回，以及事件是「同時」還是「其中之一」。",
      "conceptEn": "Probability measures how likely an event is, on a scale from 0 to 1. When all outcomes are equally likely, it equals the number of favourable outcomes divided by the total number of outcomes; in multi-step problems, distinguish replacement from non-replacement and \"both\" from \"either\".",
      "mustKnowZh": [
        "概率 $P(E)=\\dfrac{\\text{有利結果數目}}{\\text{全部結果數目}}$，只適用於各結果機會均等的情況。",
        "互補事件：$P(\\text{不發生})=1-P(\\text{發生})$，問「至少一個」時通常先計「一個都沒有」。",
        "兩事件同時發生用乘法，沿樹形圖一條路徑相乘；互斥的情況用加法，把各路徑相加。",
        "期望值 $E=\\sum x\\cdot P(x)$，即每個數值乘其概率再相加，單位與原數值相同。"
      ],
      "mustKnowEn": [
        "For equally likely outcomes, $P(E)=\\dfrac{\\text{favourable outcomes}}{\\text{total outcomes}}$.",
        "Complementary events satisfy $P(\\text{not }E)=1-P(E)$; for \"at least one\", first find the probability of none.",
        "Multiply along one path of a tree diagram for events occurring together, and add across mutually exclusive paths.",
        "Expected value is $E=\\sum x\\cdot P(x)$: multiply each value by its probability and add, keeping the original unit."
      ],
      "examTipZh": "卷一概率題多數是抽球、抽卡或擲骰，先寫清樣本空間和有否放回，再畫樹形圖或列表。問「至少」先想互補事件，問期望值要列出每個可能數值及其概率，檢查概率總和等於 1。",
      "examTipEn": "In Paper 1 probability questions about balls, cards, or dice, state the sample space and whether there is replacement before drawing a tree diagram or table. For \"at least\", think of the complement; for expected value, list every value with its probability and check that the probabilities sum to 1.",
      "commonTrapZh": "最常見錯誤是不放回抽取時第二次仍用原來的總數做分母，例如袋中原有 8 個球，抽走一個後應剩 7 個。其次是把「至少一個」直接相加，令兩個都發生的情況被重複計算。",
      "commonTrapEn": "A common error is keeping the original total as the denominator in the second draw without replacement: after removing one of 8 balls, only 7 remain. Adding probabilities directly for \"at least one\" also double-counts the case where both events occur.",
      "source": "override"
    },
  },
}
