// 由 promote-sensei-cards.mjs 產生，請勿手動修改；如需更正請修改草稿並重新執行管線。
// 以下每張卡片均由具名真人逐張批准：
//   reviewer : Yuna
//   date     : 2026-08-27
//   source   : batch1-statistics.json
//   approved : 10  (basic 2 / intermediate 4 / hard 4)
// ⚠️ 尚未生效：必須由人手在 ../index.ts 加入 import，才會在學生介面出現。
import type { KnowledgeCard } from '../../types'

export const mathBatch1StatisticsCards: KnowledgeCard[] = [
  {
    "id": "ma-s-central",
    "subject": "math",
    "topic": "平均數、中位數與眾數",
    "subTopic": "何時用哪一個",
    "difficulty": "basic",
    "source": "syllabus",
    "concept": "平均數受極端值影響，中位數不受，眾數只反映最常出現的數值。數據存在少數極端值時，中位數較能代表整體水平。",
    "example": "九人月薪各約一萬五，第十人月薪二十萬。平均數被拉高至約三萬四，中位數仍為一萬五，後者更貼近多數人的情況。",
    "examTechnique": "題目若問「哪一個較能代表」，先檢查有沒有極端值；有則答中位數並指出平均數被拉高或拉低。",
    "commonTrap": "一律以平均數作代表值而不檢查數據分佈。有極端值時，平均數可能不接近任何一個實際數據。",
    "keywords": [
      "平均數",
      "中位數",
      "眾數",
      "極端值",
      "代表值"
    ],
    "relatedTopics": [
      "統計"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ma-s-sd",
    "subject": "math",
    "topic": "標準差",
    "subTopic": "量度離散而非好壞",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "標準差量度數據相對平均數的離散程度。數值大表示分佈分散，數值小表示集中，本身不含優劣判斷。",
    "example": "兩班平均分同為六十分，甲班標準差為五，乙班為二十。甲班成績集中，乙班則高低懸殊，兩班的教學需要並不相同。",
    "examTechnique": "比較兩組數據時必須同時提及平均數與標準差；只講其中一項，無法說明兩組分佈的差異。",
    "commonTrap": "把標準差小理解為成績好。標準差只講分散程度，一班全部不及格亦可以有很小的標準差。",
    "conceptEn": "The standard deviation measures how spread out the data are about the mean. A large value means the distribution is spread out and a small value means it is concentrated; by itself it carries no judgement of good or bad.",
    "exampleEn": "Two classes both have a mean mark of 60; Class A has a standard deviation of 5 and Class B has one of 20. Class A's marks are concentrated, while Class B's vary widely, so the two classes have different teaching needs.",
    "examTechniqueEn": "When comparing two sets of data, you must mention both the mean and the standard deviation; mentioning only one cannot explain how the two distributions differ.",
    "keywords": [
      "標準差",
      "離散",
      "分佈",
      "比較",
      "統計"
    ],
    "relatedTopics": [
      "統計"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ma-s-sd-transform",
    "subject": "math",
    "topic": "數據變換對統計量的影響",
    "subTopic": "加常數與乘常數",
    "difficulty": "hard",
    "source": "syllabus",
    "concept": "每個數據加上同一常數，平均數隨之增加而標準差不變；每個數據乘以常數 k，平均數乘以 k 而標準差乘以 k 的絕對值。",
    "example": "全班每人加五分，平均分升五分，標準差不變，因為各人之間的距離沒有改變；若全班分數乘以二，標準差亦乘以二。",
    "examTechnique": "先判斷變換屬於加常數還是乘常數，再分別處理平均數與標準差；兩者的反應規則不同，不可一併套用。",
    "commonTrap": "以為加分之後標準差亦會上升。加同一常數只是整體平移，數據之間的相對距離完全不變。",
    "keywords": [
      "數據變換",
      "標準差",
      "平均數",
      "加常數",
      "乘常數"
    ],
    "relatedTopics": [
      "統計"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ma-s-boxplot",
    "subject": "math",
    "topic": "箱形圖",
    "subTopic": "五個數與四分位距",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "箱形圖由最小值、下四分位數、中位數、上四分位數與最大值構成。箱的長度即四分位距，代表中間一半數據的分佈範圍。",
    "example": "箱短而鬚長，表示中間一半數據集中，但兩端有較分散的數值；箱長則表示中間一半本身已頗為分散。",
    "examTechnique": "比較兩個箱形圖時，先比中位數的位置，再比箱的長度，最後才看鬚的長度。三者分別回答不同的問題。",
    "commonTrap": "以為箱內包含一半的數值範圍就等於一半的數據落在該範圍以外是平均分佈。鬚的長度不代表該範圍內的數據量。",
    "keywords": [
      "箱形圖",
      "四分位數",
      "四分位距",
      "中位數",
      "五數概括"
    ],
    "relatedTopics": [
      "統計"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ma-s-cumulative",
    "subject": "math",
    "topic": "累積頻數曲線",
    "subTopic": "由圖讀出百分位",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "累積頻數曲線的縱軸是累積至該點的數據數目。要讀中位數便在總數一半的位置橫向切入，再向下讀出對應數值。",
    "example": "四十個數據的累積頻數曲線，中位數在縱軸二十處讀出；下四分位數在十處，上四分位數在三十處。",
    "examTechnique": "先在縱軸算好要用的位置並標記，再一次過讀出三個四分位數，比逐個重新計算省時而且不易出錯。",
    "commonTrap": "把累積頻數當作頻數來讀。累積頻數曲線必定不下降，若讀出「某組頻數」需要相鄰兩點相減。",
    "conceptEn": "The vertical axis of a cumulative frequency curve is the number of data values accumulated up to that point. To read off the median, go across from half the total, then down to read the corresponding value.",
    "exampleEn": "For a cumulative frequency curve of forty data values, the median is read off at 20 on the vertical axis; the lower quartile is at 10 and the upper quartile is at 30.",
    "examTechniqueEn": "First work out and mark the positions you need on the vertical axis, then read off all three quartiles in one go; this is quicker and less error-prone than working them out one by one again.",
    "keywords": [
      "累積頻數",
      "曲線",
      "百分位",
      "四分位數",
      "統計圖"
    ],
    "relatedTopics": [
      "統計"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ma-s-correlation",
    "subject": "math",
    "topic": "相關與因果",
    "subTopic": "兩者不可互推",
    "difficulty": "hard",
    "source": "original",
    "concept": "兩個變數同步變動，可能因為其一導致其二、其二導致其一、兩者同受第三因素影響，或純屬巧合。相關本身不足以確立因果。",
    "example": "雪糕銷量與泳池遇溺數字同步上升，兩者並無因果關係，共同原因是天氣炎熱。",
    "examTechnique": "見到題目由數據推出「因為所以」，先問有沒有可能的第三因素，並在答案中明確指出其他解釋的可能。",
    "commonTrap": "把散點圖呈現的趨勢直接寫成原因。趨勢說明兩者一同變動，並未說明其中一方導致另一方。",
    "keywords": [
      "相關",
      "因果",
      "散點圖",
      "第三因素",
      "統計推論"
    ],
    "relatedTopics": [
      "統計"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ma-s-sampling",
    "subject": "math",
    "topic": "抽樣偏差",
    "subTopic": "樣本從何而來",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "樣本若不能代表整體，結論便不能推廣，樣本再大亦無補於事。偏差來自抽樣方法，而非樣本數目。",
    "example": "在圖書館訪問學生的閱讀時數，結果必然偏高，因為肯到圖書館的一群本身就與整體不同。",
    "examTechnique": "評論調查時，先指出樣本來自哪一群人，再說明這一群與目標整體有何系統性差異，最後才談結論可信度。",
    "commonTrap": "以「樣本太少」作為唯一批評。抽樣方法有偏差時，增加樣本只會令有偏差的結論更穩定，並不會令它變得正確。",
    "keywords": [
      "抽樣",
      "偏差",
      "樣本",
      "代表性",
      "調查"
    ],
    "relatedTopics": [
      "統計"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ma-s-misleading",
    "subject": "math",
    "topic": "誤導性統計圖",
    "subTopic": "截斷縱軸的效果",
    "difficulty": "basic",
    "source": "syllabus",
    "concept": "縱軸不由零開始時，微小的差距會在視覺上放大。圖形本身沒有造假，但讀者得到的印象與數據的實際幅度不符。",
    "example": "縱軸由八十開始的柱狀圖，八十二與八十六看起來相差一倍，實際差距僅為百分之五。",
    "examTechnique": "評論統計圖時逐項檢查：縱軸起點、刻度是否等距、柱寬是否一致、有沒有使用立體效果。逐項寫出比籠統說「誤導」清楚。",
    "commonTrap": "只答「圖表有誤導」而不指出誤導的機制。指出是縱軸截斷還是刻度不等距，才顯示看得懂圖。",
    "keywords": [
      "誤導",
      "統計圖",
      "縱軸",
      "截斷",
      "刻度"
    ],
    "relatedTopics": [
      "統計"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ma-s-mutually-exclusive",
    "subject": "math",
    "topic": "互斥與獨立",
    "subTopic": "兩個容易混淆的概念",
    "difficulty": "hard",
    "source": "syllabus",
    "concept": "互斥指兩事件不能同時發生，即 P(A 且 B) 等於零；獨立指一方發生與否不影響另一方，即 P(A 且 B) 等於 P(A) 乘 P(B)。兩者是不同性質。",
    "example": "擲一枚骰子，出現一點與出現二點互斥；擲兩枚骰子，第一枚出現一點與第二枚出現二點則互相獨立。",
    "examTechnique": "判斷之前先問：兩事件可否同時發生。不可以便是互斥，可以則再檢查機率是否相乘成立。",
    "commonTrap": "把互斥當成獨立。兩個機率皆非零的互斥事件必定不獨立，因為其一發生時另一必定不發生，影響顯然存在。",
    "conceptEn": "Mutually exclusive means the two events cannot happen at the same time, i.e. P(A and B) equals zero; independent means whether one happens does not affect the other, i.e. P(A and B) equals P(A) multiplied by P(B). They are different properties.",
    "exampleEn": "When rolling one die, getting a one and getting a two are mutually exclusive; when rolling two dice, getting a one on the first die and a two on the second are independent of each other.",
    "examTechniqueEn": "Before deciding, first ask: can the two events happen at the same time? If not, they are mutually exclusive; if they can, then check whether the probabilities multiply as required.",
    "keywords": [
      "互斥",
      "獨立",
      "機率",
      "事件",
      "概率"
    ],
    "relatedTopics": [
      "概率"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "ma-s-conditional",
    "subject": "math",
    "topic": "條件機率",
    "subTopic": "分母換了甚麼",
    "difficulty": "hard",
    "source": "syllabus",
    "concept": "條件機率把考慮範圍縮窄至已知條件成立的情況，即分母由全體換成該條件的部分。P(A 在 B 之下) 等於 P(A 且 B) 除以 P(B)。",
    "example": "已知抽出的是女生，再問她參加了樂團的機率，分母是女生人數而非全校人數。換錯分母，答案必然偏離。",
    "examTechnique": "先寫出分母代表哪一群人，再寫分子。把兩者用文字寫出來，比直接套公式更少出錯。",
    "commonTrap": "把 P(A 在 B 之下) 與 P(B 在 A 之下) 當成相同。兩者分母不同，數值通常不相等，這是條件機率最常見的誤解。",
    "keywords": [
      "條件機率",
      "分母",
      "機率",
      "貝葉斯",
      "概率"
    ],
    "relatedTopics": [
      "概率"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  }
]
