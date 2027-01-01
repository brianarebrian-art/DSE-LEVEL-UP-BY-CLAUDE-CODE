import type { StudyNote } from './types'

/**
 * 數學科自學筆記升級（batch 1，原創撰寫，唔抄任何補習社／教科書／真題）。
 * 每份跟知識凝結模板 v2：學習目標、分節、速記表、原創例題、陷阱、checklist。
 * 二次方程已在 showcase 完成，唔在此檔重複。
 */
export const BATCH1_MATH: Record<string, Record<string, StudyNote>> = {
  math: {
    probability: {
      subjectId: 'math',
      topicId: 'probability',
      titleZh: '概率',
      titleEn: 'Probability',
      conceptZh: '概率量度事件發生的可能性，數值介乎 0 與 1 之間。當所有結果機會均等時，概率等於有利結果數目除以全部結果數目；涉及多個步驟時，要分清放回與不放回，以及事件是「同時」還是「其中之一」。',
      conceptEn: 'Probability measures how likely an event is, on a scale from 0 to 1. When all outcomes are equally likely, it equals the number of favourable outcomes divided by the total number of outcomes; in multi-step problems, distinguish replacement from non-replacement and "both" from "either".',
      mustKnowZh: ['概率 $P(E)=\\dfrac{\\text{有利結果數目}}{\\text{全部結果數目}}$，只適用於各結果機會均等的情況。', '互補事件：$P(\\text{不發生})=1-P(\\text{發生})$，問「至少一個」時通常先計「一個都沒有」。', '兩事件同時發生用乘法，沿樹形圖一條路徑相乘；互斥的情況用加法，把各路徑相加。', '期望值 $E=\\sum x\\cdot P(x)$，即每個數值乘其概率再相加，單位與原數值相同。'],
      mustKnowEn: ['For equally likely outcomes, $P(E)=\\dfrac{\\text{favourable outcomes}}{\\text{total outcomes}}$.', 'Complementary events satisfy $P(\\text{not }E)=1-P(E)$; for "at least one", first find the probability of none.', 'Multiply along one path of a tree diagram for events occurring together, and add across mutually exclusive paths.', 'Expected value is $E=\\sum x\\cdot P(x)$: multiply each value by its probability and add, keeping the original unit.'],
      examTipZh: '卷一概率題多數是抽球、抽卡或擲骰，先寫清樣本空間和有否放回，再畫樹形圖或列表。問「至少」先想互補事件，問期望值要列出每個可能數值及其概率，檢查概率總和等於 1。',
      examTipEn: 'In Paper 1 probability questions about balls, cards, or dice, state the sample space and whether there is replacement before drawing a tree diagram or table. For "at least", think of the complement; for expected value, list every value with its probability and check that the probabilities sum to 1.',
      commonTrapZh: '最常見錯誤是不放回抽取時第二次仍用原來的總數做分母，例如袋中原有 8 個球，抽走一個後應剩 7 個。其次是把「至少一個」直接相加，令兩個都發生的情況被重複計算。',
      commonTrapEn: 'A common error is keeping the original total as the denominator in the second draw without replacement: after removing one of 8 balls, only 7 remain. Adding probabilities directly for "at least one" also double-counts the case where both events occur.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠在機會均等時用有利結果與全部結果之比計算概率。', '能夠用樹形圖和互補事件處理兩步抽取問題。', '能夠計算簡單隨機變量的期望值。'],
      objectivesEn: ['Be able to calculate probability from favourable and total outcomes when outcomes are equally likely.', 'Be able to use tree diagrams and complementary events in two-step sampling problems.', 'Be able to calculate the expected value of a simple random variable.'],
      sectionsZh: [
        {
          heading: '1. 先數清全部結果',
          body: '計算概率前先確定試驗的全部可能結果，並檢查它們是否機會均等。擲一粒公平骰子有 6 個等可能結果；抽球時若球的大小相同，每個球被抽中的機會相同，所以要按球的個數而非顏色種類來數。',
        },
        {
          heading: '2. 樹形圖處理多個步驟',
          body: '連續抽取時，樹形圖每一層代表一步，枝上寫該步的概率。不放回時，下一層的分子和分母都要按已抽走的物件更新。沿一條完整路徑相乘得到該情況的概率，不同路徑若互斥則相加。',
        },
        {
          heading: '3. 互補事件與期望值',
          body: '「至少一個」包含多種情況，直接計算繁瑣，先計「一個都沒有」再用 1 相減通常更簡單。期望值是長期平均結果，把每個可能數值乘以其概率再相加；它可以不是實際會出現的數值，例如擲骰的期望值是 3.5。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Count all outcomes first',
          body: 'Before calculating, identify every possible outcome and check that they are equally likely. A fair die has 6 equally likely outcomes; when balls are the same size, count individual balls rather than colours, because each ball is equally likely to be drawn.',
        },
        {
          heading: '2. Tree diagrams for several steps',
          body: 'In repeated sampling, each level of a tree diagram is one step, with probabilities on the branches. Without replacement, update both numerator and denominator at the next level. Multiply along a complete path, and add the probabilities of mutually exclusive paths.',
        },
        {
          heading: '3. Complements and expected value',
          body: '"At least one" covers many cases, so it is usually easier to find the probability of none and subtract from 1. Expected value is a long-run average: multiply each possible value by its probability and add. It need not be an attainable value, as with 3.5 for a die roll.',
        },
      ],
      quickRefZh: [
        {
          term: '基本概率',
          detail: '$P(E)=\\dfrac{\\text{有利結果}}{\\text{全部結果}}$（機會均等時）',
        },
        {
          term: '互補事件',
          detail: '$P(\\bar{E})=1-P(E)$',
        },
        {
          term: '同時發生',
          detail: '沿樹形圖路徑相乘',
        },
        {
          term: '期望值',
          detail: '$E=\\sum x\\cdot P(x)$',
        },
      ],
      quickRefEn: [
        {
          term: 'Basic probability',
          detail: '$P(E)=\\dfrac{\\text{favourable}}{\\text{total}}$ for equally likely outcomes',
        },
        {
          term: 'Complement',
          detail: '$P(\\bar{E})=1-P(E)$',
        },
        {
          term: 'Both events',
          detail: 'Multiply along a tree-diagram path',
        },
        {
          term: 'Expected value',
          detail: '$E=\\sum x\\cdot P(x)$',
        },
      ],
      workedExampleZh: {
        question: '袋中有 5 個紅球和 3 個藍球。隨機抽出兩個球，不放回。求兩個都是紅球的概率。',
        steps: ['第一次抽到紅球的概率是 $\\dfrac58$。', '不放回，袋中剩 4 個紅球、共 7 個球，第二次抽到紅球的概率是 $\\dfrac47$。', '兩次都要紅球，沿路徑相乘：$\\dfrac58\\times\\dfrac47=\\dfrac{20}{56}=\\dfrac{5}{14}$。'],
        answer: '兩個都是紅球的概率是 $\\dfrac{5}{14}$。',
      },
      workedExampleEn: {
        question: 'A bag contains 5 red balls and 3 blue balls. Two balls are drawn at random without replacement. Find the probability that both are red.',
        steps: ['The probability that the first ball is red is $\\dfrac58$.', 'Without replacement, 4 red balls remain out of 7, so the second probability is $\\dfrac47$.', 'Both draws must be red, so multiply along the path: $\\dfrac58\\times\\dfrac47=\\dfrac{20}{56}=\\dfrac{5}{14}$.'],
        answer: 'The probability that both balls are red is $\\dfrac{5}{14}$.',
      },
      checklistZh: ['我能夠判斷結果是否機會均等。', '我能夠分清放回與不放回。', '我能夠用互補事件處理「至少一個」。', '我能夠計算期望值並檢查概率總和。'],
      checklistEn: ['I can judge whether outcomes are equally likely.', 'I can distinguish sampling with and without replacement.', 'I can use complements for "at least one".', 'I can calculate expected value and check that probabilities sum to 1.'],
    },
    functions: {
      subjectId: 'math',
      topicId: 'functions',
      titleZh: '函數與建模',
      titleEn: 'Functions & Modelling',
      conceptZh: '函數把每個輸入值對應到唯一輸出值，寫作 $y=f(x)$。二次函數的圖像是拋物線，頂點給出最大值或最小值；把實際情境寫成函數後，便可由圖像或代數方法回答最優化問題。',
      conceptEn: 'A function assigns exactly one output to each input, written $y=f(x)$. The graph of a quadratic function is a parabola whose vertex gives a maximum or minimum; modelling a situation as a function lets graphs or algebra answer optimisation questions.',
      mustKnowZh: ['函數記號 $f(a)$ 表示把 $x=a$ 代入 $f(x)$ 後的輸出值，不是 $f$ 乘 $a$。', '二次函數 $f(x)=a(x-h)^2+k$ 的頂點是 $(h,k)$，對稱軸是 $x=h$；$a>0$ 開口向上有最小值，$a<0$ 開口向下有最大值。', '圖像變換：$f(x)+k$ 上移 $k$ 單位，$f(x-h)$ 右移 $h$ 單位，$-f(x)$ 沿 $x$ 軸反射。', '建模時要寫清變量的意義和合理範圍，例如長度必須為正，時間不能為負。'],
      mustKnowEn: ['The notation $f(a)$ means the output when $x=a$ is substituted into $f(x)$; it is not $f$ multiplied by $a$.', 'For $f(x)=a(x-h)^2+k$, the vertex is $(h,k)$ and the axis of symmetry is $x=h$; $a>0$ opens upwards with a minimum, while $a<0$ opens downwards with a maximum.', 'Graph transformations: $f(x)+k$ shifts up by $k$, $f(x-h)$ shifts right by $h$, and $-f(x)$ reflects in the x-axis.', 'In modelling, define each variable and its sensible range, such as positive lengths and non-negative time.'],
      examTipZh: '題目問最大值、最小值或「何時達到」時，把二次函數配成頂點式，答案要同時寫出最值和對應的 $x$ 值。建模題先列變量、寫關係式，再解題，最後檢查答案是否符合情境範圍。',
      examTipEn: 'For a maximum or minimum and when it occurs, complete the square to reach vertex form, and state both the extreme value and the corresponding $x$-value. In modelling questions, define variables, write the relation, solve, and check the answer against the context.',
      commonTrapZh: '把 $f(x)=a(x-h)^2+k$ 的頂點寫成 $(-h,k)$ 是常見錯誤，括號內是 $x-h$，頂點橫坐標就是 $h$。另一個陷阱是求出最值後忘記檢查 $x$ 是否在情境允許範圍內，例如寬度算出負數仍照抄。',
      commonTrapEn: 'Writing the vertex of $f(x)=a(x-h)^2+k$ as $(-h,k)$ is a common error: the bracket is $x-h$, so the vertex has x-coordinate $h$. Another trap is ignoring the allowed range in a model, such as accepting a negative width.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠計算函數值並解釋函數記號。', '能夠用配方法找二次函數的頂點、對稱軸和最值。', '能夠把簡單實際情境建模為函數並檢查答案合理性。'],
      objectivesEn: ['Be able to evaluate functions and interpret function notation.', 'Be able to complete the square to find the vertex, axis of symmetry, and extreme value of a quadratic function.', 'Be able to model a simple real situation as a function and check that the answer is sensible.'],
      sectionsZh: [
        {
          heading: '1. 輸入與輸出的對應',
          body: '函數要求每個輸入只有一個輸出，所以垂直線與函數圖像最多相交一次。計算 $f(3)$ 就是把式中所有 $x$ 換成 3；解 $f(x)=0$ 則是找輸出為零時的輸入，即圖像與 $x$ 軸交點的橫坐標。',
        },
        {
          heading: '2. 頂點式讀出最值',
          body: '把二次函數配成 $a(x-h)^2+k$ 後，由於平方項不小於零，當 $a>0$ 時最小值是 $k$，在 $x=h$ 取得；當 $a<0$ 時最大值是 $k$，同樣在 $x=h$ 取得。頂點式因此同時交代圖像位置和最值。',
        },
        {
          heading: '3. 由情境到函數',
          body: '建模的第一步是選定變量並寫出限制，例如圍欄問題中長和寬要為正。接著用已知關係把目標量寫成單一變量的函數，化簡後用頂點或圖像求最值，最後把數值放回情境解釋單位和意義。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Inputs and outputs',
          body: 'A function gives exactly one output for each input, so a vertical line meets its graph at most once. Evaluating $f(3)$ replaces every $x$ by 3, while solving $f(x)=0$ finds the inputs whose output is zero, namely the x-intercepts.',
        },
        {
          heading: '2. Vertex form gives the extreme value',
          body: 'After completing the square to get $a(x-h)^2+k$, the squared term is never negative. If $a>0$, the minimum is $k$ at $x=h$; if $a<0$, the maximum is $k$ at $x=h$. Vertex form therefore shows both the position of the graph and its extreme value.',
        },
        {
          heading: '3. From context to function',
          body: 'Modelling starts by choosing variables and stating restrictions, such as positive length and width in a fencing problem. Then express the target quantity as a function of one variable, simplify, find the extreme value from the vertex or graph, and interpret the result with units in context.',
        },
      ],
      quickRefZh: [
        {
          term: '函數值',
          detail: '$f(a)$：把 $x=a$ 代入',
        },
        {
          term: '頂點式',
          detail: '$f(x)=a(x-h)^2+k$，頂點 $(h,k)$',
        },
        {
          term: '對稱軸',
          detail: '$x=h$；或 $x=-\\dfrac{b}{2a}$（一般式）',
        },
        {
          term: '上下平移',
          detail: '$y=f(x)+k$：上移 $k$ 單位',
        },
      ],
      quickRefEn: [
        {
          term: 'Function value',
          detail: '$f(a)$: substitute $x=a$',
        },
        {
          term: 'Vertex form',
          detail: '$f(x)=a(x-h)^2+k$, vertex $(h,k)$',
        },
        {
          term: 'Axis of symmetry',
          detail: '$x=h$, or $x=-\\dfrac{b}{2a}$ in general form',
        },
        {
          term: 'Vertical shift',
          detail: '$y=f(x)+k$ shifts the graph up by $k$',
        },
      ],
      workedExampleZh: {
        question: '設 $f(x)=-x^2+4x+1$。求 $f(x)$ 的最大值及取得最大值時的 $x$ 值。',
        steps: ['配方：$f(x)=-(x^2-4x)+1=-(x-2)^2+4+1$。', '即 $f(x)=-(x-2)^2+5$，頂點是 $(2,5)$。', '由於 $-(x-2)^2\\le 0$，當 $x=2$ 時 $f(x)$ 最大，最大值為 5。'],
        answer: '最大值是 5，在 $x=2$ 時取得。',
      },
      workedExampleEn: {
        question: 'Let $f(x)=-x^2+4x+1$. Find the maximum value of $f(x)$ and the value of $x$ at which it occurs.',
        steps: ['Complete the square: $f(x)=-(x^2-4x)+1=-(x-2)^2+4+1$.', 'So $f(x)=-(x-2)^2+5$, with vertex $(2,5)$.', 'Since $-(x-2)^2\\le 0$, $f(x)$ is greatest when $x=2$, and the maximum value is 5.'],
        answer: 'The maximum value is 5, attained at $x=2$.',
      },
      checklistZh: ['我能夠正確代入計算函數值。', '我能夠配方得到頂點式。', '我能夠由 $a$ 的正負判斷最大值或最小值。', '我能夠寫出變量範圍並檢查建模答案。'],
      checklistEn: ['I can substitute correctly to evaluate a function.', 'I can complete the square to obtain vertex form.', 'I can use the sign of $a$ to decide between maximum and minimum.', 'I can state variable ranges and check modelling answers.'],
    },
    trigonometry: {
      subjectId: 'math',
      topicId: 'trigonometry',
      titleZh: '三角函數',
      titleEn: 'Trigonometry',
      conceptZh: '三角函數把角度與邊長比例連繫起來。直角三角形用正弦、餘弦、正切的定義，一般三角形則用正弦定律、餘弦定律和面積公式；解三角方程時還要按象限找出全部角度。',
      conceptEn: 'Trigonometric functions link angles with ratios of sides. Right-angled triangles use the definitions of sine, cosine, and tangent, while general triangles use the sine rule, cosine rule, and area formula; trigonometric equations also require finding every angle by quadrant.',
      mustKnowZh: ['直角三角形中 $\\sin\\theta=\\dfrac{\\text{對邊}}{\\text{斜邊}}$、$\\cos\\theta=\\dfrac{\\text{鄰邊}}{\\text{斜邊}}$、$\\tan\\theta=\\dfrac{\\text{對邊}}{\\text{鄰邊}}$，對邊和鄰邊隨所選角度而定。', '恆等式 $\\sin^2\\theta+\\cos^2\\theta=1$ 及 $\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}$ 可互相換算三個比值。', '正弦定律 $\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}$；餘弦定律 $c^2=a^2+b^2-2ab\\cos C$。', '三角形面積 $=\\dfrac12ab\\sin C$，其中 $C$ 是邊 $a$、$b$ 的夾角。'],
      mustKnowEn: ['In a right-angled triangle, $\\sin\\theta=\\dfrac{\\text{opposite}}{\\text{hypotenuse}}$, $\\cos\\theta=\\dfrac{\\text{adjacent}}{\\text{hypotenuse}}$, and $\\tan\\theta=\\dfrac{\\text{opposite}}{\\text{adjacent}}$, with opposite and adjacent depending on the chosen angle.', 'The identities $\\sin^2\\theta+\\cos^2\\theta=1$ and $\\tan\\theta=\\dfrac{\\sin\\theta}{\\cos\\theta}$ convert between the three ratios.', 'The sine rule is $\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}$; the cosine rule is $c^2=a^2+b^2-2ab\\cos C$.', 'The area of a triangle is $\\dfrac12ab\\sin C$, where $C$ is the included angle between sides $a$ and $b$.'],
      examTipZh: '先畫圖標邊角：已知兩邊夾角求第三邊用餘弦定律，已知一邊一對角用正弦定律。解 $\\sin\\theta=k$ 等方程時，先找銳角解，再按象限寫出範圍內全部解，唔好只按計算機的反三角鍵交一個答案。',
      examTipEn: 'Draw and label the triangle first: use the cosine rule for two sides and the included angle, and the sine rule when a side and its opposite angle are known. For equations such as $\\sin\\theta=k$, find the acute solution, then use quadrants to list every solution in the range instead of reporting only the calculator inverse.',
      commonTrapZh: '用正弦定律求角時可能有兩個解，因為 $\\sin\\theta=\\sin(180^\\circ-\\theta)$，漏掉鈍角解是常見失分位。另一個陷阱是面積公式用了非夾角，或把仰角、俯角畫成與鉛垂線的夾角。',
      commonTrapEn: 'The sine rule can give two possible angles because $\\sin\\theta=\\sin(180^\\circ-\\theta)$; missing the obtuse solution loses marks. Using a non-included angle in the area formula, or measuring angles of elevation from the vertical, are also common traps.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠在直角三角形中選用正弦、餘弦或正切求邊和角。', '能夠用正弦定律、餘弦定律和面積公式解一般三角形。', '能夠在指定範圍內解簡單三角方程並列出全部解。'],
      objectivesEn: ['Be able to choose sine, cosine, or tangent to find sides and angles in right-angled triangles.', 'Be able to solve general triangles with the sine rule, cosine rule, and area formula.', 'Be able to solve simple trigonometric equations over a given range and list all solutions.'],
      sectionsZh: [
        {
          heading: '1. 直角三角形的三個比',
          body: '選定一個銳角後，與它相對的是對邊，旁邊的是鄰邊，最長的是斜邊。已知斜邊和一邊時用正弦或餘弦，已知兩直角邊時用正切；求角則用反三角函數。仰角和俯角都是與水平線的夾角。',
        },
        {
          heading: '2. 一般三角形兩條定律',
          body: '正弦定律連繫邊與對角，適合已知一組邊和對角的情況；餘弦定律是畢氏定理的推廣，適合已知兩邊夾角求第三邊，或已知三邊求角。面積公式 $\\frac12ab\\sin C$ 必須用兩邊的夾角。',
        },
        {
          heading: '3. 象限與多個解',
          body: '正弦、餘弦、正切在四個象限的正負不同，所以同一比值在 $0^\\circ$ 至 $360^\\circ$ 內通常有兩個角度。先用反三角函數找參考角，再按正負號判斷象限，寫出全部解並檢查是否在題目範圍內。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Three ratios in a right-angled triangle',
          body: 'For a chosen acute angle, the side across from it is opposite, the side beside it is adjacent, and the longest side is the hypotenuse. Use sine or cosine when the hypotenuse is involved, tangent for the two shorter sides, and inverse functions to find angles. Angles of elevation and depression are measured from the horizontal.',
        },
        {
          heading: '2. Two rules for general triangles',
          body: 'The sine rule links each side with its opposite angle and suits a known side-angle pair. The cosine rule generalises Pythagoras and suits two sides with the included angle, or three known sides. The area formula $\\frac12ab\\sin C$ must use the included angle.',
        },
        {
          heading: '3. Quadrants and multiple solutions',
          body: 'Sine, cosine, and tangent have different signs in the four quadrants, so one ratio usually gives two angles between $0^\\circ$ and $360^\\circ$. Find the reference angle with the inverse function, use the sign to locate the quadrants, and list every solution in the required range.',
        },
      ],
      quickRefZh: [
        {
          term: '正弦、餘弦、正切',
          detail: '$\\sin\\theta=\\dfrac{\\text{對}}{\\text{斜}}$，$\\cos\\theta=\\dfrac{\\text{鄰}}{\\text{斜}}$，$\\tan\\theta=\\dfrac{\\text{對}}{\\text{鄰}}$',
        },
        {
          term: '恆等式',
          detail: '$\\sin^2\\theta+\\cos^2\\theta=1$',
        },
        {
          term: '正弦定律',
          detail: '$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}$',
        },
        {
          term: '餘弦定律與面積',
          detail: '$c^2=a^2+b^2-2ab\\cos C$；面積 $=\\dfrac12ab\\sin C$',
        },
      ],
      quickRefEn: [
        {
          term: 'Sine, cosine, tangent',
          detail: '$\\sin\\theta=\\dfrac{\\text{opp}}{\\text{hyp}}$, $\\cos\\theta=\\dfrac{\\text{adj}}{\\text{hyp}}$, $\\tan\\theta=\\dfrac{\\text{opp}}{\\text{adj}}$',
        },
        {
          term: 'Identity',
          detail: '$\\sin^2\\theta+\\cos^2\\theta=1$',
        },
        {
          term: 'Sine rule',
          detail: '$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}$',
        },
        {
          term: 'Cosine rule and area',
          detail: '$c^2=a^2+b^2-2ab\\cos C$; area $=\\dfrac12ab\\sin C$',
        },
      ],
      workedExampleZh: {
        question: '解方程 $2\\cos x=1$，其中 $0^\\circ\\le x<360^\\circ$。',
        steps: ['先化簡：$\\cos x=\\dfrac12$。', '參考角是 $\\cos^{-1}\\left(\\dfrac12\\right)=60^\\circ$。', '餘弦在第一和第四象限為正，所以 $x=60^\\circ$ 或 $x=360^\\circ-60^\\circ=300^\\circ$。'],
        answer: '$x=60^\\circ$ 或 $x=300^\\circ$。',
      },
      workedExampleEn: {
        question: 'Solve $2\\cos x=1$ for $0^\\circ\\le x<360^\\circ$.',
        steps: ['Simplify first: $\\cos x=\\dfrac12$.', 'The reference angle is $\\cos^{-1}\\left(\\dfrac12\\right)=60^\\circ$.', 'Cosine is positive in the first and fourth quadrants, so $x=60^\\circ$ or $x=360^\\circ-60^\\circ=300^\\circ$.'],
        answer: '$x=60^\\circ$ or $x=300^\\circ$.',
      },
      checklistZh: ['我能夠按已知邊角選用合適的三角比或定律。', '我能夠正確使用面積公式的夾角。', '我能夠判斷正弦定律求角是否有兩個解。', '我能夠按象限列出三角方程的全部解。'],
      checklistEn: ['I can choose the right ratio or rule from the known sides and angles.', 'I can use the included angle in the area formula.', 'I can check for two possible angles with the sine rule.', 'I can list all solutions of a trigonometric equation by quadrant.'],
    },
    statistics: {
      subjectId: 'math',
      topicId: 'statistics',
      titleZh: '統計',
      titleEn: 'Statistics',
      conceptZh: '統計用平均數、中位數和眾數描述數據的中心，用全距、四分位數間距和標準差描述分散程度。比較兩組數據時，要同時看中心和分散，並留意極端值對平均數的影響。',
      conceptEn: 'Statistics describes the centre of data with the mean, median, and mode, and its spread with the range, interquartile range, and standard deviation. When comparing data sets, consider both centre and spread, and watch how extreme values affect the mean.',
      mustKnowZh: ['平均數 $=\\dfrac{\\text{數據總和}}{\\text{數據數目}}$；分組數據用組中點估算，答案只是近似值。', '中位數是排序後正中間的數；數據數目為偶數時取中間兩數的平均。眾數是出現次數最多的數。', '四分位數間距 $\\text{IQR}=Q_3-Q_1$，不受極端值影響；全距 $=$ 最大值 $-$ 最小值。', '標準分 $z=\\dfrac{x-\\text{平均數}}{\\text{標準差}}$，用來比較來自不同分布的數值。'],
      mustKnowEn: ['The mean is $\\dfrac{\\text{sum of data}}{\\text{number of data}}$; grouped data use class midpoints, so the result is only an estimate.', 'The median is the middle value after ordering; with an even count, average the two middle values. The mode is the most frequent value.', 'The interquartile range is $\\text{IQR}=Q_3-Q_1$ and resists extreme values; the range is maximum minus minimum.', 'A standard score $z=\\dfrac{x-\\text{mean}}{\\text{standard deviation}}$ compares values from different distributions.'],
      examTipZh: '比較題要寫兩句：一句比中心（平均數或中位數），一句比分散（IQR 或標準差），並用題目情境解釋。數據有極端值或分佈偏斜時，中位數和 IQR 比平均數和全距更能代表整體。',
      examTipEn: 'In comparison questions, write two statements: one about centre (mean or median) and one about spread (IQR or standard deviation), interpreted in context. With extreme values or skewed data, the median and IQR represent the data better than the mean and range.',
      commonTrapZh: '求中位數前忘記排序是最基本但常見的錯誤。其次是把分組數據的組中點平均當作準確平均數，或比較兩組數據時只看平均數，完全不提分散程度。',
      commonTrapEn: 'Forgetting to order the data before finding the median is a basic but common error. Treating a grouped-data estimate from class midpoints as exact, or comparing only means with no mention of spread, are also frequent traps.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠計算平均數、中位數、眾數、全距和四分位數間距。', '能夠由累積頻數圖或箱形圖讀出中位數和四分位數。', '能夠用中心和分散程度比較兩組數據，並計算標準分。'],
      objectivesEn: ['Be able to calculate the mean, median, mode, range, and interquartile range.', 'Be able to read the median and quartiles from a cumulative frequency graph or box plot.', 'Be able to compare two data sets using centre and spread, and calculate standard scores.'],
      sectionsZh: [
        {
          heading: '1. 中心的三種量度',
          body: '平均數用齊所有數據，適合大致對稱的分布，但容易被極端值拉偏。中位數只看排序位置，較穩健；眾數適合類別數據或找最常見數值。選哪一個代表中心，要看分布形狀和題目目的。',
        },
        {
          heading: '2. 分散程度',
          body: '全距只用最大值和最小值，簡單但受極端值支配。四分位數間距描述中間一半數據的闊度，配合箱形圖可看偏斜和異常值。標準差量度每個數據與平均數的典型距離，數值越大代表越分散。',
        },
        {
          heading: '3. 圖表與標準分',
          body: '累積頻數圖在總頻數一半處讀中位數，在四分之一和四分之三處讀 $Q_1$、$Q_3$。標準分把數值換成「距離平均數多少個標準差」，因此不同科目、不同量尺的成績也可以公平比較。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Three measures of centre',
          body: 'The mean uses every value and suits roughly symmetric distributions, but extreme values pull it aside. The median depends only on order and is more robust, while the mode suits categories or the most common value. The choice depends on the shape of the distribution and the purpose.',
        },
        {
          heading: '2. Measuring spread',
          body: 'The range uses only the maximum and minimum, so extreme values dominate it. The interquartile range describes the middle half of the data and, with a box plot, reveals skewness and outliers. Standard deviation measures the typical distance from the mean; larger means more spread out.',
        },
        {
          heading: '3. Graphs and standard scores',
          body: 'On a cumulative frequency graph, read the median at half the total frequency and $Q_1$, $Q_3$ at one quarter and three quarters. A standard score expresses a value as a number of standard deviations from the mean, allowing fair comparison across subjects and scales.',
        },
      ],
      quickRefZh: [
        {
          term: '平均數',
          detail: '$\\bar{x}=\\dfrac{\\sum x}{n}$',
        },
        {
          term: '中位數與眾數',
          detail: '排序後中間的數；出現次數最多的數',
        },
        {
          term: '四分位數間距',
          detail: '$\\text{IQR}=Q_3-Q_1$',
        },
        {
          term: '標準分',
          detail: '$z=\\dfrac{x-\\bar{x}}{\\sigma}$',
        },
      ],
      quickRefEn: [
        {
          term: 'Mean',
          detail: '$\\bar{x}=\\dfrac{\\sum x}{n}$',
        },
        {
          term: 'Median and mode',
          detail: 'Middle value after ordering; most frequent value',
        },
        {
          term: 'Interquartile range',
          detail: '$\\text{IQR}=Q_3-Q_1$',
        },
        {
          term: 'Standard score',
          detail: '$z=\\dfrac{x-\\bar{x}}{\\sigma}$',
        },
      ],
      workedExampleZh: {
        question: '一組數據為 4、6、6、9、10。求平均數、中位數、眾數和全距。',
        steps: ['數據已排序。總和 $=4+6+6+9+10=35$，平均數 $=35\\div5=7$。', '共有 5 個數據，中位數是第 3 個，即 6。', '6 出現兩次，次數最多，眾數是 6。', '全距 $=10-4=6$。'],
        answer: '平均數 7，中位數 6，眾數 6，全距 6。',
      },
      workedExampleEn: {
        question: 'A data set is 4, 6, 6, 9, 10. Find the mean, median, mode, and range.',
        steps: ['The data are already ordered. The sum is $4+6+6+9+10=35$, so the mean is $35\\div5=7$.', 'With 5 values, the median is the third value, 6.', 'The value 6 occurs twice, more than any other, so the mode is 6.', 'The range is $10-4=6$.'],
        answer: 'Mean 7, median 6, mode 6, range 6.',
      },
      checklistZh: ['我能夠先排序再找中位數和四分位數。', '我能夠分辨平均數、中位數和眾數的用途。', '我能夠用 IQR 或標準差描述分散。', '我能夠同時用中心和分散比較兩組數據。'],
      checklistEn: ['I can order data before finding the median and quartiles.', 'I can distinguish the uses of mean, median, and mode.', 'I can describe spread with the IQR or standard deviation.', 'I can compare data sets using both centre and spread.'],
    },
    logarithms: {
      subjectId: 'math',
      topicId: 'logarithms',
      titleZh: '對數與指數',
      titleEn: 'Logarithms & Exponents',
      conceptZh: '對數是指數運算的逆運算：若 $a^x=N$，則 $x=\\log_a N$。對數定律把乘除和乘方變成加減和倍數，令指數方程和對數方程可以系統地求解，但真數必須為正。',
      conceptEn: 'A logarithm is the inverse of exponentiation: if $a^x=N$, then $x=\\log_a N$. The laws of logarithms turn multiplication, division, and powers into addition, subtraction, and multiples, so exponential and logarithmic equations can be solved systematically, provided every argument is positive.',
      mustKnowZh: ['定義：$\\log_a N=x\\iff a^x=N$，其中 $a>0$、$a\\ne1$、$N>0$；特別地 $\\log_a1=0$、$\\log_a a=1$。', '對數定律：$\\log_a(MN)=\\log_aM+\\log_aN$，$\\log_a\\dfrac{M}{N}=\\log_aM-\\log_aN$，$\\log_a(M^k)=k\\log_aM$。', '解指數方程時，兩邊取對數把未知數由指數位置拉下來；解對數方程時，先合併成單一對數再化為指數式。', '指數函數 $y=a^x$（$a>1$）遞增且恆正，圖像過 $(0,1)$；對數函數 $y=\\log_a x$ 的定義域是 $x>0$。'],
      mustKnowEn: ['By definition, $\\log_a N=x\\iff a^x=N$ for $a>0$, $a\\ne1$, and $N>0$; in particular $\\log_a1=0$ and $\\log_a a=1$.', 'Laws of logarithms: $\\log_a(MN)=\\log_aM+\\log_aN$, $\\log_a\\dfrac{M}{N}=\\log_aM-\\log_aN$, and $\\log_a(M^k)=k\\log_aM$.', 'To solve an exponential equation, take logarithms of both sides to bring the unknown down from the exponent; to solve a logarithmic equation, combine into one logarithm, then rewrite in exponential form.', 'For $a>1$, $y=a^x$ is increasing and always positive, passing through $(0,1)$; $y=\\log_a x$ is defined only for $x>0$.'],
      examTipZh: '見到未知數在指數位置，先想兩邊取對數；見到兩個對數相加減，先用定律合併。解完對數方程必須逐個根檢查真數是否為正，唔合的根要捨去並寫明理由。',
      examTipEn: 'When the unknown sits in an exponent, take logarithms of both sides; when logarithms are added or subtracted, combine them with the laws first. After solving a logarithmic equation, check every root so that each argument is positive, and reject any root that fails with a stated reason.',
      commonTrapZh: '把 $\\log_a(M+N)$ 拆成 $\\log_aM+\\log_aN$ 是嚴重錯誤，對數定律只處理乘、除、乘方，不處理加減。另一個陷阱是解出負根後不檢查真數，把令真數為負的根也寫進答案。',
      commonTrapEn: 'Splitting $\\log_a(M+N)$ into $\\log_aM+\\log_aN$ is a serious error: the laws handle products, quotients, and powers, not sums. Accepting a root that makes an argument negative, without checking, is another common trap.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠在指數式與對數式之間互換。', '能夠運用對數定律化簡和合併對數式。', '能夠解指數方程和對數方程，並捨去不合根。'],
      objectivesEn: ['Be able to convert between exponential and logarithmic form.', 'Be able to simplify and combine logarithmic expressions using the laws.', 'Be able to solve exponential and logarithmic equations and reject invalid roots.'],
      sectionsZh: [
        {
          heading: '1. 對數回答「幾多次方」',
          body: '$\\log_2 8=3$ 的意思是 2 的 3 次方等於 8。把對數式改寫成指數式，往往是解題的第一步；底數必須為正且不等於 1，真數必須為正，因為正數的任何實數次方都是正數。',
        },
        {
          heading: '2. 定律把乘除變加減',
          body: '由於指數相加對應底數相乘，對數便有乘積定律；同理商對應相減，乘方對應倍數。用定律前要確認底數相同，化簡後若剩下單一對數，便可化為指數式求解。',
        },
        {
          heading: '3. 指數增長與圖像',
          body: '$y=a^x$ 在 $a>1$ 時隨 $x$ 增大而加速上升，常用來描述複利和人口增長；$a$ 介乎 0 與 1 時則衰減。對數函數是它的反函數，圖像沿 $y=x$ 反射，只在 $y$ 軸右邊存在。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. A logarithm asks "what power?"',
          body: '$\\log_2 8=3$ means that 2 raised to the power 3 equals 8. Rewriting a logarithm in exponential form is often the first step. The base must be positive and not 1, and the argument must be positive, because a positive number to any real power stays positive.',
        },
        {
          heading: '2. Laws turn products into sums',
          body: 'Because adding exponents corresponds to multiplying powers, logarithms turn products into sums; similarly quotients become differences and powers become multiples. Check that the bases match before applying the laws, then rewrite a single logarithm in exponential form to solve.',
        },
        {
          heading: '3. Exponential growth and graphs',
          body: 'For $a>1$, $y=a^x$ rises ever faster and models compound interest and population growth; for $a$ between 0 and 1 it decays. The logarithmic function is its inverse, reflected in the line $y=x$, and exists only to the right of the y-axis.',
        },
      ],
      quickRefZh: [
        {
          term: '定義',
          detail: '$\\log_a N=x\\iff a^x=N\\ (N>0)$',
        },
        {
          term: '乘積與商',
          detail: '$\\log_a(MN)=\\log_aM+\\log_aN$；$\\log_a\\dfrac{M}{N}=\\log_aM-\\log_aN$',
        },
        {
          term: '乘方',
          detail: '$\\log_a(M^k)=k\\log_aM$',
        },
        {
          term: '常用對數',
          detail: '$\\log x=\\log_{10}x$',
        },
      ],
      quickRefEn: [
        {
          term: 'Definition',
          detail: '$\\log_a N=x\\iff a^x=N\\ (N>0)$',
        },
        {
          term: 'Product and quotient',
          detail: '$\\log_a(MN)=\\log_aM+\\log_aN$; $\\log_a\\dfrac{M}{N}=\\log_aM-\\log_aN$',
        },
        {
          term: 'Power',
          detail: '$\\log_a(M^k)=k\\log_aM$',
        },
        {
          term: 'Common logarithm',
          detail: '$\\log x=\\log_{10}x$',
        },
      ],
      workedExampleZh: {
        question: '解方程 $\\log_2 x+\\log_2(x-2)=3$。',
        steps: ['真數須為正，所以 $x>0$ 且 $x-2>0$，即 $x>2$。', '用乘積定律合併：$\\log_2[x(x-2)]=3$。', '化為指數式：$x(x-2)=2^3=8$，即 $x^2-2x-8=0$，$(x-4)(x+2)=0$。', '$x=4$ 或 $x=-2$；但 $x>2$，所以捨去 $x=-2$。'],
        answer: '$x=4$。',
      },
      workedExampleEn: {
        question: 'Solve $\\log_2 x+\\log_2(x-2)=3$.',
        steps: ['Arguments must be positive, so $x>0$ and $x-2>0$, giving $x>2$.', 'Combine with the product law: $\\log_2[x(x-2)]=3$.', 'In exponential form, $x(x-2)=2^3=8$, so $x^2-2x-8=0$ and $(x-4)(x+2)=0$.', 'Thus $x=4$ or $x=-2$; since $x>2$, reject $x=-2$.'],
        answer: '$x=4$.',
      },
      checklistZh: ['我能夠互換指數式與對數式。', '我能夠用定律合併同底對數。', '我能夠解指數方程時兩邊取對數。', '我能夠檢查真數並捨去不合根。'],
      checklistEn: ['I can convert between exponential and logarithmic form.', 'I can combine logarithms with the same base using the laws.', 'I can take logarithms of both sides to solve exponential equations.', 'I can check arguments and reject invalid roots.'],
    },
    sequences: {
      subjectId: 'math',
      topicId: 'sequences',
      titleZh: '數列',
      titleEn: 'Sequences',
      conceptZh: '數列是按次序排列的一串數，每一項由它的位置決定。找出通項公式或遞推關係後，便可求任意一項和前若干項之和，唔使逐項寫下去。',
      conceptEn: 'A sequence is an ordered list of numbers in which each term is determined by its position. Once a general term or recurrence relation is found, any term and the sum of the first few terms can be calculated without writing out every term.',
      mustKnowZh: ['通項 $T_n$ 是以項數 $n$ 表示第 $n$ 項的公式；代入 $n=1,2,3$ 應還原首三項。', '遞推關係用前一項（或前幾項）表示下一項，必須同時給出首項才能逐項計算。', '前 $n$ 項和 $S_n=T_1+T_2+\\cdots+T_n$，而且 $T_n=S_n-S_{n-1}$（$n\\ge2$）。', '判斷數列類型先看相鄰項之差是否固定（等差）或之比是否固定（等比）。'],
      mustKnowEn: ['The general term $T_n$ expresses the $n$-th term in terms of $n$; substituting $n=1,2,3$ should reproduce the first three terms.', 'A recurrence relation expresses each term using previous terms and needs the first term before terms can be generated.', 'The sum of the first $n$ terms is $S_n=T_1+T_2+\\cdots+T_n$, and $T_n=S_n-S_{n-1}$ for $n\\ge2$.', 'Classify a sequence by checking whether successive differences are constant (arithmetic) or successive ratios are constant (geometric).'],
      examTipZh: '題目給首幾項要找規律時，先計相鄰差，再計相鄰比，兩者都唔固定才考慮平方、交替正負等模式。寫出通項後立即代入 $n=1,2,3$ 驗證，避免公式差一位。',
      examTipEn: 'When finding a pattern from the first few terms, check successive differences first, then successive ratios, and only then consider squares or alternating signs. Verify any general term by substituting $n=1,2,3$ so the formula is not shifted by one position.',
      commonTrapZh: '把第 $n$ 項公式用在 $n=0$ 開始數，或把 $S_n$ 當成第 $n$ 項，是常見混淆。另外，遞推題只寫關係式而漏首項，答案並不完整，因為沒有起點便定不出數列。',
      commonTrapEn: 'Starting a general-term formula at $n=0$, or treating $S_n$ as the $n$-th term, causes frequent confusion. A recurrence answer without the first term is also incomplete, because the sequence has no starting point.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠由首幾項找出簡單數列的通項。', '能夠用遞推關係和首項逐項求值。', '能夠分辨通項 $T_n$ 與前 $n$ 項和 $S_n$，並互相換算。'],
      objectivesEn: ['Be able to find the general term of a simple sequence from its first few terms.', 'Be able to generate terms from a recurrence relation and first term.', 'Be able to distinguish the general term $T_n$ from the sum $S_n$ and convert between them.'],
      sectionsZh: [
        {
          heading: '1. 位置決定數值',
          body: '數列的每一項都有位置編號，由 1 開始。通項公式把位置 $n$ 變成數值，例如 $T_n=3n-2$ 給出 1、4、7、10。檢查公式時，代入首幾個 $n$ 與題目給的項對照是最快的驗證。',
        },
        {
          heading: '2. 遞推關係逐步生成',
          body: '有些數列用前一項定義下一項，例如 $T_1=2$、$T_{n+1}=2T_n+1$。這類題目要逐項代入，並小心下標：$T_{n+1}$ 是緊接 $T_n$ 的下一項。遞推關係加首項，才完整定義整個數列。',
        },
        {
          heading: '3. 通項與部分和',
          body: '$S_n$ 是首 $n$ 項的總和，不是第 $n$ 項本身。由 $S_n$ 求 $T_n$ 時，用 $T_n=S_n-S_{n-1}$，因為兩個總和相減只剩下最後一項；但 $T_1=S_1$ 要另外處理。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Position determines value',
          body: 'Each term has a position number starting from 1. A general term turns the position $n$ into a value; for example $T_n=3n-2$ gives 1, 4, 7, 10. Substituting the first few values of $n$ and comparing with the given terms is the quickest check.',
        },
        {
          heading: '2. Recurrence generates terms step by step',
          body: 'Some sequences define each term from the previous one, such as $T_1=2$ and $T_{n+1}=2T_n+1$. Substitute term by term and watch the subscripts: $T_{n+1}$ is the term immediately after $T_n$. A recurrence together with its first term defines the whole sequence.',
        },
        {
          heading: '3. General term and partial sums',
          body: '$S_n$ is the total of the first $n$ terms, not the $n$-th term itself. To recover $T_n$ from $S_n$, use $T_n=S_n-S_{n-1}$, since subtracting the two totals leaves only the last term; handle $T_1=S_1$ separately.',
        },
      ],
      quickRefZh: [
        {
          term: '通項',
          detail: '$T_n$：第 $n$ 項的公式',
        },
        {
          term: '遞推關係',
          detail: '$T_{n+1}$ 由 $T_n$ 表示，須給首項 $T_1$',
        },
        {
          term: '前 $n$ 項和',
          detail: '$S_n=T_1+T_2+\\cdots+T_n$',
        },
        {
          term: '由和求項',
          detail: '$T_n=S_n-S_{n-1}\\ (n\\ge2)$',
        },
      ],
      quickRefEn: [
        {
          term: 'General term',
          detail: '$T_n$: formula for the $n$-th term',
        },
        {
          term: 'Recurrence',
          detail: '$T_{n+1}$ from $T_n$, with first term $T_1$ given',
        },
        {
          term: 'Sum of first $n$ terms',
          detail: '$S_n=T_1+T_2+\\cdots+T_n$',
        },
        {
          term: 'Term from sums',
          detail: '$T_n=S_n-S_{n-1}\\ (n\\ge2)$',
        },
      ],
      workedExampleZh: {
        question: '數列由 $T_1=2$ 及 $T_{n+1}=2T_n+1$ 定義。求 $T_4$。',
        steps: ['$T_2=2T_1+1=2(2)+1=5$。', '$T_3=2T_2+1=2(5)+1=11$。', '$T_4=2T_3+1=2(11)+1=23$。'],
        answer: '$T_4=23$。',
      },
      workedExampleEn: {
        question: 'A sequence is defined by $T_1=2$ and $T_{n+1}=2T_n+1$. Find $T_4$.',
        steps: ['$T_2=2T_1+1=2(2)+1=5$.', '$T_3=2T_2+1=2(5)+1=11$.', '$T_4=2T_3+1=2(11)+1=23$.'],
        answer: '$T_4=23$.',
      },
      checklistZh: ['我能夠代入 $n=1,2,3$ 驗證通項。', '我能夠用遞推關係逐項計算。', '我能夠分清 $T_n$ 與 $S_n$。', '我能夠先看差和比來判斷數列類型。'],
      checklistEn: ['I can verify a general term by substituting $n=1,2,3$.', 'I can generate terms from a recurrence relation.', 'I can distinguish $T_n$ from $S_n$.', 'I can check differences and ratios to classify a sequence.'],
    },
    percentage: {
      subjectId: 'math',
      topicId: 'percentage',
      titleZh: '百分數與利率',
      titleEn: 'Percentages & Interest',
      conceptZh: '百分數把比例統一以 100 為分母，方便比較增減。處理連續增減、折扣、盈利和利息時，關鍵是每一步都認清「以哪一個數為 100%」，並用乘數而非直接加減百分數。',
      conceptEn: 'Percentages express proportions with denominator 100, making increases and decreases easy to compare. For successive changes, discounts, profit, and interest, the key is identifying which quantity is 100% at each step and using multipliers rather than adding percentages.',
      mustKnowZh: ['增加 $r\\%$ 的乘數是 $1+\\dfrac{r}{100}$，減少 $r\\%$ 的乘數是 $1-\\dfrac{r}{100}$；連續變化把乘數相乘。', '百分變化 $=\\dfrac{\\text{新值}-\\text{舊值}}{\\text{舊值}}\\times100\\%$，分母永遠是原來的舊值。', '單利息 $I=Prt$；複利息本利和 $A=P\\left(1+\\dfrac{r}{100}\\right)^n$，其中 $r$ 為年利率百分數、$n$ 為年數。', '盈利百分率以成本為基數，折扣百分率以標價為基數，兩者基數不同不可直接相減。'],
      mustKnowEn: ['An increase of $r\\%$ has multiplier $1+\\dfrac{r}{100}$ and a decrease of $r\\%$ has multiplier $1-\\dfrac{r}{100}$; successive changes multiply the multipliers.', 'Percentage change $=\\dfrac{\\text{new}-\\text{old}}{\\text{old}}\\times100\\%$, with the original value always in the denominator.', 'Simple interest is $I=Prt$; compound amount is $A=P\\left(1+\\dfrac{r}{100}\\right)^n$, where $r$ is the annual rate in percent and $n$ is the number of years.', 'Percentage profit is based on cost, while percentage discount is based on marked price; different bases cannot be subtracted directly.'],
      examTipZh: '每一步先寫基數再計數。連續增減題用乘數連乘，一步到位；複利息題先分清問利息還是本利和，並檢查利率是年利率還是每期利率、期數是否要換算。',
      examTipEn: 'State the base quantity before calculating at each step. Use a product of multipliers for successive changes. In compound interest, check whether the question asks for interest or total amount, and whether the rate and number of periods need converting.',
      commonTrapZh: '先升 20% 再跌 20% 不會回到原價，因為第二次的基數已變大，結果是原價的 96%。另一個陷阱是把複利息公式算出的本利和當作利息，忘記減去本金。',
      commonTrapEn: 'A rise of 20% followed by a fall of 20% does not restore the original price, because the second base is larger; the result is 96% of the original. Reporting the compound amount as the interest, without subtracting the principal, is another trap.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠用乘數處理百分增減和連續變化。', '能夠計算百分變化、盈利百分率和折扣。', '能夠分辨單利息與複利息並正確代入公式。'],
      objectivesEn: ['Be able to use multipliers for percentage increases, decreases, and successive changes.', 'Be able to calculate percentage change, percentage profit, and discounts.', 'Be able to distinguish simple from compound interest and apply the formulas correctly.'],
      sectionsZh: [
        {
          heading: '1. 乘數代替加減',
          body: '增加 15% 即乘 1.15，減少 15% 即乘 0.85。連續變化時把各乘數相乘，總乘數大於 1 表示淨增加，小於 1 表示淨減少。這方法避免逐步計算時基數混亂。',
        },
        {
          heading: '2. 基數決定百分率',
          body: '同一差額，相對於不同基數會得出不同百分率。由 80 增至 100 是增加 25%，由 100 跌回 80 卻是減少 20%。所以寫百分變化前，先確認題目以哪一個數作比較基準。',
        },
        {
          heading: '3. 單利息與複利息',
          body: '單利息每期只按本金計算，利息隨時間線性增長。複利息每期按本利和計算，利息本身也生息，增長越來越快；公式 $A=P(1+r/100)^n$ 給出本利和，要求利息再減本金。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Multipliers replace adding percentages',
          body: 'An increase of 15% means multiplying by 1.15, and a decrease of 15% means multiplying by 0.85. For successive changes, multiply the multipliers: a total above 1 is a net increase and below 1 is a net decrease. This avoids confusion about changing bases.',
        },
        {
          heading: '2. The base decides the percentage',
          body: 'The same difference gives different percentages against different bases. Rising from 80 to 100 is a 25% increase, but falling back from 100 to 80 is a 20% decrease. Before writing a percentage change, confirm which quantity is the comparison base.',
        },
        {
          heading: '3. Simple and compound interest',
          body: 'Simple interest is charged only on the principal each period, so it grows linearly with time. Compound interest is charged on the accumulated amount, so interest itself earns interest and growth accelerates; $A=P(1+r/100)^n$ gives the total amount, and interest is found by subtracting the principal.',
        },
      ],
      quickRefZh: [
        {
          term: '百分增減乘數',
          detail: '增 $r\\%$：$\\times\\left(1+\\dfrac{r}{100}\\right)$；減 $r\\%$：$\\times\\left(1-\\dfrac{r}{100}\\right)$',
        },
        {
          term: '百分變化',
          detail: '$\\dfrac{\\text{新}-\\text{舊}}{\\text{舊}}\\times100\\%$',
        },
        {
          term: '單利息',
          detail: '$I=Prt$',
        },
        {
          term: '複利息本利和',
          detail: '$A=P\\left(1+\\dfrac{r}{100}\\right)^n$',
        },
      ],
      quickRefEn: [
        {
          term: 'Change multipliers',
          detail: 'Up $r\\%$: $\\times\\left(1+\\dfrac{r}{100}\\right)$; down $r\\%$: $\\times\\left(1-\\dfrac{r}{100}\\right)$',
        },
        {
          term: 'Percentage change',
          detail: '$\\dfrac{\\text{new}-\\text{old}}{\\text{old}}\\times100\\%$',
        },
        {
          term: 'Simple interest',
          detail: '$I=Prt$',
        },
        {
          term: 'Compound amount',
          detail: '$A=P\\left(1+\\dfrac{r}{100}\\right)^n$',
        },
      ],
      workedExampleZh: {
        question: '一件貨品原價 800 元，先加價 20%，其後按新價八五折出售（即減 15%）。求最後售價及整體百分變化。',
        steps: ['加價後售價 $=800\\times1.20=960$ 元。', '八五折後售價 $=960\\times0.85=816$ 元。', '整體變化 $=\\dfrac{816-800}{800}\\times100\\%=2\\%$，即淨增加 2%。'],
        answer: '最後售價 816 元，整體增加 2%。',
      },
      workedExampleEn: {
        question: 'An item originally costs 800 dollars. Its price is first increased by 20%, then sold at 15% off the new price. Find the final price and the overall percentage change.',
        steps: ['After the increase, the price is $800\\times1.20=960$ dollars.', 'After 15% off, the price is $960\\times0.85=816$ dollars.', 'The overall change is $\\dfrac{816-800}{800}\\times100\\%=2\\%$, a net increase of 2%.'],
        answer: 'The final price is 816 dollars, an overall increase of 2%.',
      },
      checklistZh: ['我能夠寫出增減的乘數。', '我能夠認清每一步的基數。', '我能夠用舊值做分母計百分變化。', '我能夠分清利息與本利和。'],
      checklistEn: ['I can write multipliers for increases and decreases.', 'I can identify the base quantity at each step.', 'I can use the old value as the denominator for percentage change.', 'I can distinguish interest from total amount.'],
    },
    coordinate_geometry: {
      subjectId: 'math',
      topicId: 'coordinate_geometry',
      titleZh: '坐標幾何',
      titleEn: 'Coordinate Geometry',
      conceptZh: '坐標幾何用代數處理平面圖形：距離用畢氏定理，中點取坐標平均，斜率量度傾斜程度。掌握斜率與平行、垂直的關係，便可寫直線方程和證明幾何性質。',
      conceptEn: 'Coordinate geometry uses algebra to handle plane figures: distance comes from Pythagoras, midpoints average the coordinates, and slope measures steepness. With the slope conditions for parallel and perpendicular lines, line equations and geometric proofs become algebraic.',
      mustKnowZh: ['兩點距離 $AB=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$；中點 $\\left(\\dfrac{x_1+x_2}{2},\\dfrac{y_1+y_2}{2}\\right)$。', '斜率 $m=\\dfrac{y_2-y_1}{x_2-x_1}$；水平線斜率 0，鉛垂線斜率不存在（未定義）。', '平行線斜率相等；垂直線斜率乘積 $m_1m_2=-1$（兩線皆非鉛垂時）。', '直線方程：斜截式 $y=mx+c$，點斜式 $y-y_1=m(x-x_1)$；一般式 $ax+by+c=0$。'],
      mustKnowEn: ['The distance is $AB=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$ and the midpoint is $\\left(\\dfrac{x_1+x_2}{2},\\dfrac{y_1+y_2}{2}\\right)$.', 'Slope is $m=\\dfrac{y_2-y_1}{x_2-x_1}$; a horizontal line has slope 0 and a vertical line has undefined slope.', 'Parallel lines have equal slopes; perpendicular lines satisfy $m_1m_2=-1$ when neither is vertical.', 'Line equations: slope-intercept form $y=mx+c$, point-slope form $y-y_1=m(x-x_1)$, and general form $ax+by+c=0$.'],
      examTipZh: '證明題先決定用哪個工具：證平行或垂直計斜率，證等腰或直角計邊長，證平行四邊形可用中點或斜率。寫直線方程時先求斜率，再代入一點，並把答案整理成題目要求的格式。',
      examTipEn: 'Choose the tool before proving: slopes for parallel or perpendicular, lengths for isosceles or right-angled, midpoints or slopes for a parallelogram. For a line equation, find the slope, substitute a point, and present the answer in the requested form.',
      commonTrapZh: '斜率公式分子分母次序不一致會令符號出錯，兩點的 $x$、$y$ 必須按同一點對應相減。其次是把鉛垂線斜率寫成 0；斜率 0 是水平線，鉛垂線斜率未定義，兩者不可混淆。',
      commonTrapEn: 'Mismatched subtraction order in the slope formula flips the sign; the $x$ and $y$ differences must correspond to the same two points in the same order. Writing the slope of a vertical line as 0 is also wrong: slope 0 is horizontal, while a vertical slope is undefined.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠計算兩點距離、中點和斜率。', '能夠用斜率判斷平行與垂直。', '能夠由斜率和一點寫出直線方程。'],
      objectivesEn: ['Be able to calculate distance, midpoint, and slope between two points.', 'Be able to use slopes to judge whether lines are parallel or perpendicular.', 'Be able to write the equation of a line from its slope and a point.'],
      sectionsZh: [
        {
          heading: '1. 距離與中點',
          body: '兩點的水平距離和鉛垂距離構成直角三角形的兩邊，所以距離公式是畢氏定理的坐標版本。中點坐標是兩端點坐標的平均，常用來找圓心、平行四邊形對角線交點等。',
        },
        {
          heading: '2. 斜率與方向',
          body: '斜率是 $y$ 的改變除以 $x$ 的改變，正斜率向右上升，負斜率向右下降，絕對值越大越陡。平行線方向相同所以斜率相等；垂直線斜率互為負倒數，乘積等於 $-1$。',
        },
        {
          heading: '3. 直線方程',
          body: '知道斜率和一點，用點斜式最直接；整理成 $y=mx+c$ 可讀出斜率和 $y$ 截距。判斷一點是否在直線上，把坐標代入方程檢查兩邊是否相等即可。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Distance and midpoint',
          body: 'The horizontal and vertical separations of two points form the legs of a right-angled triangle, so the distance formula is Pythagoras in coordinates. The midpoint averages the endpoint coordinates and is used for centres of circles and diagonal intersections of parallelograms.',
        },
        {
          heading: '2. Slope and direction',
          body: 'Slope is the change in $y$ divided by the change in $x$: positive slopes rise to the right, negative slopes fall, and larger absolute values are steeper. Parallel lines share a direction and hence a slope; perpendicular slopes are negative reciprocals with product $-1$.',
        },
        {
          heading: '3. Equations of lines',
          body: 'Given a slope and a point, point-slope form is the most direct route; rearranging to $y=mx+c$ reveals the slope and y-intercept. To test whether a point lies on a line, substitute its coordinates and check that both sides agree.',
        },
      ],
      quickRefZh: [
        {
          term: '距離',
          detail: '$AB=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$',
        },
        {
          term: '中點',
          detail: '$\\left(\\dfrac{x_1+x_2}{2},\\dfrac{y_1+y_2}{2}\\right)$',
        },
        {
          term: '斜率',
          detail: '$m=\\dfrac{y_2-y_1}{x_2-x_1}$',
        },
        {
          term: '平行與垂直',
          detail: '平行：$m_1=m_2$；垂直：$m_1m_2=-1$',
        },
      ],
      quickRefEn: [
        {
          term: 'Distance',
          detail: '$AB=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$',
        },
        {
          term: 'Midpoint',
          detail: '$\\left(\\dfrac{x_1+x_2}{2},\\dfrac{y_1+y_2}{2}\\right)$',
        },
        {
          term: 'Slope',
          detail: '$m=\\dfrac{y_2-y_1}{x_2-x_1}$',
        },
        {
          term: 'Parallel and perpendicular',
          detail: 'Parallel: $m_1=m_2$; perpendicular: $m_1m_2=-1$',
        },
      ],
      workedExampleZh: {
        question: '設 $A(1,2)$、$B(7,10)$。求 $AB$ 的長度、中點坐標和斜率。',
        steps: ['水平距離 $=7-1=6$，鉛垂距離 $=10-2=8$。', '長度 $AB=\\sqrt{6^2+8^2}=\\sqrt{100}=10$。', '中點 $=\\left(\\dfrac{1+7}{2},\\dfrac{2+10}{2}\\right)=(4,6)$。', '斜率 $=\\dfrac{10-2}{7-1}=\\dfrac86=\\dfrac43$。'],
        answer: '$AB=10$，中點為 $(4,6)$，斜率為 $\\dfrac43$。',
      },
      workedExampleEn: {
        question: 'Let $A(1,2)$ and $B(7,10)$. Find the length $AB$, the midpoint, and the slope of $AB$.',
        steps: ['The horizontal separation is $7-1=6$ and the vertical separation is $10-2=8$.', 'The length is $AB=\\sqrt{6^2+8^2}=\\sqrt{100}=10$.', 'The midpoint is $\\left(\\dfrac{1+7}{2},\\dfrac{2+10}{2}\\right)=(4,6)$.', 'The slope is $\\dfrac{10-2}{7-1}=\\dfrac86=\\dfrac43$.'],
        answer: '$AB=10$, the midpoint is $(4,6)$, and the slope is $\\dfrac43$.',
      },
      checklistZh: ['我能夠用距離公式和中點公式。', '我能夠正確計算斜率的符號。', '我能夠用斜率判斷平行與垂直。', '我能夠寫出直線方程並驗證點在線上。'],
      checklistEn: ['I can use the distance and midpoint formulas.', 'I can get the sign of a slope right.', 'I can judge parallel and perpendicular lines from slopes.', 'I can write a line equation and test whether a point lies on it.'],
    },
    inequalities: {
      subjectId: 'math',
      topicId: 'inequalities',
      titleZh: '不等式',
      titleEn: 'Inequalities',
      conceptZh: '不等式描述一個範圍而非單一數值。解一元一次不等式的步驟與解方程相似，但乘除負數時不等號要反向；二元一次不等式則在坐標平面上表示一個半平面。',
      conceptEn: 'An inequality describes a range rather than a single value. Solving a linear inequality in one variable resembles solving an equation, except that multiplying or dividing by a negative number reverses the sign; an inequality in two variables represents a half-plane.',
      mustKnowZh: ['兩邊加減同一數，不等號方向不變；乘除正數方向不變，乘除負數方向反轉。', '複合不等式要同時滿足兩個條件，解集取交集；「或」連接的條件取聯集。', '在數線上表示解集：嚴格不等式（$<$、$>$）用空心點，非嚴格（$\\le$、$\\ge$）用實心點。', '二元一次不等式先畫邊界直線，再代入測試點決定塗色哪一邊；邊界是否包含在內看不等號有否等號。'],
      mustKnowEn: ['Adding or subtracting the same number keeps the direction; multiplying or dividing by a positive number keeps it, while a negative number reverses it.', 'A compound inequality with "and" takes the intersection of the two solution sets; conditions joined by "or" take the union.', 'On a number line, strict inequalities ($<$, $>$) use open circles and non-strict ones ($\\le$, $\\ge$) use filled circles.', 'For two variables, draw the boundary line and use a test point to choose the shaded side; whether the boundary is included depends on the equality part of the sign.'],
      examTipZh: '解題最後一步檢查不等號方向，尤其剛乘除過負數。應用題求「最少」或「最多」整數時，先解出範圍，再按情境取整數，唔好直接四捨五入不等式的界限。',
      examTipEn: 'Check the direction of the sign as a final step, especially after multiplying or dividing by a negative number. For "at least" or "at most" whole-number answers, solve for the range first, then choose the integer that fits the context instead of rounding the boundary.',
      commonTrapZh: '由 $-2x<6$ 得出 $x<-3$ 是典型錯誤：除以 $-2$ 時不等號要反向，正確是 $x>-3$。另一個陷阱是複合不等式只解一邊，忘記答案要同時滿足兩個條件。',
      commonTrapEn: 'Deducing $x<-3$ from $-2x<6$ is a classic error: dividing by $-2$ reverses the sign, giving $x>-3$. Solving only one side of a compound inequality and forgetting that both conditions must hold is another trap.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠解一元一次不等式並在數線上表示解集。', '能夠解複合不等式並取正確的交集或聯集。', '能夠在坐標平面上表示二元一次不等式的解集。'],
      objectivesEn: ['Be able to solve linear inequalities in one variable and show the solution set on a number line.', 'Be able to solve compound inequalities and take the correct intersection or union.', 'Be able to represent the solution set of a linear inequality in two variables on the coordinate plane.'],
      sectionsZh: [
        {
          heading: '1. 運算規則與反向',
          body: '不等式兩邊做同一加減，大小次序不變；乘除正數也不變。但乘除負數會把數線左右翻轉，例如 $2<3$ 乘 $-1$ 後變成 $-2>-3$，所以不等號必須反向。這是解不等式與解方程最大的分別。',
        },
        {
          heading: '2. 複合不等式與數線',
          body: '「$a<x\\le b$」表示 $x$ 同時大於 $a$ 且不大於 $b$，解集是兩條件的交集。在數線上，空心點表示不包含該點，實心點表示包含；塗色部分就是全部解。',
        },
        {
          heading: '3. 平面上的半平面',
          body: '二元一次不等式如 $x+y\\le5$ 的邊界是直線 $x+y=5$，解集是直線一側的半平面。代入不在邊界上的測試點（常用原點）檢查不等式是否成立，便知塗色哪一邊；有等號時邊界畫實線，否則畫虛線。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Operations and reversal',
          body: 'Adding or subtracting the same quantity on both sides preserves the order, as does multiplying or dividing by a positive number. Multiplying by a negative flips the number line: $2<3$ becomes $-2>-3$, so the sign must reverse. This is the key difference from solving equations.',
        },
        {
          heading: '2. Compound inequalities and the number line',
          body: 'The statement $a<x\\le b$ means $x$ is greater than $a$ and at most $b$ at the same time, so the solution set is an intersection. On a number line, an open circle excludes the endpoint, a filled circle includes it, and the shading shows all solutions.',
        },
        {
          heading: '3. Half-planes',
          body: 'An inequality such as $x+y\\le5$ has boundary line $x+y=5$, and its solutions form the half-plane on one side. Substituting a test point off the boundary, often the origin, shows which side to shade; the boundary is solid when equality is allowed and dashed otherwise.',
        },
      ],
      quickRefZh: [
        {
          term: '乘除負數',
          detail: '不等號反向：$-2x<6\\Rightarrow x>-3$',
        },
        {
          term: '數線表示',
          detail: '嚴格不等式空心點，非嚴格實心點',
        },
        {
          term: '複合不等式',
          detail: '「且」取交集，「或」取聯集',
        },
        {
          term: '半平面',
          detail: '畫邊界直線，代測試點定塗色一邊',
        },
      ],
      quickRefEn: [
        {
          term: 'Negative multiplier',
          detail: 'Reverse the sign: $-2x<6\\Rightarrow x>-3$',
        },
        {
          term: 'Number line',
          detail: 'Open circle for strict, filled circle for non-strict',
        },
        {
          term: 'Compound inequalities',
          detail: '"And" means intersection, "or" means union',
        },
        {
          term: 'Half-plane',
          detail: 'Draw the boundary and test a point to choose the side',
        },
      ],
      workedExampleZh: {
        question: '解複合不等式 $3(x-1)\\le12$ 且 $x+4>1$。',
        steps: ['第一式：$3x-3\\le12$，$3x\\le15$，得 $x\\le5$。', '第二式：$x>1-4$，得 $x>-3$。', '兩條件同時成立，取交集：$-3<x\\le5$。'],
        answer: '解集為 $-3<x\\le5$。',
      },
      workedExampleEn: {
        question: 'Solve the compound inequality $3(x-1)\\le12$ and $x+4>1$.',
        steps: ['From the first inequality, $3x-3\\le12$, so $3x\\le15$ and $x\\le5$.', 'From the second, $x>1-4$, so $x>-3$.', 'Both conditions must hold, so take the intersection: $-3<x\\le5$.'],
        answer: 'The solution set is $-3<x\\le5$.',
      },
      checklistZh: ['我能夠在乘除負數時反轉不等號。', '我能夠在數線上正確表示解集。', '我能夠取複合不等式的交集或聯集。', '我能夠用測試點決定半平面塗色一邊。'],
      checklistEn: ['I can reverse the sign when multiplying or dividing by a negative number.', 'I can show a solution set correctly on a number line.', 'I can take intersections and unions for compound inequalities.', 'I can use a test point to choose the correct half-plane.'],
    },
    circles: {
      subjectId: 'math',
      topicId: 'circles',
      titleZh: '圓的幾何特性',
      titleEn: 'Properties of Circles',
      conceptZh: '圓的幾何特性圍繞弦、弧、圓心角、圓周角和切線。解題時先找圓心和半徑，再把角度關係對應到同一段弧，通常便可逐步推出所求角度或長度。',
      conceptEn: 'Circle geometry centres on chords, arcs, angles at the centre and circumference, and tangents. Locate the centre and radii first, then match angle relationships to the same arc to deduce the required angle or length step by step.',
      mustKnowZh: ['圓心角是同弧圓周角的兩倍；同一段弧所對的圓周角相等。', '半圓上的圓周角是直角：若 $AB$ 是直徑，圓上任何點 $C$ 都有 $\\angle ACB=90^\\circ$。', '圓內接四邊形對角互補（和為 $180^\\circ$），外角等於內對角。', '切線與過切點的半徑垂直；由圓外一點引的兩條切線長度相等。垂徑定理：圓心到弦的垂線平分該弦。'],
      mustKnowEn: ['The angle at the centre is twice the angle at the circumference on the same arc; angles in the same segment are equal.', 'The angle in a semicircle is a right angle: if $AB$ is a diameter, then $\\angle ACB=90^\\circ$ for any point $C$ on the circle.', 'Opposite angles of a cyclic quadrilateral sum to $180^\\circ$, and an exterior angle equals the interior opposite angle.', 'A tangent is perpendicular to the radius at the point of contact; tangents from a common external point are equal in length. The perpendicular from the centre to a chord bisects the chord.'],
      examTipZh: '每寫一個角度結論，旁邊註明理由和所對的弧，證明題的分數往往在理由。圖中有直徑先想直角，有切線先連半徑，有弦先考慮圓心垂線平分弦。',
      examTipEn: 'Annotate each angle conclusion with its reason and the arc involved; in proof questions the marks often sit in the reasons. A diameter suggests a right angle, a tangent suggests joining the radius, and a chord suggests the perpendicular from the centre.',
      commonTrapZh: '把圓心角與圓周角的兩倍關係用反，或用在不同弧上，是最常見錯誤，必須確認兩角對同一段弧。其次是忘記切線垂直的是過切點的半徑，而不是隨意一條半徑。',
      commonTrapEn: 'Reversing the double-angle relation, or applying it to different arcs, is the commonest error; both angles must stand on the same arc. Forgetting that a tangent is perpendicular to the radius through its point of contact, not just any radius, is another trap.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠運用圓心角、圓周角和同弧角的關係求角度。', '能夠運用半圓直角和圓內接四邊形對角互補。', '能夠運用切線性質和垂徑定理求長度與角度。'],
      objectivesEn: ['Be able to use angles at the centre, at the circumference, and in the same segment.', 'Be able to use the right angle in a semicircle and supplementary opposite angles of a cyclic quadrilateral.', 'Be able to use tangent properties and the perpendicular-from-centre theorem for lengths and angles.'],
      sectionsZh: [
        {
          heading: '1. 弧與角的對應',
          body: '圓周角的大小由它所對的弧決定：同弧的圓周角相等，圓心角則是它們的兩倍。解題時先指出每個角對哪段弧，再套用關係，可避免把不同弧的角混在一起。',
        },
        {
          heading: '2. 直徑與圓內接四邊形',
          body: '直徑所對的圓周角是直角，所以圖中一見直徑和圓上點，便可造出直角三角形再用畢氏定理或三角比。四點共圓時，對角互補；反過來，若四邊形一組對角互補，四點共圓。',
        },
        {
          heading: '3. 切線與弦',
          body: '切線只與圓相交於一點，並與過切點的半徑垂直，因此連起半徑便得到直角。圓心到弦的垂線平分弦，配合半徑和畢氏定理，可求弦長或圓心到弦的距離。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Matching angles to arcs',
          body: 'An angle at the circumference is determined by the arc it stands on: angles on the same arc are equal, and the angle at the centre is twice as large. Naming the arc for each angle before applying a theorem prevents mixing angles from different arcs.',
        },
        {
          heading: '2. Diameters and cyclic quadrilaterals',
          body: 'The angle in a semicircle is a right angle, so a diameter with a point on the circle creates a right-angled triangle for Pythagoras or trigonometry. When four points are concyclic, opposite angles are supplementary; conversely, supplementary opposite angles imply the points are concyclic.',
        },
        {
          heading: '3. Tangents and chords',
          body: 'A tangent meets the circle at one point and is perpendicular to the radius there, so joining that radius creates a right angle. The perpendicular from the centre bisects a chord, and with a radius and Pythagoras it gives chord lengths or distances from the centre.',
        },
      ],
      quickRefZh: [
        {
          term: '圓心角',
          detail: '同弧圓心角 $=$ 圓周角的兩倍',
        },
        {
          term: '半圓角',
          detail: '直徑所對圓周角 $=90^\\circ$',
        },
        {
          term: '圓內接四邊形',
          detail: '對角和 $=180^\\circ$',
        },
        {
          term: '切線',
          detail: '與過切點的半徑垂直',
        },
      ],
      quickRefEn: [
        {
          term: 'Angle at centre',
          detail: 'Twice the angle at the circumference on the same arc',
        },
        {
          term: 'Angle in semicircle',
          detail: 'Angle on a diameter $=90^\\circ$',
        },
        {
          term: 'Cyclic quadrilateral',
          detail: 'Opposite angles sum to $180^\\circ$',
        },
        {
          term: 'Tangent',
          detail: 'Perpendicular to the radius at the point of contact',
        },
      ],
      workedExampleZh: {
        question: '$O$ 為圓心，$A$、$B$、$C$、$D$ 在圓上，$C$ 和 $D$ 分別在弧 $AB$ 的兩側。已知 $\\angle AOB=110^\\circ$，求 $\\angle ACB$ 和 $\\angle ADB$。',
        steps: ['$\\angle ACB$ 與圓心角 $\\angle AOB$ 對同一段弧 $AB$。', '圓周角是圓心角的一半：$\\angle ACB=110^\\circ\\div2=55^\\circ$。', '$ACBD$ 是圓內接四邊形，對角互補：$\\angle ADB=180^\\circ-55^\\circ=125^\\circ$。'],
        answer: '$\\angle ACB=55^\\circ$，$\\angle ADB=125^\\circ$。',
      },
      workedExampleEn: {
        question: '$O$ is the centre of a circle through $A$, $B$, $C$, and $D$, with $C$ and $D$ on opposite arcs $AB$. Given $\\angle AOB=110^\\circ$, find $\\angle ACB$ and $\\angle ADB$.',
        steps: ['$\\angle ACB$ and the central angle $\\angle AOB$ stand on the same arc $AB$.', 'The angle at the circumference is half the angle at the centre: $\\angle ACB=110^\\circ\\div2=55^\\circ$.', '$ACBD$ is a cyclic quadrilateral, so opposite angles are supplementary: $\\angle ADB=180^\\circ-55^\\circ=125^\\circ$.'],
        answer: '$\\angle ACB=55^\\circ$ and $\\angle ADB=125^\\circ$.',
      },
      checklistZh: ['我能夠指出每個角所對的弧。', '我能夠運用圓心角兩倍於圓周角。', '我能夠辨認半圓直角和圓內接四邊形。', '我能夠連半徑處理切線問題。'],
      checklistEn: ['I can identify the arc each angle stands on.', 'I can apply the double-angle relation at the centre.', 'I can spot right angles in semicircles and cyclic quadrilaterals.', 'I can join the radius to handle tangent problems.'],
    },
    trig_3d: {
      subjectId: 'math',
      topicId: 'trig_3d',
      titleZh: '三維三角學',
      titleEn: '3D Trigonometry',
      conceptZh: '三維三角學把立體問題化為平面直角三角形。關鍵是找投影：直線與平面的夾角，是該直線與它在平面上投影的夾角；兩平面的夾角則在交線上取兩條垂線量度。',
      conceptEn: 'Three-dimensional trigonometry reduces solid problems to plane right-angled triangles. The key is projection: the angle between a line and a plane is the angle between the line and its projection on the plane, and the angle between two planes is measured by perpendiculars to their line of intersection.',
      mustKnowZh: ['直線與平面的夾角：先作直線在平面上的投影，夾角介乎 $0^\\circ$ 與 $90^\\circ$ 之間。', '兩平面的夾角：在交線上取一點，在兩平面內各作交線的垂線，兩垂線的夾角即是。', '長方體空間對角線長 $=\\sqrt{a^2+b^2+c^2}$，其中 $a$、$b$、$c$ 是三邊長。', '解題步驟：畫立體圖、標出直角三角形、求所需邊長、最後用三角比求角。'],
      mustKnowEn: ['Angle between a line and a plane: project the line onto the plane first; the angle lies between $0^\\circ$ and $90^\\circ$.', 'Angle between two planes: at a point on their line of intersection, draw perpendiculars to that line in each plane; the angle between those perpendiculars is the required angle.', 'The space diagonal of a cuboid is $\\sqrt{a^2+b^2+c^2}$ for side lengths $a$, $b$, and $c$.', 'Method: sketch the solid, identify the right-angled triangle, find the needed lengths, then apply a trigonometric ratio.'],
      examTipZh: '卷一三維題通常先問一條邊長、再問一個角，邊長往往是下一問的踏腳石。作答時畫出或描述所用的直角三角形，並寫明哪條是投影，評卷員才跟得上你的角度定義。',
      examTipEn: 'Paper 1 three-dimensional questions usually ask for a length first and then an angle, with the length as a stepping stone. Sketch or describe the right-angled triangle you use and name the projection, so the marker can follow your definition of the angle.',
      commonTrapZh: '把直線與鉛垂線的夾角當成直線與水平面的夾角，是最常見錯誤，兩者互餘而非相等。其次是兩平面夾角隨意取兩條線量度，忘記兩線都要垂直於交線。',
      commonTrapEn: 'Taking the angle between a line and the vertical as its angle with the horizontal plane is a common error; the two angles are complementary, not equal. Measuring the angle between planes with arbitrary lines, instead of perpendiculars to the intersection, is another trap.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠找出直線在平面上的投影並求兩者夾角。', '能夠用交線垂線求兩平面的夾角。', '能夠計算長方體的空間對角線和有關角度。'],
      objectivesEn: ['Be able to find the projection of a line on a plane and the angle between them.', 'Be able to find the angle between two planes using perpendiculars to their intersection.', 'Be able to calculate space diagonals of cuboids and related angles.'],
      sectionsZh: [
        {
          heading: '1. 投影定義夾角',
          body: '直線與平面的夾角不能直接在立體中量度，要先把直線投影到平面上。投影是直線各點垂足的連線；原直線、投影和垂線構成直角三角形，所需夾角在投影與原直線之間。',
        },
        {
          heading: '2. 兩平面的夾角',
          body: '兩平面相交於一條直線。在交線上任取一點，分別在兩平面內作交線的垂線，兩垂線之間的角就是兩平面的夾角。選點時通常挑能形成直角三角形的位置，方便計算。',
        },
        {
          heading: '3. 化立體為平面三角形',
          body: '無論求長度還是角度，最後都落在一個平面直角三角形上。先用畢氏定理求投影長或斜邊，再選正弦、餘弦或正切。畫圖時把直角標清楚，可避免用錯邊。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Projection defines the angle',
          body: 'The angle between a line and a plane is found through projection: drop perpendiculars from points on the line to the plane and join their feet. The original line, its projection, and a perpendicular form a right-angled triangle, and the required angle sits between the line and its projection.',
        },
        {
          heading: '2. Angle between two planes',
          body: 'Two planes meet in a line of intersection. At any point on that line, draw a perpendicular to it in each plane; the angle between those perpendiculars is the angle between the planes. Choose the point where a convenient right-angled triangle appears.',
        },
        {
          heading: '3. Reducing solids to plane triangles',
          body: 'Every length or angle calculation ends in a plane right-angled triangle. Use Pythagoras for the projection or hypotenuse first, then choose sine, cosine, or tangent. Marking the right angle clearly on the sketch prevents using the wrong sides.',
        },
      ],
      quickRefZh: [
        {
          term: '線面夾角',
          detail: '直線與其投影的夾角',
        },
        {
          term: '面面夾角',
          detail: '交線上兩條垂線的夾角',
        },
        {
          term: '空間對角線',
          detail: '$\\sqrt{a^2+b^2+c^2}$',
        },
        {
          term: '投影長',
          detail: '先用畢氏定理求底面對角線',
        },
      ],
      quickRefEn: [
        {
          term: 'Line-plane angle',
          detail: 'Angle between the line and its projection',
        },
        {
          term: 'Plane-plane angle',
          detail: 'Angle between perpendiculars to the intersection',
        },
        {
          term: 'Space diagonal',
          detail: '$\\sqrt{a^2+b^2+c^2}$',
        },
        {
          term: 'Projection length',
          detail: 'Find the base diagonal by Pythagoras first',
        },
      ],
      workedExampleZh: {
        question: '長方體底面長 3 cm、闊 4 cm，高 12 cm。求空間對角線與底面的夾角，準確至一位小數。',
        steps: ['底面對角線是空間對角線在底面的投影，長 $=\\sqrt{3^2+4^2}=5$ cm。', '設夾角為 $\\theta$，在直角三角形中對邊是高 12 cm，鄰邊是投影 5 cm。', '$\\tan\\theta=\\dfrac{12}{5}=2.4$，所以 $\\theta=\\tan^{-1}(2.4)\\approx67.4^\\circ$。'],
        answer: '夾角約為 $67.4^\\circ$。',
      },
      workedExampleEn: {
        question: 'A cuboid has base 3 cm by 4 cm and height 12 cm. Find the angle between a space diagonal and the base, correct to one decimal place.',
        steps: ['The base diagonal is the projection of the space diagonal, with length $\\sqrt{3^2+4^2}=5$ cm.', 'Let the angle be $\\theta$. In the right-angled triangle, the opposite side is the height 12 cm and the adjacent side is the projection 5 cm.', '$\\tan\\theta=\\dfrac{12}{5}=2.4$, so $\\theta=\\tan^{-1}(2.4)\\approx67.4^\\circ$.'],
        answer: 'The angle is about $67.4^\\circ$.',
      },
      checklistZh: ['我能夠找出直線的投影。', '我能夠定義並計算線面夾角。', '我能夠用交線垂線處理面面夾角。', '我能夠先求邊長再用三角比求角。'],
      checklistEn: ['I can find the projection of a line on a plane.', 'I can define and calculate a line-plane angle.', 'I can handle plane-plane angles with perpendiculars to the intersection.', 'I can find lengths first, then use a trigonometric ratio for the angle.'],
    },
    permutation_combination: {
      subjectId: 'math',
      topicId: 'permutation_combination',
      titleZh: '排列與組合',
      titleEn: 'Permutations & Combinations',
      conceptZh: '排列與組合是系統地數算選法的方法。次序重要用排列，只選成員不理次序用組合；分階段完成的選法用乘法原理，互斥的情況用加法原理。',
      conceptEn: 'Permutations and combinations count selections systematically. Use permutations when order matters and combinations when only membership matters; multiply for stages that all happen, and add for mutually exclusive cases.',
      mustKnowZh: ['乘法原理：分階段完成且每階段都要做，方法數相乘；加法原理：情況互斥，方法數相加。', '排列 $P^n_r=\\dfrac{n!}{(n-r)!}$：由 $n$ 件不同物件選 $r$ 件並排序。', '組合 $C^n_r=\\dfrac{n!}{r!(n-r)!}$：由 $n$ 件不同物件選 $r$ 件，不理次序。', '階乘 $n!=n\\times(n-1)\\times\\cdots\\times1$，並定義 $0!=1$；$C^n_r=C^n_{n-r}$。'],
      mustKnowEn: ['Multiplication principle: multiply the numbers of ways for stages that all take place. Addition principle: add for mutually exclusive cases.', 'Permutations $P^n_r=\\dfrac{n!}{(n-r)!}$ count choosing $r$ of $n$ distinct objects and arranging them in order.', 'Combinations $C^n_r=\\dfrac{n!}{r!(n-r)!}$ count choosing $r$ of $n$ distinct objects regardless of order.', 'Factorial $n!=n\\times(n-1)\\times\\cdots\\times1$ with $0!=1$, and $C^n_r=C^n_{n-r}$.'],
      examTipZh: '動手前先問兩條問題：次序算唔算不同結果？選法是分階段定分情況？有特殊限制（例如某人必須入選、兩人不能相鄰）時，先處理受限制的部分，再處理其餘。',
      examTipEn: 'Ask two questions before counting: does order create a different outcome, and are the choices stages or separate cases? With restrictions, such as a person who must be chosen or two people who cannot sit together, handle the restricted part first.',
      commonTrapZh: '組委員會用排列、排座位用組合，是把兩者用反的典型錯誤。其次是「至少」類題目逐個情況硬數，容易漏數；改用總數減去不符合的情況通常更可靠。',
      commonTrapEn: 'Using permutations for a committee or combinations for seating reverses the two ideas. Counting "at least" cases one by one also invites omissions; subtracting the unwanted cases from the total is usually safer.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠用加法和乘法原理數算選法。', '能夠分辨排列與組合並正確套用公式。', '能夠處理有簡單限制條件的選取和排列問題。'],
      objectivesEn: ['Be able to count selections with the addition and multiplication principles.', 'Be able to distinguish permutations from combinations and apply the formulas.', 'Be able to handle selections and arrangements with simple restrictions.'],
      sectionsZh: [
        {
          heading: '1. 先分清階段與情況',
          body: '一件事分幾步完成、每步都要做，用乘法原理；一件事有幾種互斥做法、只選其一，用加法原理。把題目拆成「和」與「或」的結構，是數算的第一步。',
        },
        {
          heading: '2. 次序決定用哪條公式',
          body: '排隊、頒獎名次、組成密碼都講次序，用排列；選委員、抽樣本、握手次數不講次序，用組合。組合可理解為排列再除以內部排序數 $r!$，所以 $C^n_r=P^n_r/r!$。',
        },
        {
          heading: '3. 限制條件先行',
          body: '某人必須入選，就先把他放入再選其餘；某人不能入選，就先把他剔除。兩人相鄰可把他們綁成一組再排列，最後乘組內次序；不相鄰則用總數減相鄰數。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Stages versus cases',
          body: 'When a task is done in stages and every stage happens, multiply the numbers of ways. When there are mutually exclusive alternatives and only one is chosen, add them. Splitting a problem into "and" and "or" structure is the first counting step.',
        },
        {
          heading: '2. Order decides the formula',
          body: 'Queues, prize rankings, and codes depend on order, so they use permutations. Committees, samples, and handshakes ignore order, so they use combinations. A combination is a permutation divided by the $r!$ internal orders, giving $C^n_r=P^n_r/r!$.',
        },
        {
          heading: '3. Handle restrictions first',
          body: 'If someone must be chosen, include them first and select the rest; if someone is excluded, remove them first. For two people together, treat them as one block, arrange, then multiply by their internal order; for apart, subtract the together count from the total.',
        },
      ],
      quickRefZh: [
        {
          term: '乘法原理',
          detail: '各階段方法數相乘',
        },
        {
          term: '加法原理',
          detail: '互斥情況方法數相加',
        },
        {
          term: '排列',
          detail: '$P^n_r=\\dfrac{n!}{(n-r)!}$',
        },
        {
          term: '組合',
          detail: '$C^n_r=\\dfrac{n!}{r!(n-r)!}$',
        },
      ],
      quickRefEn: [
        {
          term: 'Multiplication principle',
          detail: 'Multiply ways across stages',
        },
        {
          term: 'Addition principle',
          detail: 'Add ways across mutually exclusive cases',
        },
        {
          term: 'Permutations',
          detail: '$P^n_r=\\dfrac{n!}{(n-r)!}$',
        },
        {
          term: 'Combinations',
          detail: '$C^n_r=\\dfrac{n!}{r!(n-r)!}$',
        },
      ],
      workedExampleZh: {
        question: '由 5 名男生和 6 名女生中選出 2 名男生和 3 名女生組成小組。求選法數目。',
        steps: ['選男生的方法有 $C^5_2=\\dfrac{5\\times4}{2\\times1}=10$ 種。', '選女生的方法有 $C^6_3=\\dfrac{6\\times5\\times4}{3\\times2\\times1}=20$ 種。', '兩部分都要完成，用乘法原理：$10\\times20=200$ 種。'],
        answer: '共有 200 種選法。',
      },
      workedExampleEn: {
        question: 'A group of 2 boys and 3 girls is chosen from 5 boys and 6 girls. Find the number of ways.',
        steps: ['The boys can be chosen in $C^5_2=\\dfrac{5\\times4}{2\\times1}=10$ ways.', 'The girls can be chosen in $C^6_3=\\dfrac{6\\times5\\times4}{3\\times2\\times1}=20$ ways.', 'Both parts must happen, so multiply: $10\\times20=200$ ways.'],
        answer: 'There are 200 ways.',
      },
      checklistZh: ['我能夠分清階段用乘、情況用加。', '我能夠判斷次序是否重要。', '我能夠正確計算排列和組合數。', '我能夠先處理限制條件再數算。'],
      checklistEn: ['I can multiply for stages and add for cases.', 'I can judge whether order matters.', 'I can evaluate permutations and combinations correctly.', 'I can handle restrictions before counting the rest.'],
    },
    locus: {
      subjectId: 'math',
      topicId: 'locus',
      titleZh: '軌跡與坐標',
      titleEn: 'Locus & Coordinates',
      conceptZh: '軌跡是滿足某幾何條件的所有點組成的圖形。把條件翻譯成坐標方程，便可由代數描述直線或圓；常見條件包括與定點距離固定、與兩定點等距、與定直線等距。',
      conceptEn: 'A locus is the set of all points satisfying a geometric condition. Translating the condition into a coordinate equation describes a line or circle algebraically; common conditions include fixed distance from a point, equal distance from two points, and equal distance from a line.',
      mustKnowZh: ['與定點 $(h,k)$ 距離為 $r$ 的軌跡是圓 $(x-h)^2+(y-k)^2=r^2$。', '與兩定點等距的軌跡是兩點連線段的垂直平分線。', '與兩條相交直線等距的軌跡是兩直線夾角的角平分線（有兩條，互相垂直）。', '求軌跡方程的步驟：設動點 $P(x,y)$、按條件列方程、化簡、描述圖形。'],
      mustKnowEn: ['The locus of points at distance $r$ from $(h,k)$ is the circle $(x-h)^2+(y-k)^2=r^2$.', 'The locus of points equidistant from two fixed points is the perpendicular bisector of the segment joining them.', 'The locus of points equidistant from two intersecting lines consists of the two angle bisectors, which are perpendicular.', 'To find a locus equation: let the moving point be $P(x,y)$, write the condition as an equation, simplify, and describe the shape.'],
      examTipZh: '題目問「描述軌跡」要答圖形名稱和關鍵元素，例如圓心和半徑、或直線通過哪點。問方程則設 $P(x,y)$ 列式化簡，唔好一開始就猜圖形。',
      examTipEn: 'When asked to describe a locus, name the shape and its key features, such as centre and radius or a point the line passes through. When asked for an equation, set $P(x,y)$, write the condition, and simplify instead of guessing the shape first.',
      commonTrapZh: '把 $(x-h)^2+(y-k)^2=r^2$ 的圓心讀成 $(-h,-k)$ 是常見錯誤，括號內減號後的數才是圓心坐標。其次是等距軌跡只寫一條角平分線，漏了另一條。',
      commonTrapEn: 'Reading the centre of $(x-h)^2+(y-k)^2=r^2$ as $(-h,-k)$ is a common error; the numbers after the minus signs are the centre coordinates. Giving only one angle bisector for an equidistant locus, and missing the second, is another trap.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠辨認常見軌跡條件對應的圖形。', '能夠由條件列出軌跡方程並化簡。', '能夠由圓的方程讀出圓心和半徑。'],
      objectivesEn: ['Be able to match common locus conditions with their shapes.', 'Be able to write and simplify a locus equation from a condition.', 'Be able to read the centre and radius from the equation of a circle.'],
      sectionsZh: [
        {
          heading: '1. 條件決定圖形',
          body: '動點保持與定點距離不變，軌跡是圓；保持與兩定點等距，軌跡是垂直平分線；保持與定直線距離不變，軌跡是兩條平行線。先認條件類型，便知圖形大概形狀。',
        },
        {
          heading: '2. 坐標法列方程',
          body: '設動點為 $P(x,y)$，把距離或等距條件用距離公式寫出來，平方消去根號後化簡。二次項互相抵消時軌跡是直線；剩下 $x^2+y^2$ 項時軌跡通常是圓。',
        },
        {
          heading: '3. 圓方程讀圓心半徑',
          body: '標準式 $(x-h)^2+(y-k)^2=r^2$ 直接給出圓心 $(h,k)$ 和半徑 $r$。一般式 $x^2+y^2+Dx+Ey+F=0$ 要配方才讀得出圓心，半徑平方是 $(D/2)^2+(E/2)^2-F$。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. The condition decides the shape',
          body: 'A point keeping a fixed distance from a fixed point traces a circle; equidistant from two points, it traces a perpendicular bisector; at fixed distance from a line, it traces two parallel lines. Recognising the condition type predicts the shape.',
        },
        {
          heading: '2. Writing the equation in coordinates',
          body: 'Let the moving point be $P(x,y)$ and write the distance condition with the distance formula, squaring to remove roots before simplifying. If the quadratic terms cancel, the locus is a line; if $x^2+y^2$ terms remain, it is usually a circle.',
        },
        {
          heading: '3. Reading centre and radius',
          body: 'The standard form $(x-h)^2+(y-k)^2=r^2$ gives centre $(h,k)$ and radius $r$ directly. The general form $x^2+y^2+Dx+Ey+F=0$ needs completing the square, with radius squared equal to $(D/2)^2+(E/2)^2-F$.',
        },
      ],
      quickRefZh: [
        {
          term: '定距軌跡',
          detail: '圓：$(x-h)^2+(y-k)^2=r^2$',
        },
        {
          term: '兩點等距',
          detail: '連線段的垂直平分線',
        },
        {
          term: '兩線等距',
          detail: '兩條角平分線',
        },
        {
          term: '動點設法',
          detail: '設 $P(x,y)$，按條件列方程',
        },
      ],
      quickRefEn: [
        {
          term: 'Fixed distance',
          detail: 'Circle: $(x-h)^2+(y-k)^2=r^2$',
        },
        {
          term: 'Equidistant from two points',
          detail: 'Perpendicular bisector of the segment',
        },
        {
          term: 'Equidistant from two lines',
          detail: 'The two angle bisectors',
        },
        {
          term: 'Moving point',
          detail: 'Let $P(x,y)$ and write the condition as an equation',
        },
      ],
      workedExampleZh: {
        question: '動點 $P(x,y)$ 與 $A(0,0)$ 和 $B(6,4)$ 等距。求 $P$ 的軌跡方程。',
        steps: ['條件是 $PA=PB$，平方後 $PA^2=PB^2$。', '$x^2+y^2=(x-6)^2+(y-4)^2$。', '展開右邊：$x^2+y^2=x^2-12x+36+y^2-8y+16$。', '消去 $x^2$、$y^2$ 並整理：$12x+8y=52$，即 $3x+2y=13$，這是 $AB$ 的垂直平分線。'],
        answer: '軌跡方程為 $3x+2y=13$。',
      },
      workedExampleEn: {
        question: 'A moving point $P(x,y)$ is equidistant from $A(0,0)$ and $B(6,4)$. Find the equation of the locus of $P$.',
        steps: ['The condition is $PA=PB$, so $PA^2=PB^2$.', '$x^2+y^2=(x-6)^2+(y-4)^2$.', 'Expanding the right side gives $x^2+y^2=x^2-12x+36+y^2-8y+16$.', 'Cancelling $x^2$ and $y^2$ and simplifying gives $12x+8y=52$, that is $3x+2y=13$, the perpendicular bisector of $AB$.'],
        answer: 'The locus has equation $3x+2y=13$.',
      },
      checklistZh: ['我能夠認出定距和等距條件的軌跡圖形。', '我能夠設 $P(x,y)$ 列方程化簡。', '我能夠由圓方程讀圓心和半徑。', '我能夠描述軌跡並寫出關鍵元素。'],
      checklistEn: ['I can recognise locus shapes for fixed-distance and equidistant conditions.', 'I can set $P(x,y)$ and simplify the resulting equation.', 'I can read centre and radius from a circle equation.', 'I can describe a locus with its key features.'],
    },
    polygons: {
      subjectId: 'math',
      topicId: 'polygons',
      titleZh: '多邊形與角',
      titleEn: 'Polygons & Angles',
      conceptZh: '多邊形的內角和由邊數決定，外角和永遠是 $360^\\circ$。正多邊形各邊相等、各角相等，因此每個內角和外角都可由邊數直接計算；對角線數目也有固定公式。',
      conceptEn: 'The interior angle sum of a polygon is determined by its number of sides, while the exterior angle sum is always $360^\\circ$. In a regular polygon all sides and angles are equal, so each interior and exterior angle follows from the number of sides, as does the number of diagonals.',
      mustKnowZh: ['$n$ 邊形內角和 $=(n-2)\\times180^\\circ$，因為可分割成 $n-2$ 個三角形。', '任何凸多邊形外角和 $=360^\\circ$；正 $n$ 邊形每個外角 $=360^\\circ\\div n$。', '正 $n$ 邊形每個內角 $=\\dfrac{(n-2)\\times180^\\circ}{n}$，內角加外角等於 $180^\\circ$。', '對角線數目 $=\\dfrac{n(n-3)}{2}$：每頂點連出 $n-3$ 條，每條被數兩次。'],
      mustKnowEn: ['The interior angle sum of an $n$-sided polygon is $(n-2)\\times180^\\circ$, since it splits into $n-2$ triangles.', 'The exterior angle sum of any convex polygon is $360^\\circ$; each exterior angle of a regular $n$-gon is $360^\\circ\\div n$.', 'Each interior angle of a regular $n$-gon is $\\dfrac{(n-2)\\times180^\\circ}{n}$, and interior plus exterior equals $180^\\circ$.', 'The number of diagonals is $\\dfrac{n(n-3)}{2}$: $n-3$ diagonals leave each vertex, and each is counted twice.'],
      examTipZh: '求正多邊形邊數時，用外角最快：先由內角計外角 $180^\\circ$ 減內角，再用 $360^\\circ$ 除以外角。答案必須是整數，若不是整數，代表該正多邊形不存在或題目另有條件。',
      examTipEn: 'To find the number of sides of a regular polygon, use the exterior angle: subtract the interior angle from $180^\\circ$, then divide $360^\\circ$ by the result. The answer must be a whole number; otherwise no such regular polygon exists or extra conditions apply.',
      commonTrapZh: '把內角和公式寫成 $n\\times180^\\circ$ 而漏減 2，是最常見錯誤。其次是把外角和誤以為隨邊數增加；無論多少邊，繞多邊形走一圈方向只轉了 $360^\\circ$。',
      commonTrapEn: 'Writing the interior sum as $n\\times180^\\circ$ and forgetting to subtract 2 is the commonest error. The exterior sum also does not grow with the number of sides: walking once around any polygon turns through $360^\\circ$ in total.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠計算多邊形內角和與外角和。', '能夠求正多邊形的每個內角、外角和邊數。', '能夠計算多邊形的對角線數目。'],
      objectivesEn: ['Be able to calculate interior and exterior angle sums of polygons.', 'Be able to find each interior angle, exterior angle, and number of sides of a regular polygon.', 'Be able to calculate the number of diagonals of a polygon.'],
      sectionsZh: [
        {
          heading: '1. 分割成三角形',
          body: '由一個頂點向其他頂點連對角線，$n$ 邊形被分成 $n-2$ 個三角形，每個內角和 $180^\\circ$，所以總和是 $(n-2)\\times180^\\circ$。這解釋了公式中減 2 的來源。',
        },
        {
          heading: '2. 外角和恆為一圈',
          body: '沿凸多邊形邊界走一圈，每到頂點轉過一個外角，回到起點時方向共轉了 $360^\\circ$。所以外角和與邊數無關，正多邊形每個外角就是 $360^\\circ$ 平均分給 $n$ 個頂點。',
        },
        {
          heading: '3. 對角線計數',
          body: '每個頂點不能連向自己和相鄰兩頂點，所以連出 $n-3$ 條對角線。$n$ 個頂點共數了 $n(n-3)$ 次，但每條對角線有兩個端點被數兩次，除以 2 才是正確數目。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Splitting into triangles',
          body: 'Diagonals from one vertex split an $n$-sided polygon into $n-2$ triangles, each with angle sum $180^\\circ$, giving a total of $(n-2)\\times180^\\circ$. This explains the minus 2 in the formula.',
        },
        {
          heading: '2. Exterior angles make one full turn',
          body: 'Walking around a convex polygon, you turn through one exterior angle at each vertex and face the original direction after a total turn of $360^\\circ$. The exterior sum is therefore independent of the number of sides, and a regular polygon shares it equally among $n$ vertices.',
        },
        {
          heading: '3. Counting diagonals',
          body: 'From each vertex, diagonals cannot go to itself or its two neighbours, leaving $n-3$ diagonals. Across $n$ vertices this counts $n(n-3)$, but each diagonal has two ends and is counted twice, so divide by 2.',
        },
      ],
      quickRefZh: [
        {
          term: '內角和',
          detail: '$(n-2)\\times180^\\circ$',
        },
        {
          term: '外角和',
          detail: '$360^\\circ$',
        },
        {
          term: '正多邊形每外角',
          detail: '$360^\\circ\\div n$',
        },
        {
          term: '對角線數',
          detail: '$\\dfrac{n(n-3)}{2}$',
        },
      ],
      quickRefEn: [
        {
          term: 'Interior angle sum',
          detail: '$(n-2)\\times180^\\circ$',
        },
        {
          term: 'Exterior angle sum',
          detail: '$360^\\circ$',
        },
        {
          term: 'Each exterior angle, regular',
          detail: '$360^\\circ\\div n$',
        },
        {
          term: 'Number of diagonals',
          detail: '$\\dfrac{n(n-3)}{2}$',
        },
      ],
      workedExampleZh: {
        question: '一個正多邊形的每個內角是 $156^\\circ$。求它的邊數和內角和。',
        steps: ['每個外角 $=180^\\circ-156^\\circ=24^\\circ$。', '邊數 $n=360^\\circ\\div24^\\circ=15$。', '內角和 $=(15-2)\\times180^\\circ=13\\times180^\\circ=2340^\\circ$。'],
        answer: '邊數為 15，內角和為 $2340^\\circ$。',
      },
      workedExampleEn: {
        question: 'Each interior angle of a regular polygon is $156^\\circ$. Find its number of sides and interior angle sum.',
        steps: ['Each exterior angle is $180^\\circ-156^\\circ=24^\\circ$.', 'The number of sides is $n=360^\\circ\\div24^\\circ=15$.', 'The interior angle sum is $(15-2)\\times180^\\circ=13\\times180^\\circ=2340^\\circ$.'],
        answer: 'It has 15 sides and an interior angle sum of $2340^\\circ$.',
      },
      checklistZh: ['我能夠用 $(n-2)\\times180^\\circ$ 計內角和。', '我能夠用外角求正多邊形邊數。', '我能夠分辨內角與外角互補。', '我能夠計算對角線數目並解釋除以 2。'],
      checklistEn: ['I can use $(n-2)\\times180^\\circ$ for the interior sum.', 'I can find the number of sides from the exterior angle.', 'I can use the fact that interior and exterior angles are supplementary.', 'I can count diagonals and explain the division by 2.'],
    },
    similar_solids: {
      subjectId: 'math',
      topicId: 'similar_solids',
      titleZh: '相似形與相似立體',
      titleEn: 'Similar Figures & Solids',
      conceptZh: '相似圖形形狀相同但大小不同，對應角相等、對應邊成比例。長度比擴大到面積要平方、到體積要立方，這是相似形與相似立體題目的核心。',
      conceptEn: 'Similar figures have the same shape but different sizes, with equal corresponding angles and proportional corresponding sides. Length ratios are squared for areas and cubed for volumes, which is the core of similar figures and solids problems.',
      mustKnowZh: ['相似比 $k$ 是對應邊長之比；周界比也是 $k$，面積比是 $k^2$，體積比是 $k^3$。', '判斷三角形相似可用 AAA（兩角相等）、三邊成比例、或兩邊成比例且夾角相等。', '全等是相似比為 1 的特殊情況，對應邊和對應角全部相等。', '寫比例前先對應頂點次序，確保分子分母是對應邊，唔好把大小圖形混亂。'],
      mustKnowEn: ['If the linear ratio is $k$, the perimeter ratio is also $k$, the area ratio is $k^2$, and the volume ratio is $k^3$.', 'Triangles are similar by AAA (two equal angles), three sides in proportion, or two sides in proportion with the included angle equal.', 'Congruence is the special case of similarity with ratio 1, where all corresponding sides and angles are equal.', 'Match vertices in order before writing a proportion, so numerator and denominator are corresponding sides and the two figures are not mixed up.'],
      examTipZh: '題目給面積比或體積比時，先開方或開立方還原長度比，再求邊長。答案寫明比例方向，例如「小圖：大圖 $=2:3$」，避免把比倒轉。',
      examTipEn: 'When an area or volume ratio is given, take the square root or cube root to recover the linear ratio before finding lengths. State the direction of the ratio, such as "small to large is $2:3$", to avoid inverting it.',
      commonTrapZh: '把面積比直接當長度比用，是最常見錯誤：面積比 $4:9$ 對應長度比 $2:3$，不是 $4:9$。體積題同理要開立方，漏了這一步答案會差很遠。',
      commonTrapEn: 'Using an area ratio as a length ratio is the commonest error: an area ratio of $4:9$ corresponds to a length ratio of $2:3$, not $4:9$. Volume ratios likewise need a cube root, and skipping that step gives answers that are far off.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠判斷三角形是否相似並寫出對應邊比例。', '能夠由長度比求面積比和體積比。', '能夠由面積比或體積比還原長度比並求未知量。'],
      objectivesEn: ['Be able to judge whether triangles are similar and write proportions of corresponding sides.', 'Be able to obtain area and volume ratios from a linear ratio.', 'Be able to recover the linear ratio from an area or volume ratio and find unknown quantities.'],
      sectionsZh: [
        {
          heading: '1. 形狀相同，大小成比例',
          body: '相似圖形的對應角相等，所以形狀完全相同；對應邊全部乘以同一相似比。寫相似陳述時頂點次序要對應，例如 $\\triangle ABC\\sim\\triangle DEF$ 表示 $A$ 對 $D$、$B$ 對 $E$、$C$ 對 $F$。',
        },
        {
          heading: '2. 面積平方，體積立方',
          body: '長度放大 $k$ 倍時，面積的長和闊各放大 $k$ 倍，所以面積放大 $k^2$ 倍；體積三個方向各放大 $k$ 倍，所以放大 $k^3$ 倍。周界是一維量，只放大 $k$ 倍。',
        },
        {
          heading: '3. 由比求未知量',
          body: '已知一組對應邊可得相似比，再求其他邊；已知面積比先開平方、體積比先開立方，得到長度比後才計算。最後檢查大小方向：大圖形的量應該較大。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Same shape, proportional size',
          body: 'Similar figures have equal corresponding angles, so the shape is identical, and every corresponding side is scaled by the same ratio. Vertex order in a similarity statement must correspond: $\\triangle ABC\\sim\\triangle DEF$ pairs $A$ with $D$, $B$ with $E$, and $C$ with $F$.',
        },
        {
          heading: '2. Areas square, volumes cube',
          body: 'When lengths scale by $k$, both dimensions of an area scale by $k$, so area scales by $k^2$; all three dimensions of a volume scale by $k$, so volume scales by $k^3$. Perimeter is one-dimensional and scales by $k$ only.',
        },
        {
          heading: '3. Finding unknowns from ratios',
          body: 'A pair of corresponding sides gives the linear ratio for finding other sides. From an area ratio take the square root, and from a volume ratio the cube root, before calculating. Finally check the direction: quantities for the larger figure should be larger.',
        },
      ],
      quickRefZh: [
        {
          term: '長度與周界比',
          detail: '$k$',
        },
        {
          term: '面積比',
          detail: '$k^2$',
        },
        {
          term: '體積比',
          detail: '$k^3$',
        },
        {
          term: '相似條件',
          detail: 'AAA、三邊成比例、兩邊成比例夾角相等',
        },
      ],
      quickRefEn: [
        {
          term: 'Length and perimeter ratio',
          detail: '$k$',
        },
        {
          term: 'Area ratio',
          detail: '$k^2$',
        },
        {
          term: 'Volume ratio',
          detail: '$k^3$',
        },
        {
          term: 'Similarity conditions',
          detail: 'AAA, three sides in proportion, or two sides in proportion with included angle equal',
        },
      ],
      workedExampleZh: {
        question: '兩個相似圓錐的底半徑比為 $2:3$。小圓錐體積是 $80\\ \\text{cm}^3$，求大圓錐的體積和兩圓錐的表面面積比。',
        steps: ['長度比（小：大）$=2:3$。', '體積比 $=2^3:3^3=8:27$。', '大圓錐體積 $=80\\times\\dfrac{27}{8}=270\\ \\text{cm}^3$。', '表面面積比 $=2^2:3^2=4:9$。'],
        answer: '大圓錐體積為 $270\\ \\text{cm}^3$，表面面積比（小：大）為 $4:9$。',
      },
      workedExampleEn: {
        question: 'Two similar cones have base radii in the ratio $2:3$. The smaller cone has volume $80\\ \\text{cm}^3$. Find the volume of the larger cone and the ratio of their surface areas.',
        steps: ['The linear ratio, small to large, is $2:3$.', 'The volume ratio is $2^3:3^3=8:27$.', 'The larger volume is $80\\times\\dfrac{27}{8}=270\\ \\text{cm}^3$.', 'The surface area ratio is $2^2:3^2=4:9$.'],
        answer: 'The larger cone has volume $270\\ \\text{cm}^3$, and the surface area ratio, small to large, is $4:9$.',
      },
      checklistZh: ['我能夠按對應次序寫相似比例。', '我能夠由長度比平方得面積比、立方得體積比。', '我能夠由面積或體積比開方還原長度比。', '我能夠寫明比例方向並檢查大小。'],
      checklistEn: ['I can write similarity proportions in corresponding order.', 'I can square and cube a linear ratio for areas and volumes.', 'I can recover a linear ratio from area or volume ratios.', 'I can state the direction of a ratio and check sizes.'],
    },
    variation: {
      subjectId: 'math',
      topicId: 'variation',
      titleZh: '變分',
      titleEn: 'Variation',
      conceptZh: '變分描述兩個量如何按固定比例一起改變。正變是成正比，反變是成反比，聯變同時涉及多個變量，部分變則是正變部分加常數部分。解題分兩步：先用已知條件求常數，再代入求未知量。',
      conceptEn: 'Variation describes how quantities change together in fixed proportion. Direct variation is proportionality, inverse variation is reciprocal proportionality, joint variation involves several variables, and partial variation adds a constant part. Solve in two steps: find the constant from given data, then substitute.',
      mustKnowZh: ['正變：$y\\propto x$ 即 $y=kx$，圖像是過原點的直線，$y/x$ 為常數。', '反變：$y\\propto\\dfrac1x$ 即 $y=\\dfrac{k}{x}$，乘積 $xy=k$ 為常數。', '聯變：例如 $y\\propto x^2z$ 即 $y=kx^2z$；部分變：$y=kx+c$，含常數部分。', '每題先寫變分關係連常數 $k$，用已知一組值求 $k$，再代入新值計算。'],
      mustKnowEn: ['Direct variation: $y\\propto x$ means $y=kx$, a straight line through the origin with $y/x$ constant.', 'Inverse variation: $y\\propto\\dfrac1x$ means $y=\\dfrac{k}{x}$, with product $xy=k$ constant.', 'Joint variation: for example $y\\propto x^2z$ means $y=kx^2z$. Partial variation: $y=kx+c$, including a constant part.', 'In every question, write the relation with constant $k$, find $k$ from a known set of values, then substitute the new values.'],
      examTipZh: '翻譯題目字眼要準確：「與 $x$ 的平方成正比」是 $y=kx^2$，「與 $x$ 成反比」是 $y=k/x$。部分變題目通常給兩組值，要聯立方程求 $k$ 和常數部分。',
      examTipEn: 'Translate wording precisely: "directly proportional to the square of $x$" means $y=kx^2$, and "inversely proportional to $x$" means $y=k/x$. Partial variation usually gives two sets of values, requiring simultaneous equations for $k$ and the constant part.',
      commonTrapZh: '把「$y$ 與 $x^2$ 成正比」寫成 $y=(kx)^2$ 是常見錯誤，常數在平方之外，應為 $y=kx^2$。另一個陷阱是反變題把 $x$ 加倍時以為 $y$ 也加倍，實際上 $y$ 減半。',
      commonTrapEn: 'Writing "y varies directly as $x^2$" as $y=(kx)^2$ is a common error; the constant sits outside the square, giving $y=kx^2$. In inverse variation, doubling $x$ halves $y$ rather than doubling it.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠把正變、反變、聯變和部分變寫成方程。', '能夠用已知條件求變分常數。', '能夠代入新值求未知量並解釋變化方向。'],
      objectivesEn: ['Be able to write equations for direct, inverse, joint, and partial variation.', 'Be able to find the constant of variation from given conditions.', 'Be able to substitute new values and interpret the direction of change.'],
      sectionsZh: [
        {
          heading: '1. 正變與反變',
          body: '正變中兩量同增同減且比例固定，圖像過原點。反變中一量增加另一量減少，乘積固定，例如同一段路程速度越快時間越短。分辨方法是看 $y/x$ 固定還是 $xy$ 固定。',
        },
        {
          heading: '2. 聯變多個變量',
          body: '聯變把多個正變、反變合併在一條式，例如 $y$ 與 $x^2$ 成正比、與 $z$ 成反比，寫成 $y=kx^2/z$。翻譯時逐個變量處理：正比放分子，反比放分母，次方照抄。',
        },
        {
          heading: '3. 部分變含常數',
          body: '部分變的量由兩部分組成，一部分隨變量改變，另一部分固定，例如的士收費的起錶價加按距離收費。方程 $y=kx+c$ 有兩個未知常數，需要兩組已知值聯立求解。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Direct and inverse variation',
          body: 'In direct variation the quantities grow together in fixed ratio and the graph passes through the origin. In inverse variation one grows as the other shrinks with fixed product, as with speed and time over a fixed distance. Check whether $y/x$ or $xy$ is constant to tell them apart.',
        },
        {
          heading: '2. Joint variation with several variables',
          body: 'Joint variation combines several direct and inverse relations in one equation: $y$ varying directly as $x^2$ and inversely as $z$ gives $y=kx^2/z$. Translate variable by variable, with direct parts in the numerator, inverse parts in the denominator, and powers copied as stated.',
        },
        {
          heading: '3. Partial variation with a constant',
          body: 'A partially varying quantity has one part that changes and one fixed part, like a taxi fare with a flag-fall charge plus a distance charge. The equation $y=kx+c$ has two unknown constants, so two given sets of values are needed to solve simultaneously.',
        },
      ],
      quickRefZh: [
        {
          term: '正變',
          detail: '$y=kx$',
        },
        {
          term: '反變',
          detail: '$y=\\dfrac{k}{x}$，即 $xy=k$',
        },
        {
          term: '聯變',
          detail: '例：$y=kx^2z$ 或 $y=\\dfrac{kx^2}{z}$',
        },
        {
          term: '部分變',
          detail: '$y=kx+c$',
        },
      ],
      quickRefEn: [
        {
          term: 'Direct variation',
          detail: '$y=kx$',
        },
        {
          term: 'Inverse variation',
          detail: '$y=\\dfrac{k}{x}$, so $xy=k$',
        },
        {
          term: 'Joint variation',
          detail: 'For example $y=kx^2z$ or $y=\\dfrac{kx^2}{z}$',
        },
        {
          term: 'Partial variation',
          detail: '$y=kx+c$',
        },
      ],
      workedExampleZh: {
        question: '已知 $y$ 與 $x^2$ 成正比、與 $z$ 成反比。當 $x=2$、$z=3$ 時 $y=12$。求當 $x=4$、$z=6$ 時 $y$ 的值。',
        steps: ['設 $y=\\dfrac{kx^2}{z}$。', '代入已知值：$12=\\dfrac{k(2^2)}{3}=\\dfrac{4k}{3}$，得 $k=9$。', '所以 $y=\\dfrac{9x^2}{z}$。當 $x=4$、$z=6$，$y=\\dfrac{9\\times16}{6}=24$。'],
        answer: '$y=24$。',
      },
      workedExampleEn: {
        question: 'Given that $y$ varies directly as $x^2$ and inversely as $z$, and $y=12$ when $x=2$ and $z=3$, find $y$ when $x=4$ and $z=6$.',
        steps: ['Let $y=\\dfrac{kx^2}{z}$.', 'Substituting the given values, $12=\\dfrac{k(2^2)}{3}=\\dfrac{4k}{3}$, so $k=9$.', 'Hence $y=\\dfrac{9x^2}{z}$. When $x=4$ and $z=6$, $y=\\dfrac{9\\times16}{6}=24$.'],
        answer: '$y=24$.',
      },
      checklistZh: ['我能夠準確翻譯變分字眼成方程。', '我能夠用已知值求常數 $k$。', '我能夠分辨正變與反變的增減方向。', '我能夠用兩組值解部分變。'],
      checklistEn: ['I can translate variation wording into equations accurately.', 'I can find the constant $k$ from given values.', 'I can distinguish the directions of direct and inverse variation.', 'I can solve partial variation from two sets of values.'],
    },
    approximation: {
      subjectId: 'math',
      topicId: 'approximation',
      titleZh: '近似與誤差',
      titleEn: 'Approximation & Error',
      conceptZh: '量度和計算結果常要取近似值，有效數字決定保留多少位精度。近似值背後有一個真值範圍，由最大絕對誤差界定；相對誤差和百分誤差則量度誤差相對於真值的大小。',
      conceptEn: 'Measurements and calculations often need approximate values, with significant figures fixing the precision kept. Behind every approximation lies a range of true values bounded by the maximum absolute error, while relative and percentage errors measure the error against the true value.',
      mustKnowZh: ['有效數字由第一個非零數字起數；例如 0.00450 有三位有效數字，末尾的 0 計入。', '量度至最接近的單位 $u$，最大絕對誤差是 $u/2$，真值在近似值加減 $u/2$ 之間。', '絕對誤差 $=|$真值 $-$ 近似值$|$；相對誤差 $=\\dfrac{\\text{絕對誤差}}{\\text{真值}}$，百分誤差是相對誤差乘 $100\\%$。', '四捨五入時看下一位數字：5 或以上進位，4 或以下捨去，只看緊接的一位。'],
      mustKnowEn: ['Significant figures count from the first non-zero digit; for example 0.00450 has three significant figures, including the final zero.', 'Measured to the nearest unit $u$, the maximum absolute error is $u/2$, and the true value lies within $u/2$ of the approximation.', 'Absolute error $=|$true value $-$ approximate value$|$; relative error $=\\dfrac{\\text{absolute error}}{\\text{true value}}$, and percentage error is relative error times $100\\%$.', 'When rounding, look only at the next digit: 5 or more rounds up, 4 or less rounds down.'],
      examTipZh: '題目寫「準確至三位有效數字」和「準確至小數點後三位」是兩回事，先分清才落筆。求真值範圍時，下限包含、上限不包含，要用正確的不等號寫出。',
      examTipEn: '"Correct to three significant figures" and "correct to three decimal places" are different instructions; distinguish them before writing. For a range of true values, the lower bound is included and the upper bound is not, so use the correct inequality signs.',
      commonTrapZh: '把 0.00450 說成五位有效數字是常見錯誤，前面的 0 不計、末尾的 0 要計。另一個陷阱是最大誤差取整個量度單位而非一半，令真值範圍闊了一倍。',
      commonTrapEn: 'Calling 0.00450 five significant figures is a common error: leading zeros do not count, but the final zero does. Taking the maximum error as the whole measuring unit instead of half of it doubles the true-value range.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠按有效數字或小數位正確四捨五入。', '能夠求量度值的最大絕對誤差和真值範圍。', '能夠計算絕對誤差、相對誤差和百分誤差。'],
      objectivesEn: ['Be able to round correctly to given significant figures or decimal places.', 'Be able to find the maximum absolute error and range of true values for a measurement.', 'Be able to calculate absolute, relative, and percentage errors.'],
      sectionsZh: [
        {
          heading: '1. 有效數字與小數位',
          body: '有效數字量度數值的相對精度，由第一個非零數字數起；小數位量度絕對精度，由小數點後數起。0.00450 有三位有效數字、五個小數位，兩種說法指向不同精度，不可互換。',
        },
        {
          heading: '2. 量度值背後的範圍',
          body: '用最小刻度 0.1 cm 的尺量得 12.4 cm，真值可能在 12.35 cm 至 12.45 cm 之間（上限不包含）。最大絕對誤差是刻度的一半，即 0.05 cm；刻度越細，範圍越窄，量度越準確。',
        },
        {
          heading: '3. 相對誤差比較準確度',
          body: '同一絕對誤差，量度大物件時影響較小。相對誤差把誤差除以真值，百分誤差再乘 $100\\%$，因此可用來比較不同大小量度的準確程度，百分誤差越小越準確。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Significant figures versus decimal places',
          body: 'Significant figures measure relative precision, counting from the first non-zero digit; decimal places measure absolute precision, counting after the decimal point. The number 0.00450 has three significant figures and five decimal places, which describe different precisions.',
        },
        {
          heading: '2. The range behind a measurement',
          body: 'A length measured as 12.4 cm with a ruler marked every 0.1 cm could truly lie from 12.35 cm up to but not including 12.45 cm. The maximum absolute error is half the smallest division, 0.05 cm; finer divisions give narrower ranges and more accurate measurements.',
        },
        {
          heading: '3. Relative error compares accuracy',
          body: 'The same absolute error matters less when measuring a larger object. Relative error divides the error by the true value, and percentage error multiplies by $100\\%$, so measurements of different sizes can be compared: smaller percentage error means greater accuracy.',
        },
      ],
      quickRefZh: [
        {
          term: '最大絕對誤差',
          detail: '量度單位的一半',
        },
        {
          term: '真值範圍',
          detail: '近似值 $-\\dfrac{u}{2}\\le$ 真值 $< $ 近似值 $+\\dfrac{u}{2}$',
        },
        {
          term: '相對誤差',
          detail: '$\\dfrac{\\text{絕對誤差}}{\\text{真值}}$',
        },
        {
          term: '百分誤差',
          detail: '相對誤差 $\\times100\\%$',
        },
      ],
      quickRefEn: [
        {
          term: 'Maximum absolute error',
          detail: 'Half the measuring unit',
        },
        {
          term: 'Range of true values',
          detail: 'Approximation $-\\dfrac{u}{2}\\le$ true value $<$ approximation $+\\dfrac{u}{2}$',
        },
        {
          term: 'Relative error',
          detail: '$\\dfrac{\\text{absolute error}}{\\text{true value}}$',
        },
        {
          term: 'Percentage error',
          detail: 'Relative error $\\times100\\%$',
        },
      ],
      workedExampleZh: {
        question: '一條繩量得長 12.4 cm，準確至最接近的 0.1 cm。求最大絕對誤差、真值範圍，以及最大百分誤差（以量度值估算，準確至三位有效數字）。',
        steps: ['量度單位是 0.1 cm，最大絕對誤差 $=0.1\\div2=0.05$ cm。', '真值範圍：$12.4-0.05\\le L<12.4+0.05$，即 $12.35\\le L<12.45$（cm）。', '最大百分誤差約 $=\\dfrac{0.05}{12.4}\\times100\\%\\approx0.403\\%$。'],
        answer: '最大絕對誤差 0.05 cm；$12.35\\le L<12.45$ cm；最大百分誤差約 0.403%。',
      },
      workedExampleEn: {
        question: 'A rope is measured as 12.4 cm, correct to the nearest 0.1 cm. Find the maximum absolute error, the range of true lengths, and the maximum percentage error estimated using the measured value, correct to three significant figures.',
        steps: ['The measuring unit is 0.1 cm, so the maximum absolute error is $0.1\\div2=0.05$ cm.', 'The true length satisfies $12.4-0.05\\le L<12.4+0.05$, that is $12.35\\le L<12.45$ in cm.', 'The maximum percentage error is about $\\dfrac{0.05}{12.4}\\times100\\%\\approx0.403\\%$.'],
        answer: 'Maximum absolute error 0.05 cm; $12.35\\le L<12.45$ cm; maximum percentage error about 0.403%.',
      },
      checklistZh: ['我能夠分清有效數字與小數位。', '我能夠數出有效數字，包括末尾的 0。', '我能夠求最大誤差和真值範圍。', '我能夠計算百分誤差並比較準確度。'],
      checklistEn: ['I can distinguish significant figures from decimal places.', 'I can count significant figures, including final zeros.', 'I can find maximum error and the range of true values.', 'I can calculate percentage error and compare accuracy.'],
    },
    number_systems: {
      subjectId: 'math',
      topicId: 'number_systems',
      titleZh: '數系',
      titleEn: 'Number Systems',
      conceptZh: '數系把數分類：自然數、整數、有理數、無理數合起來是實數。不同進位制如二進制和十六進制，則用不同的位值表示同一個數，電腦科學中尤其常用。',
      conceptEn: 'Number systems classify numbers: natural numbers, integers, rational numbers, and irrational numbers together form the real numbers. Different bases, such as binary and hexadecimal, represent the same number with different place values and are common in computing.',
      mustKnowZh: ['有理數可寫成 $\\dfrac{p}{q}$（$p$、$q$ 為整數，$q\\ne0$），小數形式是有限小數或循環小數。', '無理數不能寫成分數，小數不循環也不終止，例如 $\\sqrt2$ 和 $\\pi$；有理數加無理數合稱實數。', '二進制只用數字 0、1，位值是 2 的冪；十六進制用 0–9 和 A–F，位值是 16 的冪。', '把其他進制轉成十進制：每位數字乘其位值再相加；由十進制轉出則反覆除以基數取餘數。'],
      mustKnowEn: ['A rational number can be written as $\\dfrac{p}{q}$ with integers $p$ and $q\\ne0$; its decimal terminates or recurs.', 'An irrational number cannot be written as a fraction and its decimal neither terminates nor recurs, such as $\\sqrt2$ and $\\pi$; rational and irrational numbers together are the real numbers.', 'Binary uses only the digits 0 and 1 with place values that are powers of 2; hexadecimal uses 0 to 9 and A to F with powers of 16.', 'To convert to decimal, multiply each digit by its place value and add; to convert from decimal, repeatedly divide by the base and collect remainders.'],
      examTipZh: '判斷有理無理時看能否寫成分數，唔好見根號就判無理，例如 $\\sqrt9=3$ 是有理數。進位轉換題寫出位值表逐位計算，並在答案標明進制下標。',
      examTipEn: 'Judge rationality by whether the number can be written as a fraction; a square root sign alone does not mean irrational, since $\\sqrt9=3$ is rational. In base conversion, write out place values digit by digit and label the answer with its base.',
      commonTrapZh: '把循環小數說成無理數是常見錯誤，循環小數可以寫成分數，屬於有理數。另一個陷阱是由十進制轉二進制時把餘數順序寫反，餘數要由下而上讀。',
      commonTrapEn: 'Calling a recurring decimal irrational is a common error; it can be written as a fraction and is rational. Reversing the remainders when converting from decimal to binary is another trap: they are read from last to first.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠分辨自然數、整數、有理數、無理數和實數。', '能夠把二進制和十六進制數轉成十進制。', '能夠把十進制數轉成二進制或十六進制。'],
      objectivesEn: ['Be able to distinguish natural numbers, integers, rational numbers, irrational numbers, and real numbers.', 'Be able to convert binary and hexadecimal numbers to decimal.', 'Be able to convert decimal numbers to binary or hexadecimal.'],
      sectionsZh: [
        {
          heading: '1. 實數的分類',
          body: '自然數是正整數，加上 0 和負整數成為整數；整數和分數合稱有理數。不能寫成分數的數是無理數，例如 $\\sqrt2$。有理數與無理數在數線上互不重疊，合起來填滿整條數線，稱為實數。',
        },
        {
          heading: '2. 位值與進制',
          body: '十進制位值是 10 的冪，二進制是 2 的冪，十六進制是 16 的冪。同一個數在不同進制寫法不同，數值相同。十六進制用 A 至 F 代表 10 至 15，一位十六進制數字正好對應四位二進制數字。',
        },
        {
          heading: '3. 進制互換方法',
          body: '轉入十進制時逐位乘位值相加。由十進制轉出時反覆除以基數，記錄餘數，最後由最後一個餘數讀到第一個。完成後可用反向轉換驗證，確保數值不變。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Classifying real numbers',
          body: 'Natural numbers are the positive integers; adding zero and negatives gives the integers, and integers with fractions form the rational numbers. Numbers that cannot be written as fractions, such as $\\sqrt2$, are irrational. Rational and irrational numbers do not overlap and together fill the number line as the real numbers.',
        },
        {
          heading: '2. Place value and bases',
          body: 'Decimal place values are powers of 10, binary place values are powers of 2, and hexadecimal place values are powers of 16. The same number looks different in different bases but keeps its value. Hexadecimal uses A to F for 10 to 15, and one hexadecimal digit matches exactly four binary digits.',
        },
        {
          heading: '3. Converting between bases',
          body: 'To reach decimal, multiply each digit by its place value and add. To leave decimal, divide repeatedly by the base, record the remainders, and read them from last to first. Converting back checks that the value is unchanged.',
        },
      ],
      quickRefZh: [
        {
          term: '有理數',
          detail: '$\\dfrac{p}{q}$（$q\\ne0$）；有限或循環小數',
        },
        {
          term: '無理數',
          detail: '不能寫成分數；不循環不終止小數',
        },
        {
          term: '二進制位值',
          detail: '$\\ldots,8,4,2,1$（2 的冪）',
        },
        {
          term: '十六進制',
          detail: '數字 0–9、A–F，位值是 16 的冪',
        },
      ],
      quickRefEn: [
        {
          term: 'Rational numbers',
          detail: '$\\dfrac{p}{q}$ with $q\\ne0$; terminating or recurring decimals',
        },
        {
          term: 'Irrational numbers',
          detail: 'Not fractions; non-terminating, non-recurring decimals',
        },
        {
          term: 'Binary place values',
          detail: '$\\ldots,8,4,2,1$, powers of 2',
        },
        {
          term: 'Hexadecimal',
          detail: 'Digits 0 to 9 and A to F, place values powers of 16',
        },
      ],
      workedExampleZh: {
        question: '把二進制數 $101101_2$ 轉成十進制，再寫成十六進制。',
        steps: ['位值由右起是 1、2、4、8、16、32。', '數值 $=1\\times32+0\\times16+1\\times8+1\\times4+0\\times2+1\\times1=32+8+4+1=45$。', '45 除以 16 得 2 餘 13，13 在十六進制寫作 D，所以 $45=2\\text{D}_{16}$。'],
        answer: '$101101_2=45$，即十六進制的 $2\\text{D}_{16}$。',
      },
      workedExampleEn: {
        question: 'Convert the binary number $101101_2$ to decimal, then write it in hexadecimal.',
        steps: ['Place values from the right are 1, 2, 4, 8, 16, 32.', 'The value is $1\\times32+0\\times16+1\\times8+1\\times4+0\\times2+1\\times1=32+8+4+1=45$.', 'Dividing 45 by 16 gives quotient 2 and remainder 13, and 13 is D in hexadecimal, so $45=2\\text{D}_{16}$.'],
        answer: '$101101_2=45$, which is $2\\text{D}_{16}$ in hexadecimal.',
      },
      checklistZh: ['我能夠分辨有理數與無理數。', '我能夠用位值把二進制轉成十進制。', '我能夠用餘數法由十進制轉出其他進制。', '我能夠標明答案的進制下標。'],
      checklistEn: ['I can distinguish rational from irrational numbers.', 'I can convert binary to decimal using place values.', 'I can convert from decimal using repeated division and remainders.', 'I can label answers with the correct base.'],
    },
    indices: {
      subjectId: 'math',
      topicId: 'indices',
      titleZh: '指數定律',
      titleEn: 'Laws of Indices',
      conceptZh: '指數定律處理同底冪的乘除和乘方，令複雜的冪式可以化簡。零指數、負指數和分數指數都有明確定義，化簡時要分清指數作用於哪一部分。',
      conceptEn: 'The laws of indices handle products, quotients, and powers of powers with the same base, simplifying complicated expressions. Zero, negative, and fractional indices have precise definitions, and simplification requires care about what each index applies to.',
      mustKnowZh: ['同底相乘指數相加：$a^m\\times a^n=a^{m+n}$；相除指數相減：$a^m\\div a^n=a^{m-n}$（$a\\ne0$）。', '冪的冪指數相乘：$(a^m)^n=a^{mn}$；積的冪：$(ab)^n=a^nb^n$，括號內每項都要乘方。', '零指數 $a^0=1$（$a\\ne0$）；負指數 $a^{-n}=\\dfrac{1}{a^n}$，表示倒數而非負數。', '分數指數 $a^{1/n}=\\sqrt[n]{a}$，$a^{m/n}=(\\sqrt[n]{a})^m$；科學記數法寫成 $a\\times10^n$，其中 $1\\le a<10$。'],
      mustKnowEn: ['Same-base products add indices: $a^m\\times a^n=a^{m+n}$; quotients subtract them: $a^m\\div a^n=a^{m-n}$ for $a\\ne0$.', 'Powers of powers multiply indices: $(a^m)^n=a^{mn}$; powers of products apply to every factor: $(ab)^n=a^nb^n$.', 'Zero index: $a^0=1$ for $a\\ne0$. Negative index: $a^{-n}=\\dfrac{1}{a^n}$, a reciprocal, not a negative number.', 'Fractional index: $a^{1/n}=\\sqrt[n]{a}$ and $a^{m/n}=(\\sqrt[n]{a})^m$. Scientific notation is $a\\times10^n$ with $1\\le a<10$.'],
      examTipZh: '化簡題逐部分處理：先係數、後各變量的指數，最後寫成正指數形式。題目要求科學記數法時，檢查小數點前只有一位非零數字，指數正負與數值大小相符。',
      examTipEn: 'Simplify part by part: coefficients first, then the index of each variable, finishing with positive indices. For scientific notation, check that exactly one non-zero digit sits before the decimal point and that the sign of the index matches the size of the number.',
      commonTrapZh: '把 $(2x)^3$ 寫成 $2x^3$ 是常見錯誤，係數 2 也要立方，正確是 $8x^3$。另一個陷阱是把 $a^{-2}$ 理解成負數，它是 $1/a^2$，當 $a$ 為正時結果仍為正。',
      commonTrapEn: 'Writing $(2x)^3$ as $2x^3$ is a common error; the coefficient 2 is cubed as well, giving $8x^3$. Reading $a^{-2}$ as a negative number is another trap: it equals $1/a^2$ and stays positive when $a$ is positive.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠運用指數定律化簡同底冪式。', '能夠處理零指數、負指數和分數指數。', '能夠用科學記數法表示大數和小數。'],
      objectivesEn: ['Be able to simplify expressions with the laws of indices.', 'Be able to handle zero, negative, and fractional indices.', 'Be able to write large and small numbers in scientific notation.'],
      sectionsZh: [
        {
          heading: '1. 同底運算看指數',
          body: '乘法把冪的因子接起來，所以指數相加；除法約去共同因子，所以指數相減；冪的冪是重複乘方，所以指數相乘。底數不同時不能直接套用，要先化成同底或分開處理。',
        },
        {
          heading: '2. 零、負與分數指數',
          body: '由 $a^n\\div a^n=1$ 得 $a^0=1$；由 $a^{-n}=a^0\\div a^n$ 得負指數是倒數。分數指數的分母是根號次數、分子是乘方次數，例如 $8^{2/3}=(\\sqrt[3]{8})^2=4$。',
        },
        {
          heading: '3. 科學記數法',
          body: '科學記數法把數寫成 $a\\times10^n$，其中 $1\\le a<10$。大數的 $n$ 為正，小數的 $n$ 為負；移動小數點的位數就是 $n$ 的絕對值。運算時係數與 10 的冪分開處理。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Same base, work with indices',
          body: 'Multiplication joins the factors of powers, so indices add; division cancels common factors, so indices subtract; a power of a power repeats multiplication, so indices multiply. Different bases cannot be combined directly and must first be made the same or handled separately.',
        },
        {
          heading: '2. Zero, negative, and fractional indices',
          body: 'From $a^n\\div a^n=1$ comes $a^0=1$, and from $a^{-n}=a^0\\div a^n$ a negative index means a reciprocal. In a fractional index the denominator is the root and the numerator is the power, as in $8^{2/3}=(\\sqrt[3]{8})^2=4$.',
        },
        {
          heading: '3. Scientific notation',
          body: 'Scientific notation writes a number as $a\\times10^n$ with $1\\le a<10$. Large numbers have positive $n$ and small numbers negative $n$; the number of places the decimal point moves is the absolute value of $n$. Handle coefficients and powers of 10 separately in calculations.',
        },
      ],
      quickRefZh: [
        {
          term: '乘除',
          detail: '$a^m\\times a^n=a^{m+n}$；$a^m\\div a^n=a^{m-n}$',
        },
        {
          term: '冪的冪',
          detail: '$(a^m)^n=a^{mn}$；$(ab)^n=a^nb^n$',
        },
        {
          term: '零與負指數',
          detail: '$a^0=1$；$a^{-n}=\\dfrac{1}{a^n}$',
        },
        {
          term: '分數指數',
          detail: '$a^{m/n}=(\\sqrt[n]{a})^m$',
        },
      ],
      quickRefEn: [
        {
          term: 'Products and quotients',
          detail: '$a^m\\times a^n=a^{m+n}$; $a^m\\div a^n=a^{m-n}$',
        },
        {
          term: 'Powers of powers',
          detail: '$(a^m)^n=a^{mn}$; $(ab)^n=a^nb^n$',
        },
        {
          term: 'Zero and negative indices',
          detail: '$a^0=1$; $a^{-n}=\\dfrac{1}{a^n}$',
        },
        {
          term: 'Fractional indices',
          detail: '$a^{m/n}=(\\sqrt[n]{a})^m$',
        },
      ],
      workedExampleZh: {
        question: '化簡 $\\dfrac{(2x^3y^{-2})^2}{4xy}$，答案以正指數表示。',
        steps: ['分子：$(2x^3y^{-2})^2=4x^6y^{-4}$，係數和每個變量都要平方。', '除以 $4xy$：係數 $4\\div4=1$，$x$ 指數 $6-1=5$，$y$ 指數 $-4-1=-5$。', '結果 $=x^5y^{-5}=\\dfrac{x^5}{y^5}$。'],
        answer: '化簡結果為 $\\dfrac{x^5}{y^5}$。',
      },
      workedExampleEn: {
        question: 'Simplify $\\dfrac{(2x^3y^{-2})^2}{4xy}$, giving the answer with positive indices.',
        steps: ['The numerator is $(2x^3y^{-2})^2=4x^6y^{-4}$, squaring the coefficient and every variable.', 'Dividing by $4xy$ gives coefficient $4\\div4=1$, $x$-index $6-1=5$, and $y$-index $-4-1=-5$.', 'The result is $x^5y^{-5}=\\dfrac{x^5}{y^5}$.'],
        answer: 'The simplified expression is $\\dfrac{x^5}{y^5}$.',
      },
      checklistZh: ['我能夠分清指數相加、相減和相乘的情況。', '我能夠把括號內每項一併乘方。', '我能夠把負指數改寫成倒數。', '我能夠正確寫出科學記數法。'],
      checklistEn: ['I can tell when indices add, subtract, or multiply.', 'I can raise every factor inside a bracket to the power.', 'I can rewrite negative indices as reciprocals.', 'I can write numbers correctly in scientific notation.'],
    },
    linear_functions: {
      subjectId: 'math',
      topicId: 'linear_functions',
      titleZh: '一次函數',
      titleEn: 'Linear Functions',
      conceptZh: '一次函數的圖像是一條直線，寫作 $y=mx+c$。斜率 $m$ 決定傾斜方向和陡峭程度，$y$ 截距 $c$ 決定圖像與 $y$ 軸的交點；兩線交點就是聯立方程的解。',
      conceptEn: 'The graph of a linear function is a straight line, written $y=mx+c$. The slope $m$ controls direction and steepness, the y-intercept $c$ gives where the graph crosses the y-axis, and the intersection of two lines solves the corresponding simultaneous equations.',
      mustKnowZh: ['斜截式 $y=mx+c$：$m$ 是斜率，$c$ 是 $y$ 截距，圖像過 $(0,c)$。', '$m>0$ 圖像向右上升，$m<0$ 向右下降，$|m|$ 越大越陡；$m=0$ 是水平線。', '$x$ 截距是 $y=0$ 時的 $x$ 值；求截距就是把另一個變量設為 0。', '兩直線平行則斜率相等；交點坐標同時滿足兩條方程，即聯立方程的解。'],
      mustKnowEn: ['In slope-intercept form $y=mx+c$, $m$ is the slope and $c$ is the y-intercept, so the graph passes through $(0,c)$.', 'If $m>0$ the graph rises to the right, if $m<0$ it falls, and larger $|m|$ means steeper; $m=0$ gives a horizontal line.', 'The x-intercept is the value of $x$ when $y=0$; to find an intercept, set the other variable to 0.', 'Parallel lines have equal slopes, and the intersection point satisfies both equations, so it solves the simultaneous equations.'],
      examTipZh: '讀圖題先看截距、再看斜率符號，逐一排除選項。應用題中斜率常代表變化率（例如每小時收費），截距代表起始量，解釋時要連單位一起寫。',
      examTipEn: 'In graph-reading questions, check the intercept first and then the sign of the slope to eliminate options. In applications, the slope is often a rate such as charge per hour and the intercept a starting amount; interpret both with units.',
      commonTrapZh: '把 $y=2x+3$ 的斜率說成 3、截距說成 2，是把 $m$ 與 $c$ 倒轉的常見錯誤。其次是求 $x$ 截距時把 $x$ 設為 0，正確做法是設 $y=0$ 再解 $x$。',
      commonTrapEn: 'Calling 3 the slope and 2 the intercept in $y=2x+3$ swaps $m$ and $c$. Finding the x-intercept by setting $x=0$ is also wrong; set $y=0$ and solve for $x$.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠由方程讀出斜率和截距並繪畫圖像。', '能夠求直線的 $x$ 截距和 $y$ 截距。', '能夠解釋斜率和截距在情境中的意義。'],
      objectivesEn: ['Be able to read slope and intercept from an equation and sketch the graph.', 'Be able to find the x-intercept and y-intercept of a line.', 'Be able to interpret slope and intercept in context.'],
      sectionsZh: [
        {
          heading: '1. 斜率與截距',
          body: '一次函數 $y=mx+c$ 中，$x$ 每增加 1，$y$ 改變 $m$，所以 $m$ 是變化率。當 $x=0$ 時 $y=c$，所以圖像在 $(0,c)$ 穿過 $y$ 軸。兩者合起來完全決定直線的位置和方向。',
        },
        {
          heading: '2. 由圖像讀方程',
          body: '在圖上找兩點，用斜率公式計 $m$，再讀 $y$ 截距 $c$，便可寫出方程。反過來畫圖時，先標截距，再按斜率「行一格、升 $m$ 格」找第二點，連成直線。',
        },
        {
          heading: '3. 交點與聯立方程',
          body: '兩條直線的交點同時在兩線上，坐標滿足兩條方程，所以解聯立方程等於找交點。斜率相等而截距不同時兩線平行、無交點，對應聯立方程無解。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Slope and intercept',
          body: 'In $y=mx+c$, increasing $x$ by 1 changes $y$ by $m$, so $m$ is the rate of change. When $x=0$, $y=c$, so the graph crosses the y-axis at $(0,c)$. Together, slope and intercept fix the position and direction of the line.',
        },
        {
          heading: '2. Reading an equation from a graph',
          body: 'Pick two points on the graph, calculate $m$ with the slope formula, and read the y-intercept $c$ to write the equation. To draw a graph, mark the intercept first, then use the slope as "across 1, up $m$" to find a second point and join them.',
        },
        {
          heading: '3. Intersections and simultaneous equations',
          body: 'The intersection of two lines lies on both, so its coordinates satisfy both equations; solving simultaneous equations is finding the intersection. Equal slopes with different intercepts give parallel lines with no intersection, matching a system with no solution.',
        },
      ],
      quickRefZh: [
        {
          term: '斜截式',
          detail: '$y=mx+c$',
        },
        {
          term: '斜率意義',
          detail: '$x$ 增 1 時 $y$ 的改變量',
        },
        {
          term: '截距',
          detail: '$y$ 截距 $c$；$x$ 截距令 $y=0$ 求 $x$',
        },
        {
          term: '平行條件',
          detail: '斜率相等',
        },
      ],
      quickRefEn: [
        {
          term: 'Slope-intercept form',
          detail: '$y=mx+c$',
        },
        {
          term: 'Meaning of slope',
          detail: 'Change in $y$ when $x$ increases by 1',
        },
        {
          term: 'Intercepts',
          detail: 'y-intercept $c$; x-intercept from setting $y=0$',
        },
        {
          term: 'Parallel condition',
          detail: 'Equal slopes',
        },
      ],
      workedExampleZh: {
        question: '直線通過 $(2,3)$ 且斜率為 $-2$。求它的方程和 $x$ 截距。',
        steps: ['用點斜式：$y-3=-2(x-2)$。', '整理：$y=-2x+4+3=-2x+7$。', '求 $x$ 截距，令 $y=0$：$0=-2x+7$，得 $x=3.5$。'],
        answer: '方程為 $y=-2x+7$，$x$ 截距為 3.5。',
      },
      workedExampleEn: {
        question: 'A line passes through $(2,3)$ with slope $-2$. Find its equation and x-intercept.',
        steps: ['Use point-slope form: $y-3=-2(x-2)$.', 'Simplifying gives $y=-2x+4+3=-2x+7$.', 'For the x-intercept, set $y=0$: $0=-2x+7$, so $x=3.5$.'],
        answer: 'The equation is $y=-2x+7$ and the x-intercept is 3.5.',
      },
      checklistZh: ['我能夠讀出斜率和 $y$ 截距。', '我能夠由斜率符號判斷圖像升降。', '我能夠正確求兩個截距。', '我能夠解釋斜率作為變化率的意義。'],
      checklistEn: ['I can read the slope and y-intercept from an equation.', 'I can judge rising or falling from the sign of the slope.', 'I can find both intercepts correctly.', 'I can interpret slope as a rate of change.'],
    },
    factors_multiples: {
      subjectId: 'math',
      topicId: 'factors_multiples',
      titleZh: '因數與倍數',
      titleEn: 'Factors & Multiples',
      conceptZh: '因數和倍數描述整數之間的整除關係。把數分解成質因數後，最大公因數和最小公倍數便可系統地求出，常用於分數化簡、週期問題和分組問題。',
      conceptEn: 'Factors and multiples describe divisibility between integers. Prime factorisation gives a systematic way to find the highest common factor and lowest common multiple, used in simplifying fractions, cycle problems, and grouping problems.',
      mustKnowZh: ['若 $a$ 能整除 $b$，$a$ 是 $b$ 的因數，$b$ 是 $a$ 的倍數；1 是所有整數的因數。', '質數只有 1 和本身兩個因數；1 不是質數。質因數分解把數寫成質數的乘積。', '最大公因數（HCF）：取共同質因數的最低次方相乘。最小公倍數（LCM）：取所有質因數的最高次方相乘。', '兩數之積 $=$ HCF $\\times$ LCM，可用來驗算或由其中一個求另一個。'],
      mustKnowEn: ['If $a$ divides $b$ exactly, $a$ is a factor of $b$ and $b$ is a multiple of $a$; 1 is a factor of every integer.', 'A prime number has exactly two factors, 1 and itself; 1 is not prime. Prime factorisation writes a number as a product of primes.', 'Highest common factor: multiply common prime factors at their lowest powers. Lowest common multiple: multiply all prime factors at their highest powers.', 'For two numbers, product $=$ HCF $\\times$ LCM, useful for checking or finding one from the other.'],
      examTipZh: '分組、剪裁成最大相同小塊用 HCF；同時重複、幾時再相遇用 LCM，先按情境判斷。列質因數分解時用指數形式寫齊，逐個質數比較次方，唔好漏。',
      examTipEn: 'Grouping and cutting into the largest equal pieces use the HCF; repeated events meeting again use the LCM, so judge from the context first. Write prime factorisations in index form and compare the power of every prime without omission.',
      commonTrapZh: '把 HCF 和 LCM 的取法倒轉是最常見錯誤：HCF 取共同質因數的最低次方，LCM 取所有質因數的最高次方。其次是把 1 當質數，或分解時停在合數未拆到底。',
      commonTrapEn: 'Swapping the rules for HCF and LCM is the commonest error: the HCF takes common primes at their lowest powers, while the LCM takes all primes at their highest powers. Treating 1 as prime, or stopping a factorisation at composite factors, are also traps.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠列出因數、倍數並作質因數分解。', '能夠用質因數分解求 HCF 和 LCM。', '能夠按情境判斷問題用 HCF 還是 LCM。'],
      objectivesEn: ['Be able to list factors and multiples and carry out prime factorisation.', 'Be able to find the HCF and LCM from prime factorisations.', 'Be able to judge from context whether a problem needs the HCF or the LCM.'],
      sectionsZh: [
        {
          heading: '1. 整除關係',
          body: '$12\\div3=4$ 沒有餘數，所以 3 是 12 的因數，12 是 3 的倍數。因數成對出現，找齊因數可由 1 開始逐個試除；倍數則無限延伸，用乘法逐個寫出。',
        },
        {
          heading: '2. 質因數分解',
          body: '把合數不斷拆分，直至所有因子都是質數，例如 $36=2^2\\times3^2$。指數形式一目了然地顯示每個質數出現的次數，是求 HCF 和 LCM 的基礎。',
        },
        {
          heading: '3. HCF 與 LCM 的取法',
          body: 'HCF 是兩數共同擁有的部分，取共同質因數的最低次方；LCM 要同時是兩數的倍數，取每個質因數出現過的最高次方。兩者相乘剛好等於兩數之積，可作驗算。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Divisibility',
          body: 'Since $12\\div3=4$ with no remainder, 3 is a factor of 12 and 12 is a multiple of 3. Factors come in pairs and can be found by testing divisors from 1 upwards; multiples continue indefinitely by multiplication.',
        },
        {
          heading: '2. Prime factorisation',
          body: 'Split a composite number repeatedly until every factor is prime, as in $36=2^2\\times3^2$. Index form shows at a glance how many times each prime appears and underpins HCF and LCM calculations.',
        },
        {
          heading: '3. Choosing powers for HCF and LCM',
          body: 'The HCF is the shared part of two numbers, taking common primes at their lowest powers. The LCM must be a multiple of both, taking every prime at its highest occurring power. Their product equals the product of the two numbers, which provides a check.',
        },
      ],
      quickRefZh: [
        {
          term: '質因數分解',
          detail: '寫成質數乘積的指數形式',
        },
        {
          term: 'HCF',
          detail: '共同質因數取最低次方相乘',
        },
        {
          term: 'LCM',
          detail: '所有質因數取最高次方相乘',
        },
        {
          term: '驗算關係',
          detail: '兩數之積 $=$ HCF $\\times$ LCM',
        },
      ],
      quickRefEn: [
        {
          term: 'Prime factorisation',
          detail: 'Product of primes in index form',
        },
        {
          term: 'HCF',
          detail: 'Common primes at lowest powers, multiplied',
        },
        {
          term: 'LCM',
          detail: 'All primes at highest powers, multiplied',
        },
        {
          term: 'Check',
          detail: 'Product of numbers $=$ HCF $\\times$ LCM',
        },
      ],
      workedExampleZh: {
        question: '求 36 和 48 的最大公因數和最小公倍數。',
        steps: ['質因數分解：$36=2^2\\times3^2$，$48=2^4\\times3$。', 'HCF 取共同質因數最低次方：$2^2\\times3=12$。', 'LCM 取所有質因數最高次方：$2^4\\times3^2=16\\times9=144$。', '驗算：$12\\times144=1728=36\\times48$，正確。'],
        answer: 'HCF 為 12，LCM 為 144。',
      },
      workedExampleEn: {
        question: 'Find the highest common factor and lowest common multiple of 36 and 48.',
        steps: ['Prime factorisations: $36=2^2\\times3^2$ and $48=2^4\\times3$.', 'The HCF takes common primes at their lowest powers: $2^2\\times3=12$.', 'The LCM takes all primes at their highest powers: $2^4\\times3^2=16\\times9=144$.', 'Check: $12\\times144=1728=36\\times48$, as expected.'],
        answer: 'The HCF is 12 and the LCM is 144.',
      },
      checklistZh: ['我能夠作質因數分解並寫成指數形式。', '我能夠用最低次方求 HCF。', '我能夠用最高次方求 LCM。', '我能夠按情境分辨 HCF 與 LCM 問題。'],
      checklistEn: ['I can carry out prime factorisation in index form.', 'I can find the HCF using lowest powers.', 'I can find the LCM using highest powers.', 'I can distinguish HCF and LCM problems by context.'],
    },
    arithmetic_sequence: {
      subjectId: 'math',
      topicId: 'arithmetic_sequence',
      titleZh: '等差數列',
      titleEn: 'Arithmetic Sequences',
      conceptZh: '等差數列的相鄰項之差固定，稱為公差。知道首項和公差，便可寫出通項、求任意一項，以及用求和公式計前若干項之和。',
      conceptEn: 'In an arithmetic sequence the difference between consecutive terms is constant, called the common difference. Given the first term and common difference, the general term, any specified term, and the sum of the first few terms all follow from formulas.',
      mustKnowZh: ['通項 $T_n=a+(n-1)d$，其中 $a$ 是首項、$d$ 是公差；由首項到第 $n$ 項共加了 $n-1$ 次公差。', '前 $n$ 項和 $S_n=\\dfrac{n}{2}[2a+(n-1)d]=\\dfrac{n}{2}(a+T_n)$，即項數乘首末兩項的平均。', '公差 $d=T_{n+1}-T_n$，可正可負可為零；$d>0$ 遞增，$d<0$ 遞減。', '三數成等差時，中間數是另外兩數的平均，稱為等差中項。'],
      mustKnowEn: ['The general term is $T_n=a+(n-1)d$, where $a$ is the first term and $d$ is the common difference; reaching the $n$-th term adds $d$ exactly $n-1$ times.', 'The sum of the first $n$ terms is $S_n=\\dfrac{n}{2}[2a+(n-1)d]=\\dfrac{n}{2}(a+T_n)$, the number of terms times the average of first and last.', 'The common difference $d=T_{n+1}-T_n$ may be positive, negative, or zero; the sequence increases if $d>0$ and decreases if $d<0$.', 'When three numbers are in arithmetic progression, the middle one is the average of the other two, called the arithmetic mean.'],
      examTipZh: '題目給兩項求公差時，用項值差除以項數差。求和前先數清項數，特別是「由第 5 項到第 20 項」這類範圍，項數是 $20-5+1=16$，唔好直接用 20 代入。',
      examTipEn: 'When two terms are given, divide the difference in values by the difference in positions to get $d$. Count the terms carefully before summing: from the 5th to the 20th term there are $20-5+1=16$ terms, so do not substitute 20 directly.',
      commonTrapZh: '通項寫成 $T_n=a+nd$ 而漏減 1 是最常見錯誤，代入 $n=1$ 應得首項 $a$ 而非 $a+d$。其次是求和公式忘記除以 2，令答案大了一倍。',
      commonTrapEn: 'Writing $T_n=a+nd$ without the minus 1 is the commonest error: at $n=1$ it should give $a$, not $a+d$. Forgetting to divide by 2 in the sum formula doubles the answer.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠由首項和公差寫出通項並求指定項。', '能夠用公式求前 $n$ 項和。', '能夠由已知項反求首項或公差。'],
      objectivesEn: ['Be able to write the general term from the first term and common difference and find specified terms.', 'Be able to find the sum of the first $n$ terms with the formula.', 'Be able to recover the first term or common difference from given terms.'],
      sectionsZh: [
        {
          heading: '1. 公差固定',
          body: '等差數列每一步加同一個公差 $d$，所以數值隨項數線性改變，圖像上各點落在直線上。判斷是否等差，要檢查每對相鄰項之差是否全部相等，只看首兩對並不足夠。',
        },
        {
          heading: '2. 通項的由來',
          body: '首項是 $a$，第二項加一次 $d$，第三項加兩次，所以第 $n$ 項加了 $n-1$ 次：$T_n=a+(n-1)d$。已知任意兩項，可用它們的差除以位置差求 $d$，再反求 $a$。',
        },
        {
          heading: '3. 求和配對法',
          body: '把首項與末項、第二項與倒數第二項配對，每對和相等，共有 $n/2$ 對，所以 $S_n=\\frac{n}{2}(a+T_n)$。這方法對奇數項同樣成立，因為中間項正好是首末平均。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Constant difference',
          body: 'Each step adds the same common difference $d$, so values change linearly with position and the plotted points lie on a straight line. To confirm an arithmetic sequence, check that every pair of consecutive differences is equal, not just the first two pairs.',
        },
        {
          heading: '2. Where the general term comes from',
          body: 'The first term is $a$, the second adds $d$ once, and the third adds it twice, so the $n$-th term adds it $n-1$ times: $T_n=a+(n-1)d$. From any two terms, divide their value difference by their position difference to get $d$, then work back to $a$.',
        },
        {
          heading: '3. Summing by pairing',
          body: 'Pair the first term with the last, the second with the second last, and so on; each pair has the same sum and there are $n/2$ pairs, giving $S_n=\\frac{n}{2}(a+T_n)$. It also works for an odd number of terms because the middle term equals the average of first and last.',
        },
      ],
      quickRefZh: [
        {
          term: '通項',
          detail: '$T_n=a+(n-1)d$',
        },
        {
          term: '前 $n$ 項和',
          detail: '$S_n=\\dfrac{n}{2}[2a+(n-1)d]$',
        },
        {
          term: '求和另一式',
          detail: '$S_n=\\dfrac{n}{2}(a+T_n)$',
        },
        {
          term: '等差中項',
          detail: '中間數 $=\\dfrac{\\text{兩端之和}}{2}$',
        },
      ],
      quickRefEn: [
        {
          term: 'General term',
          detail: '$T_n=a+(n-1)d$',
        },
        {
          term: 'Sum of first $n$ terms',
          detail: '$S_n=\\dfrac{n}{2}[2a+(n-1)d]$',
        },
        {
          term: 'Alternative sum',
          detail: '$S_n=\\dfrac{n}{2}(a+T_n)$',
        },
        {
          term: 'Arithmetic mean',
          detail: 'Middle number $=\\dfrac{\\text{sum of the other two}}{2}$',
        },
      ],
      workedExampleZh: {
        question: '等差數列首項為 5，公差為 3。求第 20 項和前 20 項之和。',
        steps: ['通項 $T_n=5+(n-1)\\times3$。', '第 20 項 $T_{20}=5+19\\times3=5+57=62$。', '前 20 項和 $S_{20}=\\dfrac{20}{2}(5+62)=10\\times67=670$。'],
        answer: '第 20 項為 62，前 20 項之和為 670。',
      },
      workedExampleEn: {
        question: 'An arithmetic sequence has first term 5 and common difference 3. Find the 20th term and the sum of the first 20 terms.',
        steps: ['The general term is $T_n=5+(n-1)\\times3$.', 'The 20th term is $T_{20}=5+19\\times3=5+57=62$.', 'The sum is $S_{20}=\\dfrac{20}{2}(5+62)=10\\times67=670$.'],
        answer: 'The 20th term is 62 and the sum of the first 20 terms is 670.',
      },
      checklistZh: ['我能夠正確寫出通項的 $n-1$。', '我能夠用配對公式求和。', '我能夠由兩項求公差。', '我能夠數清求和範圍的項數。'],
      checklistEn: ['I can write the $n-1$ in the general term correctly.', 'I can sum using the pairing formula.', 'I can find the common difference from two terms.', 'I can count the terms in a summation range correctly.'],
    },
    geometric_sequence: {
      subjectId: 'math',
      topicId: 'geometric_sequence',
      titleZh: '等比數列',
      titleEn: 'Geometric Sequences',
      conceptZh: '等比數列的相鄰項之比固定，稱為公比。知道首項和公比，便可寫出通項和前 $n$ 項和；當公比絕對值小於 1 時，無限項之和收斂到固定值。',
      conceptEn: 'In a geometric sequence the ratio of consecutive terms is constant, called the common ratio. Given the first term and common ratio, the general term and sum of the first $n$ terms follow from formulas; when the ratio has absolute value below 1, the infinite sum converges to a fixed value.',
      mustKnowZh: ['通項 $T_n=ar^{n-1}$，其中 $a$ 是首項、$r$ 是公比；由首項到第 $n$ 項共乘了 $n-1$ 次公比。', '前 $n$ 項和 $S_n=\\dfrac{a(r^n-1)}{r-1}$（$r\\ne1$）；$r=1$ 時每項都是 $a$，$S_n=na$。', '無限項和只在 $|r|<1$ 時存在：$S_\\infty=\\dfrac{a}{1-r}$；$|r|\\ge1$ 時和不收斂。', '三數成等比時，中間數的平方等於另外兩數之積。'],
      mustKnowEn: ['The general term is $T_n=ar^{n-1}$, where $a$ is the first term and $r$ is the common ratio; reaching the $n$-th term multiplies by $r$ exactly $n-1$ times.', 'The sum of the first $n$ terms is $S_n=\\dfrac{a(r^n-1)}{r-1}$ for $r\\ne1$; if $r=1$, every term is $a$ and $S_n=na$.', 'An infinite sum exists only when $|r|<1$: $S_\\infty=\\dfrac{a}{1-r}$. For $|r|\\ge1$ the sum does not converge.', 'When three numbers are in geometric progression, the square of the middle one equals the product of the other two.'],
      examTipZh: '用無限項和公式前，先檢查 $|r|<1$ 並在答卷寫明。求項數的題目通常要取對數解 $r^n$，記得項數必須是正整數，不合的解要捨去。',
      examTipEn: 'Before using the infinite sum formula, check $|r|<1$ and state it in your working. Questions asking for the number of terms usually need logarithms to solve for $r^n$, and the count must be a positive integer.',
      commonTrapZh: '通項寫成 $T_n=ar^n$ 而漏減 1 是最常見錯誤。其次是不檢查公比大小便用無限項和公式，例如 $r=2$ 時套公式會得出荒謬的負數和。',
      commonTrapEn: 'Writing $T_n=ar^n$ without the minus 1 is the commonest error. Applying the infinite sum formula without checking the ratio is another: with $r=2$ it produces an absurd negative total.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠由首項和公比寫出通項並求指定項。', '能夠用公式求前 $n$ 項和。', '能夠判斷無限項和是否存在並計算其值。'],
      objectivesEn: ['Be able to write the general term from the first term and common ratio and find specified terms.', 'Be able to find the sum of the first $n$ terms with the formula.', 'Be able to judge whether an infinite sum exists and calculate it.'],
      sectionsZh: [
        {
          heading: '1. 公比固定',
          body: '等比數列每一步乘同一個公比 $r$，數值按指數方式增長或衰減。$r>1$ 時越來越大，$0<r<1$ 時逐漸趨向零，$r$ 為負時正負交替。判斷是否等比，要檢查每對相鄰項之比是否相等。',
        },
        {
          heading: '2. 通項與求和',
          body: '第 $n$ 項乘了 $n-1$ 次公比，所以 $T_n=ar^{n-1}$。求和公式由 $S_n$ 與 $rS_n$ 相減推導：兩式大部分項抵消，剩下首尾兩端，整理得 $S_n=a(r^n-1)/(r-1)$。',
        },
        {
          heading: '3. 無限項和的條件',
          body: '當 $|r|<1$，項的絕對值越來越小，尾巴的總和趨向零，$S_n$ 趨向 $a/(1-r)$。當 $|r|\\ge1$，項不縮小，和不斷累積或震盪，沒有固定極限，所以公式不適用。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Constant ratio',
          body: 'Each step multiplies by the same common ratio $r$, so values grow or decay exponentially. If $r>1$ they increase, if $0<r<1$ they approach zero, and if $r$ is negative the signs alternate. To confirm a geometric sequence, check that every consecutive ratio is equal.',
        },
        {
          heading: '2. General term and sum',
          body: 'The $n$-th term multiplies by $r$ exactly $n-1$ times, giving $T_n=ar^{n-1}$. The sum formula comes from subtracting $rS_n$ from $S_n$: most terms cancel, leaving the two ends, which rearranges to $S_n=a(r^n-1)/(r-1)$.',
        },
        {
          heading: '3. When an infinite sum exists',
          body: 'When $|r|<1$, terms shrink towards zero and the tail contributes ever less, so $S_n$ approaches $a/(1-r)$. When $|r|\\ge1$, terms do not shrink and the sum keeps growing or oscillating with no fixed limit, so the formula does not apply.',
        },
      ],
      quickRefZh: [
        {
          term: '通項',
          detail: '$T_n=ar^{n-1}$',
        },
        {
          term: '前 $n$ 項和',
          detail: '$S_n=\\dfrac{a(r^n-1)}{r-1}\\ (r\\ne1)$',
        },
        {
          term: '無限項和',
          detail: '$S_\\infty=\\dfrac{a}{1-r}\\ (|r|<1)$',
        },
        {
          term: '等比中項',
          detail: '中間數平方 $=$ 兩端之積',
        },
      ],
      quickRefEn: [
        {
          term: 'General term',
          detail: '$T_n=ar^{n-1}$',
        },
        {
          term: 'Sum of first $n$ terms',
          detail: '$S_n=\\dfrac{a(r^n-1)}{r-1}\\ (r\\ne1)$',
        },
        {
          term: 'Infinite sum',
          detail: '$S_\\infty=\\dfrac{a}{1-r}\\ (|r|<1)$',
        },
        {
          term: 'Geometric mean',
          detail: 'Square of middle number $=$ product of the other two',
        },
      ],
      workedExampleZh: {
        question: '等比數列首項為 3，公比為 2。求第 8 項和前 8 項之和。',
        steps: ['通項 $T_n=3\\times2^{n-1}$。', '第 8 項 $T_8=3\\times2^7=3\\times128=384$。', '前 8 項和 $S_8=\\dfrac{3(2^8-1)}{2-1}=3\\times255=765$。'],
        answer: '第 8 項為 384，前 8 項之和為 765。',
      },
      workedExampleEn: {
        question: 'A geometric sequence has first term 3 and common ratio 2. Find the 8th term and the sum of the first 8 terms.',
        steps: ['The general term is $T_n=3\\times2^{n-1}$.', 'The 8th term is $T_8=3\\times2^7=3\\times128=384$.', 'The sum is $S_8=\\dfrac{3(2^8-1)}{2-1}=3\\times255=765$.'],
        answer: 'The 8th term is 384 and the sum of the first 8 terms is 765.',
      },
      checklistZh: ['我能夠正確寫出通項的 $n-1$ 次方。', '我能夠用公式求前 $n$ 項和。', '我能夠先檢查 $|r|<1$ 才用無限項和。', '我能夠由公比判斷數列增減或交替。'],
      checklistEn: ['I can write the power $n-1$ in the general term correctly.', 'I can sum the first $n$ terms with the formula.', 'I can check $|r|<1$ before using the infinite sum.', 'I can judge growth, decay, or alternation from the ratio.'],
    },
    polynomials: {
      subjectId: 'math',
      topicId: 'polynomials',
      titleZh: '餘式與因式定理',
      titleEn: 'Remainder & Factor Theorem',
      conceptZh: '多項式除法把多項式寫成除式乘商式加餘式。餘式定理讓我們代入一個數便知餘數，因式定理則把「餘數為零」與「有因式」連起來，是因式分解高次多項式的入口。',
      conceptEn: 'Polynomial division writes a polynomial as divisor times quotient plus remainder. The remainder theorem finds the remainder by substituting one number, and the factor theorem links a zero remainder with having a factor, opening the way to factorising higher-degree polynomials.',
      mustKnowZh: ['餘式定理：多項式 $f(x)$ 除以 $(x-a)$ 的餘數是 $f(a)$；除以 $(x+a)$ 的餘數是 $f(-a)$。', '因式定理：$(x-a)$ 是 $f(x)$ 的因式，當且僅當 $f(a)=0$。', '除以 $(ax-b)$ 時餘數是 $f(b/a)$；找因式時先試常數項因數與首項係數因數的比。', '多項式恆等式兩邊對所有 $x$ 成立，可代入特殊值或比較係數求未知常數。'],
      mustKnowEn: ['Remainder theorem: dividing $f(x)$ by $(x-a)$ leaves remainder $f(a)$; dividing by $(x+a)$ leaves $f(-a)$.', 'Factor theorem: $(x-a)$ is a factor of $f(x)$ if and only if $f(a)=0$.', 'Dividing by $(ax-b)$ leaves remainder $f(b/a)$; trial factors use ratios of factors of the constant term to factors of the leading coefficient.', 'A polynomial identity holds for every $x$, so substitute special values or compare coefficients to find unknown constants.'],
      examTipZh: '找因式時先列常數項的因數逐個試代，代入得零即找到因式，再用長除法或綜合除法求商式，商式若是二次式再繼續分解。餘數題唔使做完整除法，代入即可。',
      examTipEn: 'To find a factor, test factors of the constant term by substitution; a zero result gives a factor, then divide to get the quotient and factorise further if it is quadratic. Remainder questions need substitution only, not full division.',
      commonTrapZh: '除以 $(x+2)$ 時代入 $x=2$ 而非 $x=-2$，是符號上最常見的錯誤。其次是找到一個因式便停筆，忘記商式可能還可分解，答案未完全因式分解。',
      commonTrapEn: 'Substituting $x=2$ instead of $x=-2$ when dividing by $(x+2)$ is the commonest sign error. Stopping after one factor and leaving a factorisable quotient is another trap, since the factorisation is then incomplete.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: ['能夠用餘式定理求多項式除法的餘數。', '能夠用因式定理判斷和找出因式。', '能夠把三次多項式完全因式分解。'],
      objectivesEn: ['Be able to find remainders of polynomial division with the remainder theorem.', 'Be able to test for and find factors with the factor theorem.', 'Be able to factorise a cubic polynomial completely.'],
      sectionsZh: [
        {
          heading: '1. 餘式定理的由來',
          body: '把 $f(x)$ 除以 $(x-a)$，可寫成 $f(x)=(x-a)q(x)+r$，其中餘數 $r$ 是常數。代入 $x=a$，第一項變成零，立即得 $f(a)=r$。所以求餘數只需代入，不必做長除法。',
        },
        {
          heading: '2. 因式定理找因式',
          body: '若餘數為零，$f(x)=(x-a)q(x)$，即 $(x-a)$ 是因式；反之若 $(x-a)$ 是因式，代入 $x=a$ 必得零。試根時優先試常數項因數，正負都要試，命中後用除法降次。',
        },
        {
          heading: '3. 恆等式與比較係數',
          body: '若兩多項式恆等，展開後同次項係數必相等。求未知常數可比較係數聯立方程，也可代入令某項消失的特殊 $x$ 值，兩種方法常配合使用。',
        },
      ],
      sectionsEn: [
        {
          heading: '1. Where the remainder theorem comes from',
          body: 'Dividing $f(x)$ by $(x-a)$ gives $f(x)=(x-a)q(x)+r$ with constant remainder $r$. Substituting $x=a$ makes the first term zero, leaving $f(a)=r$. Finding a remainder therefore needs substitution only, not long division.',
        },
        {
          heading: '2. Finding factors with the factor theorem',
          body: 'If the remainder is zero, then $f(x)=(x-a)q(x)$, so $(x-a)$ is a factor; conversely, a factor $(x-a)$ forces $f(a)=0$. Test factors of the constant term, both positive and negative, then divide to reduce the degree.',
        },
        {
          heading: '3. Identities and comparing coefficients',
          body: 'If two polynomials are identical, coefficients of like powers must match after expansion. Unknown constants can be found by comparing coefficients or by substituting special values of $x$ that eliminate terms; the two methods often work together.',
        },
      ],
      quickRefZh: [
        {
          term: '餘式定理',
          detail: '除以 $(x-a)$，餘數 $=f(a)$',
        },
        {
          term: '因式定理',
          detail: '$(x-a)$ 是因式 $\\iff f(a)=0$',
        },
        {
          term: '除以 $(ax-b)$',
          detail: '餘數 $=f\\left(\\dfrac{b}{a}\\right)$',
        },
        {
          term: '試根範圍',
          detail: '常數項因數與首項係數因數之比',
        },
      ],
      quickRefEn: [
        {
          term: 'Remainder theorem',
          detail: 'Dividing by $(x-a)$ leaves remainder $f(a)$',
        },
        {
          term: 'Factor theorem',
          detail: '$(x-a)$ is a factor $\\iff f(a)=0$',
        },
        {
          term: 'Dividing by $(ax-b)$',
          detail: 'Remainder $=f\\left(\\dfrac{b}{a}\\right)$',
        },
        {
          term: 'Trial roots',
          detail: 'Ratios of constant-term factors to leading-coefficient factors',
        },
      ],
      workedExampleZh: {
        question: '設 $f(x)=2x^3-3x^2-11x+6$。證明 $(x-3)$ 是 $f(x)$ 的因式，並把 $f(x)$ 完全因式分解。',
        steps: ['$f(3)=2(27)-3(9)-11(3)+6=54-27-33+6=0$，由因式定理，$(x-3)$ 是因式。', '用長除法把 $f(x)$ 除以 $(x-3)$，商式是 $2x^2+3x-2$。', '再分解商式：$2x^2+3x-2=(2x-1)(x+2)$。', '所以 $f(x)=(x-3)(2x-1)(x+2)$。'],
        answer: '$(x-3)$ 是因式，且 $f(x)=(x-3)(2x-1)(x+2)$。',
      },
      workedExampleEn: {
        question: 'Let $f(x)=2x^3-3x^2-11x+6$. Show that $(x-3)$ is a factor of $f(x)$, and factorise $f(x)$ completely.',
        steps: ['$f(3)=2(27)-3(9)-11(3)+6=54-27-33+6=0$, so by the factor theorem $(x-3)$ is a factor.', 'Dividing $f(x)$ by $(x-3)$ gives quotient $2x^2+3x-2$.', 'Factorising the quotient, $2x^2+3x-2=(2x-1)(x+2)$.', 'Hence $f(x)=(x-3)(2x-1)(x+2)$.'],
        answer: '$(x-3)$ is a factor, and $f(x)=(x-3)(2x-1)(x+2)$.',
      },
      checklistZh: ['我能夠用代入求餘數，唔使長除。', '我能夠正確處理 $(x+a)$ 的代入符號。', '我能夠試根找因式並降次。', '我能夠把商式繼續分解至完全。'],
      checklistEn: ['I can find a remainder by substitution without long division.', 'I can handle the sign when substituting for $(x+a)$.', 'I can test roots to find a factor and reduce the degree.', 'I can factorise the quotient until the factorisation is complete.'],
    },
  },
}
