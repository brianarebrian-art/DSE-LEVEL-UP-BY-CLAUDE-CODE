// 由 promote-sensei-cards.mjs 產生，請勿手動修改；如需更正請修改草稿並重新執行管線。
// 以下每張卡片均由具名真人逐張批准：
//   reviewer : Yuna
//   date     : 2026-08-27
//   source   : batch1-graphs.json
//   approved : 10  (basic 3 / intermediate 4 / hard 3)
// ⚠️ 尚未生效：必須由人手在 ../index.ts 加入 import，才會在學生介面出現。
import type { KnowledgeCard } from '../../types'

export const economicsBatch1GraphsCards: KnowledgeCard[] = [
  {
    "id": "ec-g-demand-shift",
    "subject": "economics",
    "topic": "需求改變與需求量改變",
    "subTopic": "平移還是沿曲線",
    "difficulty": "basic",
    "source": "syllabus",
    "concept": "價格改變引致沿同一條需求曲線移動，稱為需求量改變；價格以外的因素改變則令整條曲線平移，稱為需求改變。判斷準則只有一個：價格有沒有變。",
    "example": "咖啡減價令銷量上升，屬沿曲線移動；市民收入普遍上升，令同一價格下買得更多，屬整條曲線右移。",
    "examTechnique": "落筆前先問價格是否為變動的起點。是則沿曲線，否則平移。這一步判斷錯誤，後續分析會全盤相反。",
    "commonTrap": "把價格以外的因素寫成沿曲線移動，是本課題最常見的失分位，而且往往令整題連鎖出錯。",
    "conceptEn": "A change in price causes a movement along the same demand curve, known as a change in quantity demanded; a change in a factor other than price shifts the whole curve, known as a change in demand. There is only one criterion for telling them apart: whether the price has changed.",
    "exampleEn": "A cut in the price of coffee raising sales is a movement along the curve; a general rise in people's incomes, leading them to buy more at the same price, is a rightward shift of the whole curve.",
    "examTechniqueEn": "Before writing, first ask whether price is the starting point of the change. If it is, there is a movement along the curve; if not, the curve shifts. Getting this judgement wrong will reverse the whole of the analysis that follows.",
    "keywords": [
      "需求改變",
      "需求量改變",
      "需求曲線",
      "平移",
      "沿曲線"
    ],
    "relatedTopics": [
      "市場均衡"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ec-g-supply-shift",
    "subject": "economics",
    "topic": "供給改變與供給量改變",
    "subTopic": "成本變動的方向",
    "difficulty": "basic",
    "source": "syllabus",
    "concept": "生產成本、技術、稅項或生產者數目改變，會令整條供給曲線平移；價格改變則只是沿曲線移動。成本上升令曲線左移，技術進步令曲線右移。",
    "example": "麵粉價格上升，麵包供給曲線左移；新式焗爐令產量效率提高，供給曲線右移。麵包本身售價變動則只是沿曲線移動。",
    "examTechnique": "把題目給出的變動逐項歸類為「價格」或「價格以外」，再決定是平移還是沿曲線；歸類寫在答案內，評閱者才看得到推論過程。",
    "commonTrap": "把供給曲線左移說成「供給量減少」。左移是整體供給下降，供給量減少則專指價格下跌所致，兩者不可互換。",
    "keywords": [
      "供給改變",
      "供給量改變",
      "供給曲線",
      "成本",
      "技術"
    ],
    "relatedTopics": [
      "市場均衡"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ec-g-both-shift",
    "subject": "economics",
    "topic": "兩曲線同時移動",
    "subTopic": "無法確定的一項",
    "difficulty": "hard",
    "source": "syllabus",
    "concept": "當需求與供給同時移動，均衡價格與均衡數量之中必有一項無法確定，取決於兩者移動幅度的相對大小。這不是資料不足，而是結論本身如此。",
    "example": "需求右移而供給亦右移時，數量必定上升，價格則視乎哪一邊移動較多；若供給移動較大，價格反而下跌。",
    "examTechnique": "遇到同時移動，先確定可以肯定的一項，再明確寫出另一項「視乎相對幅度而定」，並各舉一種情況說明。寫出不確定本身就是答案的一部分。",
    "commonTrap": "硬要為兩項都給出方向。憑感覺選一個方向，等於把一個有條件的結論寫成無條件，論證上並不成立。",
    "keywords": [
      "同時移動",
      "均衡價格",
      "均衡數量",
      "不確定",
      "相對幅度"
    ],
    "relatedTopics": [
      "市場均衡"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ec-g-price-ceiling",
    "subject": "economics",
    "topic": "價格上限",
    "subTopic": "有效上限的條件",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "價格上限只有設於均衡價格之下才會產生影響，結果是需求量大於供給量，出現短缺。設於均衡價格之上的上限不會改變市場結果。",
    "example": "租金管制若定於市價之下，願意租的人多於願意放租的單位，輪候與非價格競爭隨之出現；若定於市價之上，市場照舊運作。",
    "examTechnique": "先在圖上標出均衡價格，再標出上限位置，最後才讀出兩個數量的差距。次序倒轉容易把方向讀錯。",
    "commonTrap": "一見價格上限就答短缺，而不檢查它是否設於均衡價格之下。條件不成立時，整段分析都不適用。",
    "keywords": [
      "價格上限",
      "短缺",
      "租金管制",
      "非價格競爭",
      "均衡價格"
    ],
    "relatedTopics": [
      "政府干預"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ec-g-price-floor",
    "subject": "economics",
    "topic": "價格下限",
    "subTopic": "過剩的來源",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "價格下限設於均衡價格之上才有效，結果是供給量大於需求量，出現過剩。過剩並非因為生產者不理性，而是價格被固定在較高水平所致。",
    "example": "最低工資若高於市場工資水平，願意受聘的人數多於僱主願意聘用的人數，差額表現為失業。",
    "examTechnique": "答政策效果時，把過剩的數量在圖上以線段標示，並說明線段兩端各代表甚麼；文字配合圖示比純文字清晰。",
    "commonTrap": "把過剩解釋成「生產太多」。生產者只是按既定價格作最佳反應，問題出在價格被固定，而非決策失誤。",
    "keywords": [
      "價格下限",
      "過剩",
      "最低工資",
      "失業",
      "均衡價格"
    ],
    "relatedTopics": [
      "政府干預"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ec-g-tax-incidence",
    "subject": "economics",
    "topic": "稅項歸宿",
    "subTopic": "由彈性決定",
    "difficulty": "hard",
    "source": "syllabus",
    "concept": "從量稅由買賣雙方分擔，比例取決於雙方彈性的相對大小：彈性較低的一方承擔較多，因為其調整空間較小。法例上向誰徵收並不決定實際負擔。",
    "example": "香煙需求彈性低，稅項大部分由消費者承擔；某項有大量替代品的商品，需求彈性高，稅項則主要由生產者承擔。",
    "examTechnique": "答題先比較雙方彈性，再推出承擔比例，最後才在圖上標示。先比較後推論，論述才有依據。",
    "commonTrap": "認為向生產者徵稅就由生產者承擔。徵收對象與最終負擔是兩回事，這正是稅項歸宿要處理的核心問題。",
    "conceptEn": "A per-unit tax is shared between buyers and sellers, in proportions that depend on the relative elasticities of the two sides: the side with the lower elasticity bears more, because it has less room to adjust. Who the law levies the tax on does not determine who actually bears the burden.",
    "exampleEn": "The elasticity of demand for cigarettes is low, so most of the tax is borne by consumers; for a good with many substitutes, the elasticity of demand is high, so most of the tax is borne by producers.",
    "examTechniqueEn": "In your answer, first compare the elasticities of the two sides, then work out the proportions in which they bear the tax, and only then mark them on the diagram. Comparing first and drawing conclusions afterwards gives your argument a basis.",
    "keywords": [
      "稅項歸宿",
      "從量稅",
      "彈性",
      "承擔",
      "轉嫁"
    ],
    "relatedTopics": [
      "政府干預",
      "彈性"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ec-g-elasticity-revenue",
    "subject": "economics",
    "topic": "彈性與總收益",
    "subTopic": "減價的兩種結果",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "需求富有彈性時，減價令總收益上升；需求缺乏彈性時，減價令總收益下降。價格與總收益的變動方向，由彈性大於一還是小於一決定。",
    "example": "戲院優惠日減價後入場人次大增，總收益上升，反映需求富有彈性；食鹽即使減價，銷量升幅有限，總收益反而下降。",
    "examTechnique": "先判斷彈性，再推收益方向，最後才回答應否減價。三步的次序固定，跳過第一步的答案沒有根據。",
    "commonTrap": "把「減價一定薄利多銷」當成通則。銷量升幅是否足以抵銷價格跌幅，正正取決於彈性，並非必然成立。",
    "keywords": [
      "彈性",
      "總收益",
      "減價",
      "薄利多銷",
      "需求"
    ],
    "relatedTopics": [
      "彈性"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ec-g-external-cost",
    "subject": "economics",
    "topic": "外部成本的圖像",
    "subTopic": "兩條成本曲線",
    "difficulty": "hard",
    "source": "syllabus",
    "concept": "存在外部成本時，社會邊際成本曲線位於私人邊際成本曲線之上，兩者的垂直距離即為外部成本。市場均衡產量位於社會最適產量之右。",
    "example": "工廠排污時，社會承擔的成本高於工廠自己承擔的成本，故工廠按私人成本決定的產量，高於把污染計算在內時的理想產量。",
    "examTechnique": "在圖上先畫私人成本曲線與需求曲線相交得出市場產量，再畫社會成本曲線得出社會最適產量，最後標示兩者之間的無謂損失。",
    "commonTrap": "只畫一條成本曲線便討論外部性。外部性的整個分析建基於兩條曲線的距離，缺了其中一條便無從說明差額。",
    "keywords": [
      "外部成本",
      "社會邊際成本",
      "私人邊際成本",
      "社會最適",
      "無謂損失"
    ],
    "relatedTopics": [
      "市場失靈"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ec-g-subsidy",
    "subject": "economics",
    "topic": "補貼的圖像",
    "subTopic": "與稅項的對稱",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "補貼相當於負的稅項：供給曲線向下移動，均衡數量增加，消費者付出的價格下降而生產者收到的價格上升，兩者的差額即為每單位補貼。",
    "example": "政府為疫苗提供補貼，接種者付款減少，供應機構收入增加，接種數量上升，兩個價格之間的距離就是補貼額。",
    "examTechnique": "把補貼視為稅項的鏡像來處理：稅項推高消費者價格，補貼則推低，圖上的分析步驟完全對應。",
    "commonTrap": "以為補貼全數落入消費者手中。補貼同樣按彈性分配，兩方各得多少，與稅項歸宿用同一套推理。",
    "keywords": [
      "補貼",
      "供給曲線",
      "均衡數量",
      "稅項",
      "彈性"
    ],
    "relatedTopics": [
      "政府干預"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ec-g-reading",
    "subject": "economics",
    "topic": "讀圖基本功",
    "subTopic": "軸、單位與截距",
    "difficulty": "basic",
    "source": "original",
    "concept": "作答圖表題之前必須先讀三樣：兩軸各代表甚麼、單位是甚麼、有沒有截斷起點。三者任何一項讀漏，其後的比較都可能失實。",
    "example": "縱軸由八十開始的柱狀圖，會令兩條相差數個單位的柱看起來相差數倍；換成由零開始，差距便顯得有限。",
    "examTechnique": "在圖旁先寫下兩軸的名稱與單位再作答。這一步只需數秒，卻可以避免整題方向錯誤。",
    "commonTrap": "只看圖形的視覺印象而不看刻度。圖形的陡峭程度受刻度影響，並不直接等於變動幅度。",
    "keywords": [
      "讀圖",
      "軸",
      "單位",
      "截斷",
      "圖表題"
    ],
    "relatedTopics": [
      "市場均衡"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  }
]
