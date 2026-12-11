import type { StudyNote } from './types'

/**
 * 自學筆記示範內容（原創撰寫，不抄補習社、教科書或公開試試題）。
 * 每份筆記均按知識凝結模板 v2 填寫升級欄位，中英內容對等。
 */
export const SHOWCASE_B: Record<string, Record<string, StudyNote>> = {
  economics: {
    demand_supply: {
      subjectId: 'economics',
      topicId: 'demand_supply',
      titleZh: '需求與供應',
      titleEn: 'Demand and Supply',
      conceptZh:
        '需求與供應共同決定市場價格與交易量。價格改變只會令需求量或供應量沿着原有曲線移動；價格以外的因素改變，則會令整條曲線移位，並帶來新的均衡。',
      conceptEn:
        'Demand and supply together determine the market price and quantity traded. A price change moves quantity demanded or quantity supplied along the existing curve, while a non-price factor shifts the whole curve and creates a new equilibrium.',
      mustKnowZh: [
        '需求定律：在其他因素不變下，價格上升，需求量下降，需求曲線向右下傾斜。',
        '供應定律：在其他因素不變下，價格上升，供應量上升，供應曲線向右上傾斜。',
        '均衡出現在需求量等於供應量之處，短缺會推高價格，過剩會壓低價格。',
        '收入、品味、替代品與互補品價格等非價格因素會令需求曲線移位。',
      ],
      mustKnowEn: [
        'Law of demand: other things equal, a higher price lowers quantity demanded, so the demand curve slopes downwards.',
        'Law of supply: other things equal, a higher price raises quantity supplied, so the supply curve slopes upwards.',
        'Equilibrium occurs where quantity demanded equals quantity supplied; a shortage pushes price up and a surplus pushes price down.',
        'Non-price factors such as income, tastes, and prices of substitutes and complements shift the demand curve.',
      ],
      examTipZh:
        '作答時先判斷改變的是價格本身還是非價格因素，再決定是沿曲線移動還是整條曲線移位，最後才比較新舊均衡的價格與交易量，並在圖上標明座標軸與曲線名稱。',
      examTipEn:
        'First decide whether the price itself or a non-price factor has changed, then choose between a movement along a curve and a shift of the whole curve, and only then compare the old and new equilibrium price and quantity, labelling axes and curves on the diagram.',
      commonTrapZh:
        '最常見錯誤是把「需求增加」寫成「需求量增加」：前者是整條曲線右移，後者只是價格下跌時沿曲線移動，兩者的圖像與成因完全不同。',
      commonTrapEn:
        'The most common error is writing an increase in quantity demanded when demand itself has increased: the first is a movement along the curve after a price fall, while the second is a rightward shift of the whole curve, with a different cause and diagram.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: [
        '能夠區分需求與需求量、供應與供應量，並正確繪畫兩條曲線。',
        '能夠運用非價格因素解釋需求或供應曲線移位的方向。',
        '能夠求出均衡價格與均衡數量，並預測外在改變後的均衡變化。',
      ],
      objectivesEn: [
        'Be able to distinguish demand from quantity demanded and supply from quantity supplied, and draw both curves correctly.',
        'Be able to use non-price factors to explain the direction of a demand or supply shift.',
        'Be able to find the equilibrium price and quantity and predict how equilibrium changes after an external change.',
      ],
      sectionsZh: [
        {
          heading: '需求：價格與需求量的反向關係',
          body: '需求是指在不同價格下，消費者願意並能夠購買的數量。價格上升時，消費者會減少購買、轉買替代品或延遲消費，因此需求量下降，這就是需求定律。可是，收入增加、品味改變或替代品加價並非貨品本身價格改變，而是令消費者在每一個價格下都願意買得更多，整條需求曲線因而向右移。',
        },
        {
          heading: '供應：成本與生產意欲',
          body: '供應是指在不同價格下，生產者願意並能夠出售的數量。價格上升令邊際收益提高，生產者願意增產，所以供應量上升。相反，工資、租金或原材料價格上升會提高生產成本，令生產者在每一個價格下都減少供應，整條供應曲線向左移；生產技術進步則會降低成本，令供應曲線向右移。',
        },
        {
          heading: '均衡與變動分析',
          body: '當需求量等於供應量，市場達到均衡，價格沒有上升或下跌的壓力。若價格低於均衡水平，需求量大於供應量，出現短缺，買家競爭會推高價格；若價格高於均衡水平，則出現過剩，賣家減價清貨會壓低價格。分析任何事件時，應先找出受影響的曲線與移位方向，再讀出新均衡的價格與交易量是上升還是下降。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Demand: the inverse link between price and quantity demanded',
          body: 'Demand is the quantity consumers are willing and able to buy at each price. When price rises, consumers buy less, switch to substitutes, or postpone spending, so quantity demanded falls; this is the law of demand. By contrast, higher income, changing tastes, or a higher price of a substitute is not a change in the price of the good itself, and it makes consumers willing to buy more at every price, shifting the whole demand curve to the right.',
        },
        {
          heading: 'Supply: costs and the incentive to produce',
          body: 'Supply is the quantity producers are willing and able to sell at each price. A higher price raises the reward from selling one more unit, so producers expand output and quantity supplied rises. Higher wages, rent, or raw material prices raise production costs and reduce supply at every price, shifting the supply curve to the left, while better technology lowers costs and shifts it to the right.',
        },
        {
          heading: 'Equilibrium and analysing changes',
          body: 'The market is in equilibrium when quantity demanded equals quantity supplied, so price faces no pressure to rise or fall. Below the equilibrium price, quantity demanded exceeds quantity supplied and the resulting shortage bids price up; above it, a surplus leads sellers to cut price. To analyse any event, identify the affected curve and its direction of shift first, then read off whether the new equilibrium price and quantity rise or fall.',
        },
      ],
      quickRefZh: [
        { term: '需求函數', detail: '$Q_d = a - bP$，其中 $b > 0$，價格越高，需求量越低。' },
        { term: '供應函數', detail: '$Q_s = c + dP$，其中 $d > 0$，價格越高，供應量越高。' },
        { term: '均衡條件', detail: '$Q_d = Q_s$，解出的價格為均衡價格，數量為均衡數量。' },
        { term: '價格彈性', detail: '$E_d = \\frac{\\%\\Delta Q_d}{\\%\\Delta P}$，絕對值大於 1 為富有彈性，小於 1 為缺乏彈性。' },
      ],
      quickRefEn: [
        { term: 'Demand function', detail: '$Q_d = a - bP$ with $b > 0$: a higher price means a lower quantity demanded.' },
        { term: 'Supply function', detail: '$Q_s = c + dP$ with $d > 0$: a higher price means a higher quantity supplied.' },
        { term: 'Equilibrium condition', detail: '$Q_d = Q_s$; solving gives the equilibrium price and quantity.' },
        { term: 'Price elasticity', detail: '$E_d = \\frac{\\%\\Delta Q_d}{\\%\\Delta P}$; an absolute value above 1 is elastic and below 1 is inelastic.' },
      ],
      workedExampleZh: {
        question:
          '某小食店每週的需求為 $Q_d = 120 - 4P$，供應為 $Q_s = 20 + 6P$，其中 $P$ 為售價（元）。求均衡價格與均衡數量。若居民收入上升，令每個價格下的需求量都增加 20 份，求新的均衡。',
        steps: [
          '均衡時需求量等於供應量，所以 $120 - 4P = 20 + 6P$，整理得 $100 = 10P$。',
          '解得均衡價格 $P = 10$ 元，代入供應式得均衡數量 $Q = 20 + 6 \\times 10 = 80$ 份。',
          '收入上升是需求的非價格因素，需求曲線右移，新需求為 $Q_d = 140 - 4P$。',
          '再令 $140 - 4P = 20 + 6P$，得 $120 = 10P$，所以新價格為 12 元，新數量為 $20 + 6 \\times 12 = 92$ 份。',
        ],
        answer: '原均衡為價格 10 元、數量 80 份；收入上升後，新均衡為價格 12 元、數量 92 份，價格與交易量同時上升。',
      },
      workedExampleEn: {
        question:
          'Weekly demand for a snack shop is $Q_d = 120 - 4P$ and supply is $Q_s = 20 + 6P$, where $P$ is the price in dollars. Find the equilibrium price and quantity. If residents earn more and demand rises by 20 units at every price, find the new equilibrium.',
        steps: [
          'At equilibrium quantity demanded equals quantity supplied, so $120 - 4P = 20 + 6P$, which simplifies to $100 = 10P$.',
          'The equilibrium price is $P = 10$ dollars, and substituting into supply gives $Q = 20 + 6 \\times 10 = 80$ units.',
          'Higher income is a non-price factor of demand, so the demand curve shifts right to $Q_d = 140 - 4P$.',
          'Setting $140 - 4P = 20 + 6P$ gives $120 = 10P$, so the new price is 12 dollars and the new quantity is $20 + 6 \\times 12 = 92$ units.',
        ],
        answer: 'The original equilibrium is a price of 10 dollars and a quantity of 80 units; after income rises, the new equilibrium is 12 dollars and 92 units, so both price and quantity traded increase.',
      },
      checklistZh: [
        '能夠正確分辨沿曲線移動與整條曲線移位。',
        '能夠列出影響需求與供應的非價格因素。',
        '能夠用 $Q_d = Q_s$ 解出均衡價格與數量。',
        '能夠預測曲線移位後價格與交易量的升跌。',
      ],
      checklistEn: [
        'I can distinguish a movement along a curve from a shift of the whole curve.',
        'I can list non-price factors affecting demand and supply.',
        'I can solve for equilibrium price and quantity using $Q_d = Q_s$.',
        'I can predict how price and quantity change after a curve shifts.',
      ],
    },
  },
  bafs: {
    business_env: {
      subjectId: 'bafs',
      topicId: 'business_env',
      titleZh: '商業環境',
      titleEn: 'Business Environment',
      conceptZh:
        '企業在內部資源與外部環境的互動中營運。管理層既要善用人力、資金與技術等內部條件，也要監察政治、經濟、社會、科技與法律等外部變化，並平衡不同持份者的利益。',
      conceptEn:
        'A business operates through the interaction of its internal resources and its external environment. Managers must use internal strengths such as staff, finance, and technology well, monitor political, economic, social, technological, and legal changes outside, and balance the interests of different stakeholders.',
      mustKnowZh: [
        '內部環境包括人力資源、財務資源、生產能力與企業文化，較受管理層控制。',
        '外部環境包括政治、經濟、社會、科技、法律與自然環境，企業只能適應而不能控制。',
        '持份者包括股東、員工、顧客、供應商、政府與社區，各自的期望可能互相衝突。',
        '企業社會責任要求企業在追求利潤之餘，兼顧員工、顧客、社區與環境的長遠利益。',
      ],
      mustKnowEn: [
        'The internal environment covers human resources, finance, production capacity, and corporate culture, and is largely within management control.',
        'The external environment covers political, economic, social, technological, legal, and natural forces, which a business can adapt to but not control.',
        'Stakeholders include shareholders, employees, customers, suppliers, the government, and the community, and their expectations may conflict.',
        'Corporate social responsibility requires a business to pursue profit while also protecting the long-term interests of staff, customers, the community, and the environment.',
      ],
      examTipZh:
        '個案題要先引用個案證據，再指出所屬環境因素或持份者，最後解釋對企業的影響與可行的回應；只列出因素名稱而沒有聯繫個案，通常不能取得應用分數。',
      examTipEn:
        'In a case question, quote evidence from the case first, then name the environmental factor or stakeholder, and finally explain the effect on the business and a feasible response; listing factor names without linking them to the case rarely earns application marks.',
      commonTrapZh:
        '常見陷阱是把競爭對手與供應商等「微觀外部因素」誤當成企業可控制的內部因素，或把所有外部變化都籠統寫成「經濟因素」，而沒有分辨租金上升屬經濟因素、最低工資法例屬法律因素。',
      commonTrapEn:
        'A common trap is treating competitors and suppliers, which are micro external factors, as internal factors under business control, or labelling every external change as economic without distinguishing a rent rise as economic from a minimum wage law as legal.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: [
        '能夠分辨企業的內部環境與外部環境，並舉出具體例子。',
        '能夠分析主要持份者的期望，以及期望衝突時的管理取捨。',
        '能夠評估企業回應環境變化與履行社會責任的方法。',
      ],
      objectivesEn: [
        'Be able to distinguish the internal and external environment of a business with concrete examples.',
        'Be able to analyse the expectations of major stakeholders and the trade-offs when those expectations conflict.',
        'Be able to evaluate ways for a business to respond to environmental change and fulfil social responsibility.',
      ],
      sectionsZh: [
        {
          heading: '內部環境：企業可控制的條件',
          body: '內部環境是企業內部的資源與能力，包括員工的技能、資金是否充裕、設備與資訊系統、品牌聲譽和企業文化。這些條件大致受管理層控制，管理層可以透過招聘、培訓、融資和改善流程去強化優勢。分析個案時，應指出哪一項內部條件幫助或限制了企業回應外在變化，而不是只寫「管理不善」一類空泛判斷。',
        },
        {
          heading: '外部環境：企業必須適應的變化',
          body: '外部環境可分為宏觀與微觀兩層。宏觀因素包括政治與法律、經濟景氣、社會潮流、科技發展和自然環境，例如稅制改變、利率上升、健康飲食風氣、網上支付普及和極端天氣。微觀因素則是與企業直接互動的顧客、競爭對手和供應商。企業不能控制這些力量，但可以透過市場研究和風險管理提早預備，把威脅轉化為機會。',
        },
        {
          heading: '持份者與企業社會責任',
          body: '股東期望回報，員工期望合理薪酬與安全工作環境，顧客期望物有所值，供應商期望準時付款，政府與社區則期望企業守法並減少污染。這些期望有時互相衝突，例如加薪有利員工但增加成本。履行企業社會責任不是做慈善點綴，而是把誠信營商、保障員工和保護環境納入日常決策，長遠有助建立信任與品牌價值。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Internal environment: conditions the business can control',
          body: 'The internal environment consists of resources and capabilities inside the business, including staff skills, available finance, equipment and information systems, brand reputation, and corporate culture. These conditions are largely within management control, so managers can strengthen them through recruitment, training, financing, and process improvement. In case analysis, identify which internal condition helps or limits the response to outside change instead of offering vague judgements about poor management.',
        },
        {
          heading: 'External environment: changes the business must adapt to',
          body: 'The external environment has macro and micro layers. Macro factors include politics and law, economic conditions, social trends, technology, and the natural environment, such as tax changes, rising interest rates, healthier eating habits, wider use of online payment, and extreme weather. Micro factors are customers, competitors, and suppliers who interact directly with the business. A business cannot control these forces, but market research and risk management help it prepare early and turn threats into opportunities.',
        },
        {
          heading: 'Stakeholders and corporate social responsibility',
          body: 'Shareholders expect returns, employees expect fair pay and a safe workplace, customers expect value for money, suppliers expect prompt payment, and the government and community expect legal compliance and less pollution. These expectations sometimes conflict, as higher wages benefit staff but raise costs. Corporate social responsibility is not decorative charity; it means building honest trading, staff protection, and environmental care into everyday decisions, which supports trust and brand value in the long run.',
        },
      ],
      quickRefZh: [
        { term: '內部環境', detail: '人力、財務、設備、品牌與文化等企業內部條件，較受管理層控制。' },
        { term: '宏觀外部因素', detail: '政治、經濟、社會、科技、法律與自然環境，企業只能監察與適應。' },
        { term: '微觀外部因素', detail: '顧客、競爭對手與供應商等直接影響企業日常營運的持份者。' },
        { term: '企業社會責任', detail: '在追求利潤時兼顧員工、顧客、社區與環境的長遠利益。' },
      ],
      quickRefEn: [
        { term: 'Internal environment', detail: 'Staff, finance, equipment, brand, and culture inside the business, largely under management control.' },
        { term: 'Macro external factors', detail: 'Political, economic, social, technological, legal, and natural forces that a business can only monitor and adapt to.' },
        { term: 'Micro external factors', detail: 'Customers, competitors, and suppliers who directly affect daily operations.' },
        { term: 'Corporate social responsibility', detail: 'Pursuing profit while protecting the long-term interests of staff, customers, the community, and the environment.' },
      ],
      workedExampleZh: {
        question:
          '一間社區麵包店面對租金上升、顧客愈來愈重視低糖食品，同時附近新開了一間連鎖咖啡店。店主考慮加價，但員工要求加薪，股東則希望維持派息。試指出兩項外部環境因素、一項持份者衝突，並提出一項回應。',
        steps: [
          '租金上升屬於經濟因素，會提高營運成本；顧客重視低糖食品屬於社會因素，反映消費潮流改變；新連鎖咖啡店則是競爭對手，屬於微觀外部因素。',
          '員工要求加薪與股東希望維持派息互相衝突，因為薪酬支出增加會減少可分配利潤，管理層需要在員工士氣與股東回報之間取捨。',
          '麵包店可推出低糖產品並以社區新鮮烘焙作賣點，回應社會潮流之餘與連鎖店作出差異化。',
          '同時，店主可與員工商討按生產力調整薪酬，並向股東解釋短期派息減少是為了長遠競爭力。',
        ],
        answer: '外部因素包括租金上升的經濟因素、低糖潮流的社會因素與新競爭對手；持份者衝突在於員工加薪與股東派息之間；可行回應是產品差異化加上與員工和股東溝通取捨。',
      },
      workedExampleEn: {
        question:
          'A neighbourhood bakery faces higher rent and customers who increasingly prefer low-sugar food, while a chain coffee shop has just opened nearby. The owner considers raising prices, but staff demand higher wages and shareholders want dividends maintained. Identify two external factors and one stakeholder conflict, and suggest one response.',
        steps: [
          'Higher rent is an economic factor that raises operating costs; the preference for low-sugar food is a social factor reflecting changing tastes; the new chain shop is a competitor and therefore a micro external factor.',
          'Staff demand for higher wages conflicts with shareholder demand for maintained dividends, because higher payroll reduces distributable profit, so management must trade off staff morale against shareholder returns.',
          'The bakery can launch low-sugar products and promote fresh local baking, responding to the social trend while differentiating itself from the chain.',
          'At the same time, the owner can negotiate pay linked to productivity and explain to shareholders that lower short-term dividends protect long-term competitiveness.',
        ],
        answer: 'External factors include the economic factor of higher rent, the social factor of the low-sugar trend, and the new competitor; the stakeholder conflict is between staff wages and shareholder dividends; a feasible response is product differentiation combined with honest communication about the trade-off.',
      },
      checklistZh: [
        '能夠分辨內部、宏觀外部與微觀外部因素。',
        '能夠按個案證據判斷因素類別，而非背誦清單。',
        '能夠指出持份者期望之間的衝突與取捨。',
        '能夠提出兼顧利潤與社會責任的回應。',
      ],
      checklistEn: [
        'I can distinguish internal, macro external, and micro external factors.',
        'I can classify factors from case evidence rather than reciting a list.',
        'I can identify conflicts and trade-offs among stakeholder expectations.',
        'I can propose responses that balance profit and social responsibility.',
      ],
    },
  },
  ict: {
    data_representation: {
      subjectId: 'ict',
      topicId: 'data_representation',
      titleZh: '資料表示與處理',
      titleEn: 'Data Representation and Processing',
      conceptZh:
        '電腦以二進制位元儲存所有資料，數字、文字、圖像與聲音都必須先編碼成 0 和 1。理解進制轉換、字符編碼與檔案大小計算，是判斷儲存需求與資料處理方法的基礎。',
      conceptEn:
        'A computer stores all data as binary bits, so numbers, text, images, and sound must first be encoded as 0s and 1s. Understanding number base conversion, character encoding, and file size calculation is the foundation for judging storage needs and data processing methods.',
      mustKnowZh: [
        '一個位元組等於 8 個位元，$n$ 個位元可表示 $2^n$ 個不同數值。',
        '十六進制每位對應 4 個二進制位元，常用來簡潔表示二進制數據。',
        'ASCII 以 7 或 8 個位元表示英文字符，Unicode 可表示包括中文在內的多國文字。',
        '圖像檔案大小取決於解像度與色深，聲音檔案大小取決於採樣頻率、位元深度與聲道數目。',
      ],
      mustKnowEn: [
        'One byte equals 8 bits, and $n$ bits can represent $2^n$ different values.',
        'Each hexadecimal digit corresponds to 4 binary bits, so hexadecimal is a compact way to write binary data.',
        'ASCII uses 7 or 8 bits for English characters, while Unicode can represent scripts including Chinese.',
        'Image file size depends on resolution and colour depth, and sound file size depends on sampling rate, bit depth, and number of channels.',
      ],
      examTipZh:
        '計算題要寫齊單位換算步驟，分清位元與位元組，並留意題目用的是 $1\\ \\text{KB} = 1024$ 位元組還是十進制近似；進制轉換題可用位值表逐位核對，避免跳步出錯。',
      examTipEn:
        'In calculation questions, show every unit conversion, distinguish bits from bytes, and check whether the question uses $1\\ \\text{KB} = 1024$ bytes or a decimal approximation; for base conversion, check each digit with a place value table instead of skipping steps.',
      commonTrapZh:
        '最常見陷阱是把位元當成位元組，令檔案大小差了 8 倍；另一陷阱是忘記二補碼表示負數時最高位是符號位，不能把負數直接寫成正數的二進制再加負號。',
      commonTrapEn:
        'The most common trap is treating bits as bytes, making a file size wrong by a factor of 8; another is forgetting that in two complement form the most significant bit is the sign bit, so a negative number cannot be written as a minus sign followed by the binary form of the positive value.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: [
        '能夠在十進制、二進制與十六進制之間正確轉換整數。',
        '能夠解釋文字、圖像與聲音如何編碼成二進制數據。',
        '能夠計算未壓縮圖像與聲音檔案的大小，並選擇合適單位。',
      ],
      objectivesEn: [
        'Be able to convert integers correctly among decimal, binary, and hexadecimal.',
        'Be able to explain how text, images, and sound are encoded as binary data.',
        'Be able to calculate the size of uncompressed image and sound files and choose suitable units.',
      ],
      sectionsZh: [
        {
          heading: '進制與整數表示',
          body: '二進制只用 0 和 1 兩個數碼，每一位的位值是 2 的冪次，例如 $1011_2 = 8 + 2 + 1 = 11_{10}$。十六進制用 0 至 9 及 A 至 F 共十六個數碼，每一位恰好對應 4 個二進制位元，因此程式員常用它簡寫長串二進制。表示負整數時常用二補碼：先把正數的位元逐一反轉，再加 1，最高位為 1 即代表負數。',
        },
        {
          heading: '文字、圖像與聲音的編碼',
          body: '文字編碼把每個字符對應一個編號，ASCII 足以表示英文字母與常用符號，Unicode 則可表示中文及其他多國文字。圖像由像素組成，每個像素的顏色以色深決定，例如 24 位元色深可表示約 1677 萬種顏色。聲音是連續的模擬訊號，必須按採樣頻率量度振幅並以位元深度記錄，採樣愈密、位元深度愈高，音質愈接近原聲，檔案亦愈大。',
        },
        {
          heading: '資料處理與檔案大小',
          body: '資料處理包括輸入、處理、輸出與儲存四個階段，處理前通常要做資料驗證，例如範圍檢查與格式檢查，以減少錯誤輸入。估算儲存需求時，先計算總位元數，再除以 8 換算為位元組。壓縮可分為無損與有損兩類：無損壓縮還原後與原檔完全相同，適合文字與程式；有損壓縮捨棄部分細節換取更小檔案，常用於圖像與聲音。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Number bases and integer representation',
          body: 'Binary uses only the digits 0 and 1, and each place value is a power of 2, for example $1011_2 = 8 + 2 + 1 = 11_{10}$. Hexadecimal uses sixteen digits, 0 to 9 and A to F, and each digit matches exactly 4 binary bits, so programmers use it to abbreviate long binary strings. Negative integers are usually stored in two complement form: invert every bit of the positive value and add 1, with a leading 1 indicating a negative number.',
        },
        {
          heading: 'Encoding text, images, and sound',
          body: 'Character encoding assigns a number to each character; ASCII covers English letters and common symbols, while Unicode covers Chinese and many other scripts. An image is made of pixels, and colour depth decides the colour of each pixel, so 24-bit colour can represent about 16.77 million colours. Sound is a continuous analogue signal, so its amplitude is measured at a sampling rate and recorded with a given bit depth; denser sampling and greater bit depth give quality closer to the original but a larger file.',
        },
        {
          heading: 'Data processing and file size',
          body: 'Data processing involves input, processing, output, and storage, and validation such as range checks and format checks is usually applied before processing to reduce input errors. To estimate storage needs, calculate the total number of bits first and then divide by 8 to obtain bytes. Compression may be lossless, restoring the original file exactly and suiting text and programs, or lossy, discarding some detail for a smaller file and commonly used for images and sound.',
        },
      ],
      quickRefZh: [
        { term: '位元組', detail: '$1\\ \\text{byte} = 8\\ \\text{bits}$，$n$ 個位元可表示 $2^n$ 個數值。' },
        { term: '二補碼', detail: '負數 = 正數位元逐一反轉後加 1，最高位為符號位。' },
        { term: '圖像大小', detail: '$\\text{寬} \\times \\text{高} \\times \\text{色深（位元）} \\div 8$ 位元組。' },
        { term: '聲音大小', detail: '$\\text{採樣頻率} \\times \\text{位元深度} \\times \\text{聲道} \\times \\text{秒數} \\div 8$ 位元組。' },
      ],
      quickRefEn: [
        { term: 'Byte', detail: '$1\\ \\text{byte} = 8\\ \\text{bits}$, and $n$ bits represent $2^n$ values.' },
        { term: 'Two complement', detail: 'A negative number is formed by inverting every bit of the positive value and adding 1; the leading bit is the sign bit.' },
        { term: 'Image size', detail: '$\\text{width} \\times \\text{height} \\times \\text{colour depth in bits} \\div 8$ bytes.' },
        { term: 'Sound size', detail: '$\\text{sampling rate} \\times \\text{bit depth} \\times \\text{channels} \\times \\text{seconds} \\div 8$ bytes.' },
      ],
      workedExampleZh: {
        question:
          '把十進制數 173 轉換為 8 位元二進制與十六進制；另外計算一幅 $800 \\times 600$ 像素、24 位元色深的未壓縮圖像的檔案大小（以位元組及 MiB 表示）。',
        steps: [
          '173 可拆成 $128 + 32 + 8 + 4 + 1$，對應位值 128、64、32、16、8、4、2、1 的位元為 1、0、1、0、1、1、0、1，所以二進制為 $10101101_2$。',
          '把二進制每 4 位一組：1010 等於 A，1101 等於 D，所以十六進制為 $\\text{AD}_{16}$，驗算 $10 \\times 16 + 13 = 173$。',
          '圖像共有 $800 \\times 600 = 480000$ 個像素，每像素 24 位元即 3 位元組。',
          '檔案大小為 $480000 \\times 3 = 1440000$ 位元組，除以 $1024 \\times 1024$ 約等於 1.37 MiB。',
        ],
        answer: '173 的 8 位元二進制為 $10101101_2$，十六進制為 $\\text{AD}_{16}$；圖像檔案大小為 1,440,000 位元組，約 1.37 MiB。',
      },
      workedExampleEn: {
        question:
          'Convert the decimal number 173 into 8-bit binary and hexadecimal, and calculate the file size of an uncompressed image of $800 \\times 600$ pixels with 24-bit colour depth, in bytes and in MiB.',
        steps: [
          'The number 173 splits into $128 + 32 + 8 + 4 + 1$, so against place values 128, 64, 32, 16, 8, 4, 2, and 1 the bits are 1, 0, 1, 0, 1, 1, 0, and 1, giving binary $10101101_2$.',
          'Grouping the binary in fours gives 1010, which is A, and 1101, which is D, so the hexadecimal form is $\\text{AD}_{16}$, checked by $10 \\times 16 + 13 = 173$.',
          'The image contains $800 \\times 600 = 480000$ pixels, and each pixel uses 24 bits, which is 3 bytes.',
          'The file size is $480000 \\times 3 = 1440000$ bytes, and dividing by $1024 \\times 1024$ gives about 1.37 MiB.',
        ],
        answer: 'The 8-bit binary form of 173 is $10101101_2$ and the hexadecimal form is $\\text{AD}_{16}$; the image file is 1,440,000 bytes, about 1.37 MiB.',
      },
      checklistZh: [
        '能夠用位值表完成十進制、二進制與十六進制轉換。',
        '能夠解釋 ASCII 與 Unicode 的分別。',
        '能夠計算未壓縮圖像與聲音的檔案大小。',
        '能夠分辨無損壓縮與有損壓縮的適用情況。',
      ],
      checklistEn: [
        'I can convert among decimal, binary, and hexadecimal using place values.',
        'I can explain the difference between ASCII and Unicode.',
        'I can calculate uncompressed image and sound file sizes.',
        'I can distinguish suitable uses of lossless and lossy compression.',
      ],
    },
  },
  geography: {
    plate_hazards: {
      subjectId: 'geography',
      topicId: 'plate_hazards',
      titleZh: '板塊與自然災害',
      titleEn: 'Plate Tectonics and Natural Hazards',
      conceptZh:
        '地球岩石圈由多塊板塊組成，板塊相對移動形成不同邊界，並引發地震、火山爆發與海嘯等災害。災害的破壞程度不只取決於自然力量，也取決於人口分布、建築質素與應變能力等脆弱性因素。',
      conceptEn:
        'The lithosphere is divided into plates whose relative movement forms different types of boundary and triggers hazards such as earthquakes, volcanic eruptions, and tsunamis. The damage from a hazard depends not only on natural forces but also on vulnerability factors such as population distribution, building quality, and response capacity.',
      mustKnowZh: [
        '聚合邊界是板塊互相擠壓，常見俯衝、褶皺山脈、深源地震與火山島弧。',
        '分離邊界是板塊互相遠離，常見裂谷、中洋脊與淺源地震。',
        '轉換邊界是板塊水平錯動，常見斷層與淺源地震，但一般沒有火山活動。',
        '災害風險可理解為自然災害強度與社會脆弱性共同作用的結果。',
      ],
      mustKnowEn: [
        'At a convergent boundary plates push together, producing subduction, fold mountains, deep-focus earthquakes, and volcanic island arcs.',
        'At a divergent boundary plates move apart, producing rift valleys, mid-ocean ridges, and shallow-focus earthquakes.',
        'At a transform boundary plates slide past each other, producing faults and shallow-focus earthquakes but generally no volcanic activity.',
        'Disaster risk results from the combined effect of hazard intensity and social vulnerability.',
      ],
      examTipZh:
        '答題時要把邊界類型、地貌、災害成因與影響連成因果鏈，並引用地圖或數據證據；談管理措施時應分清預測、預防、應變與復原四個階段，避免只寫「加強教育」一類空話。',
      examTipEn:
        'Build a causal chain linking boundary type, landforms, hazard formation, and impacts, supported by map or data evidence; when discussing management, separate prediction, prevention, response, and recovery instead of relying on vague claims about better education.',
      commonTrapZh:
        '常見陷阱是把黎克特制震級與地震烈度混為一談：震級量度釋放的能量，一次地震只有一個震級；烈度量度某地的搖晃與破壞程度，同一地震在不同地點可以有不同烈度。',
      commonTrapEn:
        'A common trap is confusing magnitude with intensity: magnitude measures the energy released and an earthquake has only one magnitude, while intensity measures shaking and damage at a place and can vary between locations for the same earthquake.',
      source: 'override',
      levelZh: '選修／必修課題 · 基礎至進階',
      levelEn: 'Compulsory and elective topic · Foundation to advanced',
      objectivesZh: [
        '能夠分辨三種板塊邊界及其地貌與災害特徵。',
        '能夠解釋地震、火山爆發與海嘯的形成過程。',
        '能夠評估減災措施如何降低脆弱性與災害風險。',
      ],
      objectivesEn: [
        'Be able to distinguish the three plate boundary types and their landforms and hazards.',
        'Be able to explain how earthquakes, volcanic eruptions, and tsunamis form.',
        'Be able to evaluate how mitigation measures reduce vulnerability and disaster risk.',
      ],
      sectionsZh: [
        {
          heading: '板塊邊界與地貌形成',
          body: '板塊在軟流圈上緩慢移動，邊界是地質活動最集中的地方。聚合邊界上，密度較高的海洋板塊俯衝入地幔，熔融後形成岩漿，上升造成火山活動，擠壓亦形成褶皺山脈。分離邊界上，板塊拉開令岩漿湧出填補空隙，形成中洋脊或裂谷。轉換邊界上，板塊沿斷層水平錯動，應力累積後突然釋放便造成地震。',
        },
        {
          heading: '地震、火山與海嘯的成因',
          body: '地震源於岩石受力變形後突然斷裂，釋放的能量以地震波形式向外傳播，震源深度與距震央距離影響地面搖晃程度。火山爆發則源於岩漿沿裂縫上升並噴出地表，熔岩、火山灰與火山泥流各有不同危害。當海底地震令海床垂直位移，大量海水被推動，便形成海嘯，波浪在深海速度高但波高小，接近淺岸時波高急增。',
        },
        {
          heading: '脆弱性與災害管理',
          body: '同等強度的災害在不同地區造成的傷亡可以相差極大，因為人口密度、貧困程度、建築抗震標準、預警系統與醫療資源各有不同。有效的災害管理包括監測與預警、土地用途規劃、抗震建築法規、疏散演習和災後復原。評估措施時要同時考慮成本、執行難度與是否真正保護最脆弱的社群。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Plate boundaries and landform formation',
          body: 'Plates move slowly over the asthenosphere, and their boundaries concentrate geological activity. At a convergent boundary, a denser oceanic plate subducts into the mantle and melts to form magma, which rises to cause volcanic activity, while compression builds fold mountains. At a divergent boundary, plates pull apart and magma rises to fill the gap, forming mid-ocean ridges or rift valleys. At a transform boundary, plates slide along faults, and sudden release of accumulated stress causes earthquakes.',
        },
        {
          heading: 'Causes of earthquakes, volcanoes, and tsunamis',
          body: 'An earthquake occurs when stressed rock suddenly fractures and releases energy as seismic waves, and focal depth and distance from the epicentre affect ground shaking. A volcanic eruption occurs when magma rises through cracks and reaches the surface, with lava, ash, and lahars posing different threats. When a submarine earthquake vertically displaces the seabed, a large volume of seawater is pushed and a tsunami forms; waves travel fast with low height in deep water but grow rapidly near shallow coasts.',
        },
        {
          heading: 'Vulnerability and disaster management',
          body: 'Hazards of equal intensity can cause vastly different casualties in different places because population density, poverty, building standards, warning systems, and medical resources vary. Effective disaster management includes monitoring and warning, land-use planning, earthquake-resistant building codes, evacuation drills, and post-disaster recovery. Evaluation should consider cost, difficulty of implementation, and whether the most vulnerable communities are genuinely protected.',
        },
      ],
      quickRefZh: [
        { term: '聚合邊界', detail: '板塊擠壓或俯衝，形成褶皺山脈、火山島弧與深源地震。' },
        { term: '分離邊界', detail: '板塊遠離，形成中洋脊、裂谷與淺源地震。' },
        { term: '轉換邊界', detail: '板塊水平錯動，形成斷層與淺源地震，一般無火山。' },
        { term: '震級能量', detail: '震級每升 1 級，釋放能量約增至 32 倍，$E \\propto 10^{1.5M}$。' },
      ],
      quickRefEn: [
        { term: 'Convergent boundary', detail: 'Plates collide or subduct, forming fold mountains, volcanic island arcs, and deep-focus earthquakes.' },
        { term: 'Divergent boundary', detail: 'Plates move apart, forming mid-ocean ridges, rift valleys, and shallow-focus earthquakes.' },
        { term: 'Transform boundary', detail: 'Plates slide past each other, forming faults and shallow-focus earthquakes, generally without volcanoes.' },
        { term: 'Magnitude and energy', detail: 'Each step of 1 in magnitude releases about 32 times more energy, with $E \\propto 10^{1.5M}$.' },
      ],
      workedExampleZh: {
        question:
          '甲地發生 7 級地震，乙地發生 5 級地震。比較兩次地震的震波振幅與釋放能量，並解釋為何 5 級地震仍可能造成較多傷亡。',
        steps: [
          '震級是對數尺度，每升 1 級，震波振幅約增至 10 倍，所以 7 級與 5 級相差 2 級，振幅約為 $10^2 = 100$ 倍。',
          '震級每升 1 級，釋放能量約增至 32 倍，相差 2 級即約 $32^2 = 1024$ 倍，約為一千倍。',
          '傷亡不只由能量決定，震源深度、距人口密集區的距離、建築質素與預警時間同樣重要。',
          '若 5 級地震震源淺、位於人口稠密且建築脆弱的地區，其破壞與傷亡可以超過發生在偏遠地區的 7 級地震。',
        ],
        answer: '7 級地震的振幅約為 5 級的 100 倍，能量約為一千倍；但脆弱性較高時，較弱的地震仍可能造成較多傷亡。',
      },
      workedExampleEn: {
        question:
          'Place A experiences a magnitude 7 earthquake and Place B a magnitude 5 earthquake. Compare the wave amplitude and energy released, and explain why the magnitude 5 earthquake could still cause more casualties.',
        steps: [
          'Magnitude is a logarithmic scale, and each step of 1 means about 10 times the wave amplitude, so a difference of 2 steps gives an amplitude ratio of $10^2 = 100$.',
          'Each step of 1 in magnitude releases about 32 times more energy, so a difference of 2 steps gives about $32^2 = 1024$ times, roughly one thousand times more energy.',
          'Casualties depend not only on energy but also on focal depth, distance from densely populated areas, building quality, and warning time.',
          'If the magnitude 5 earthquake is shallow and strikes a densely populated area with fragile buildings, its damage and casualties can exceed those of a magnitude 7 earthquake in a remote area.',
        ],
        answer: 'The magnitude 7 earthquake has about 100 times the amplitude and roughly one thousand times the energy of the magnitude 5 event, yet higher vulnerability can still make the weaker earthquake deadlier.',
      },
      checklistZh: [
        '能夠按邊界類型配對地貌與災害。',
        '能夠解釋俯衝如何引致火山活動與深源地震。',
        '能夠分辨震級與烈度。',
        '能夠以脆弱性概念評估減災措施。',
      ],
      checklistEn: [
        'I can match landforms and hazards to each boundary type.',
        'I can explain how subduction causes volcanic activity and deep-focus earthquakes.',
        'I can distinguish magnitude from intensity.',
        'I can evaluate mitigation measures using the concept of vulnerability.',
      ],
    },
  },
  history: {
    cold_war: {
      subjectId: 'history',
      topicId: 'cold_war',
      titleZh: '冷戰',
      titleEn: 'The Cold War',
      conceptZh:
        '冷戰是第二次世界大戰後美國與蘇聯兩大陣營之間長期的政治、軍事、經濟與意識形態對抗。雙方避免直接開戰，卻透過軍備競賽、代理人戰爭、結盟與宣傳在全球爭奪影響力，直至 1991 年蘇聯解體才結束。',
      conceptEn:
        'The Cold War was the long political, military, economic, and ideological confrontation between the United States and the Soviet Union after the Second World War. The two camps avoided direct war but competed globally through arms races, proxy wars, alliances, and propaganda until the Soviet Union dissolved in 1991.',
      mustKnowZh: [
        '1947 年杜魯門主義與馬歇爾計劃標誌美國採取遏制政策，阻止共產主義擴張。',
        '1949 年北約成立，1955 年華沙公約組織成立，歐洲形成兩大軍事集團對峙。',
        '韓戰（1950–1953）與古巴導彈危機（1962）顯示冷戰如何由歐洲擴展至全球並逼近核戰。',
        '1980 年代末東歐劇變與蘇聯改革失敗，令冷戰以蘇聯解體告終。',
      ],
      mustKnowEn: [
        'The Truman Doctrine and the Marshall Plan of 1947 marked the American policy of containment against the spread of communism.',
        'NATO was founded in 1949 and the Warsaw Pact in 1955, leaving Europe divided between two military blocs.',
        'The Korean War of 1950 to 1953 and the Cuban Missile Crisis of 1962 show how the Cold War spread globally and approached nuclear war.',
        'Upheaval in Eastern Europe and failed reform in the Soviet Union in the late 1980s ended the Cold War with the dissolution of the Soviet Union.',
      ],
      examTipZh:
        '論述題要分清長遠成因、直接觸發事件與後果，並用具體年份與事件支持論點；比較兩大陣營時應使用同一準則，例如政治制度、經濟模式與對外政策，避免只羅列單方面史實。',
      examTipEn:
        'In essay questions, separate long-term causes, immediate triggers, and consequences, and support each point with specific years and events; when comparing the two camps, use the same criteria, such as political system, economic model, and foreign policy, instead of listing facts about one side only.',
      commonTrapZh:
        '常見陷阱是把冷戰寫成美蘇「沒有衝突」：雙方雖無直接宣戰，卻在韓戰、越戰等代理人戰爭中投入大量資源，核武威脅亦令多次危機接近失控。另一陷阱是把 1945 年二戰結束直接等同冷戰開始，而忽略 1945 至 1947 年間同盟破裂的過程。',
      commonTrapEn:
        'A common trap is describing the Cold War as a period without conflict: although the superpowers never declared war on each other, they poured resources into proxy wars such as Korea and Vietnam, and nuclear threats brought several crises close to disaster. Another trap is treating the end of the Second World War in 1945 as the instant start of the Cold War, ignoring the breakdown of the wartime alliance between 1945 and 1947.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: [
        '能夠解釋冷戰的成因，包括意識形態分歧與戰後權力真空。',
        '能夠分析遏制政策、結盟與代理人戰爭如何塑造冷戰格局。',
        '能夠評估冷戰結束的原因與其對國際秩序的影響。',
      ],
      objectivesEn: [
        'Be able to explain the causes of the Cold War, including ideological division and the post-war power vacuum.',
        'Be able to analyse how containment, alliances, and proxy wars shaped the Cold War order.',
        'Be able to evaluate why the Cold War ended and how its end affected the international order.',
      ],
      sectionsZh: [
        {
          heading: '冷戰的起源：同盟破裂',
          body: '第二次世界大戰期間，美蘇因共同敵人而合作，但戰後如何處置德國與東歐的問題令分歧浮現。蘇聯在東歐扶植親蘇政府以建立安全屏障，美國則視之為共產主義擴張。1947 年杜魯門主義宣示美國將支援受共產主義威脅的國家，馬歇爾計劃以經濟援助穩定西歐，遏制政策由此成形，冷戰正式展開。',
        },
        {
          heading: '對抗擴展：結盟、危機與代理人戰爭',
          body: '1949 年北約與 1955 年華沙公約組織令歐洲分裂制度化，柏林圍牆在 1961 年築起，成為鐵幕的象徵。冷戰同時擴展至亞洲：1949 年中華人民共和國成立，1950 年韓戰爆發，美國以聯合國名義出兵遏制北韓。1962 年古巴導彈危機中，蘇聯在古巴部署核導彈，雙方對峙十三天後蘇聯撤走導彈，顯示核威懾既限制戰爭，也帶來誤判風險。',
        },
        {
          heading: '緩和與結束',
          body: '1970 年代美蘇曾推行緩和政策，簽訂限制戰略武器條約，但蘇聯入侵阿富汗令關係再度緊張。1980 年代，蘇聯經濟停滯，戈爾巴喬夫推行改革與開放，卻削弱了共產黨的控制；1989 年東歐各國政權相繼更替，柏林圍牆倒下。1991 年蘇聯解體，冷戰結束，美國成為唯一的超級大國，國際秩序進入新階段。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Origins: the breakdown of the wartime alliance',
          body: 'The United States and the Soviet Union cooperated against a common enemy during the Second World War, but disagreement over the future of Germany and Eastern Europe exposed deep divisions. The Soviet Union installed friendly governments in Eastern Europe as a security buffer, while the United States saw this as communist expansion. In 1947 the Truman Doctrine pledged American support to countries threatened by communism and the Marshall Plan used economic aid to stabilise Western Europe, establishing containment and opening the Cold War.',
        },
        {
          heading: 'Expanding confrontation: alliances, crises, and proxy wars',
          body: 'NATO in 1949 and the Warsaw Pact in 1955 institutionalised the division of Europe, and the Berlin Wall built in 1961 became the symbol of the Iron Curtain. The Cold War also spread to Asia: the People\'s Republic of China was founded in 1949, and when the Korean War broke out in 1950 the United States intervened under the United Nations to contain North Korea. During the Cuban Missile Crisis of 1962, Soviet nuclear missiles in Cuba brought a thirteen-day standoff before Moscow withdrew them, showing that nuclear deterrence both restrained war and created risks of miscalculation.',
        },
        {
          heading: 'Detente and the end of the Cold War',
          body: 'In the 1970s the superpowers pursued detente and signed agreements limiting strategic weapons, but the Soviet invasion of Afghanistan renewed tension. In the 1980s the Soviet economy stagnated, and reforms and openness under Gorbachev weakened Communist Party control; in 1989 governments across Eastern Europe changed and the Berlin Wall fell. The Soviet Union dissolved in 1991, ending the Cold War and leaving the United States as the sole superpower in a new international order.',
        },
      ],
      quickRefZh: [
        { term: '遏制政策', detail: '美國阻止共產主義進一步擴張的策略，以杜魯門主義為代表。' },
        { term: '鐵幕', detail: '象徵歐洲被分為西方資本主義與東方共產主義兩大陣營的分界。' },
        { term: '代理人戰爭', detail: '超級大國不直接交戰，改為支援交戰的第三方勢力，如韓戰與越戰。' },
        { term: '核威懾', detail: '以核報復的威脅阻止對方先發制人，形成恐怖平衡。' },
      ],
      quickRefEn: [
        { term: 'Containment', detail: 'The American strategy of preventing further communist expansion, represented by the Truman Doctrine.' },
        { term: 'Iron Curtain', detail: 'The symbolic division of Europe between the capitalist West and the communist East.' },
        { term: 'Proxy war', detail: 'A war in which superpowers avoid direct combat and instead support opposing third parties, as in Korea and Vietnam.' },
        { term: 'Nuclear deterrence', detail: 'Preventing an enemy first strike through the threat of nuclear retaliation, creating a balance of terror.' },
      ],
      workedExampleZh: {
        question: '試解釋為何 1950 年爆發的韓戰會迅速國際化，而非只是一場朝鮮半島內部的衝突。',
        steps: [
          '二戰後朝鮮半島以三八線分為南北兩方，北方受蘇聯影響，南方受美國支持，分裂本身已是冷戰格局的產物。',
          '1949 年中華人民共和國成立，令美國擔心共產主義在亞洲連鎖擴張，遏制政策的焦點由歐洲伸延至亞洲。',
          '1950 年北韓南侵後，美國推動聯合國安理會通過決議並出兵干預，把戰爭定義為集體安全問題。',
          '中國其後派志願軍參戰，蘇聯亦提供裝備與支援，令半島衝突變成兩大陣營的代理人戰爭。',
        ],
        answer: '韓戰國際化源於半島分裂的冷戰背景、美國遏制政策擴展至亞洲，以及中國與蘇聯的介入；它證明冷戰已由歐洲對峙演變為全球性對抗。',
      },
      workedExampleEn: {
        question: 'Explain why the Korean War that broke out in 1950 rapidly became internationalised instead of remaining a conflict within the Korean Peninsula.',
        steps: [
          'After the Second World War the peninsula was divided at the 38th parallel, with the North under Soviet influence and the South supported by the United States, so the division itself was a product of the Cold War order.',
          'The founding of the People\'s Republic of China in 1949 raised American fears of a chain reaction of communist expansion in Asia, extending containment beyond Europe.',
          'After North Korea invaded the South in 1950, the United States secured a United Nations Security Council resolution and intervened, framing the war as a matter of collective security.',
          'China then sent volunteer forces into the war and the Soviet Union supplied equipment and support, turning a peninsula conflict into a proxy war between the two camps.',
        ],
        answer: 'The internationalisation of the Korean War came from the Cold War background of division, the extension of American containment to Asia, and Chinese and Soviet involvement; it proved that the Cold War had grown from a European standoff into a global confrontation.',
      },
      checklistZh: [
        '能夠按年份梳理 1945 至 1991 年冷戰的主要階段。',
        '能夠解釋遏制政策與兩大軍事集團的形成。',
        '能夠以韓戰或古巴導彈危機說明代理人戰爭與核威懾。',
        '能夠評估蘇聯解體與冷戰結束的原因。',
      ],
      checklistEn: [
        'I can outline the main stages of the Cold War from 1945 to 1991 in chronological order.',
        'I can explain containment and the formation of the two military blocs.',
        'I can use the Korean War or the Cuban Missile Crisis to illustrate proxy war and nuclear deterrence.',
        'I can evaluate the causes of the Soviet dissolution and the end of the Cold War.',
      ],
    },
  },
  'chinese-history': {
    late_qing: {
      subjectId: 'chinese-history',
      topicId: 'late_qing',
      titleZh: '晚清變局',
      titleEn: 'China in Transition in the Late Qing',
      conceptZh:
        '晚清中國在列強入侵與內部危機下，先後經歷自強運動、維新變法與清末新政等改革嘗試。改革由學習西方器物逐步深入制度層面，卻始終未能挽救清朝，最終在辛亥革命中走向共和。',
      conceptEn:
        'Under foreign invasion and internal crisis, late Qing China attempted successive reforms: the Self-Strengthening Movement, the Hundred Days Reform, and the New Policies of the final Qing years. Reform moved from adopting Western technology towards institutional change, yet it could not save the dynasty, which gave way to a republic after the revolution of 1911.',
      mustKnowZh: [
        '自強運動（1860 年代至 1894 年）以「中體西用」為綱，興辦軍工、民用企業與新式學堂。',
        '1894 至 1895 年甲午戰爭清朝敗於日本，簽訂《馬關條約》，自強運動宣告失敗。',
        '1898 年戊戌變法試圖推行制度改革，因保守派反撲而在百日內失敗。',
        '1901 年後清末新政推行廢科舉、編練新軍與預備立憲，卻加速了革命思潮傳播。',
      ],
      mustKnowEn: [
        'The Self-Strengthening Movement, from the 1860s to 1894, followed the principle of Chinese learning as the essence and Western learning for practical use, building arsenals, civilian enterprises, and new-style schools.',
        'Defeat by Japan in the war of 1894 to 1895 and the Treaty of Shimonoseki marked the failure of Self-Strengthening.',
        'The Hundred Days Reform of 1898 attempted institutional reform but collapsed within about one hundred days under conservative backlash.',
        'The New Policies after 1901 abolished the civil service examinations, built a modern army, and prepared for constitutional government, yet they also spread revolutionary ideas.',
      ],
      examTipZh:
        '評論改革成敗時要分清「成效」與「局限」，並以具體史實支持，例如江南製造總局的產量、北洋艦隊的覆沒或廢科舉對士人出路的影響；切忌只用「腐敗無能」一類概括代替分析。',
      examTipEn:
        'When judging reform, separate achievements from limitations and support each point with concrete evidence, such as the output of the Jiangnan Arsenal, the destruction of the Beiyang Fleet, or the effect of abolishing the examinations on the careers of scholars; avoid replacing analysis with general claims about corruption and incompetence.',
      commonTrapZh:
        '常見陷阱是把自強運動寫成完全失敗：它確實引入了近代工業與教育，但局限在於只學器物、不改制度，且受制於官辦體制的效率與派系之爭。另一陷阱是混淆戊戌變法與清末新政的年份與主持者，前者是 1898 年光緒帝支持的維新，後者是 1901 年後慈禧太后主導的改革。',
      commonTrapEn:
        'A common trap is calling Self-Strengthening a complete failure: it did introduce modern industry and education, but it was limited by learning only technology without changing institutions and by the inefficiency and factionalism of official management. Another trap is confusing the reform of 1898, supported by the Guangxu Emperor, with the New Policies after 1901, led under the Empress Dowager Cixi.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: [
        '能夠梳理自強運動、維新變法與清末新政的背景、內容與結果。',
        '能夠比較三次改革在深度與主持力量上的分別。',
        '能夠評估晚清改革未能挽救清朝的原因。',
      ],
      objectivesEn: [
        'Be able to outline the background, content, and outcome of Self-Strengthening, the Hundred Days Reform, and the New Policies.',
        'Be able to compare the three reforms in depth and in the forces that led them.',
        'Be able to evaluate why late Qing reform failed to save the dynasty.',
      ],
      sectionsZh: [
        {
          heading: '自強運動：學習器物',
          body: '第二次鴉片戰爭後，奕訢、曾國藩、李鴻章等官員主張學習西方軍事與工業技術以求自強。他們設立總理衙門處理外交，興辦江南製造總局等軍工企業，其後擴展至輪船、電報、礦務等民用企業，並派遣留學生、設立同文館培養翻譯人才。然而改革以「中體西用」為限，不觸動政治制度，企業又多由官員把持，效率與貪腐問題嚴重。',
        },
        {
          heading: '甲午戰敗與維新變法',
          body: '1894 年甲午戰爭爆發，清朝北洋艦隊全軍覆沒，翌年簽訂《馬關條約》，割讓台灣、賠償巨款，列強隨即掀起瓜分中國的狂潮。民族危機下，康有為、梁啟超等維新派主張仿效日本明治維新，推行制度改革。1898 年光緒帝頒布一系列變法詔令，涉及教育、經濟與官制，但觸動保守派利益，慈禧太后發動政變，變法僅維持約百日便告失敗。',
        },
        {
          heading: '清末新政與革命思潮',
          body: '1900 年義和團運動與八國聯軍入侵後，清廷被迫推行新政，包括廢除科舉、編練新軍、獎勵工商與預備立憲。改革本意是鞏固統治，卻產生反效果：廢科舉令士人轉向新式學堂與留學，接觸革命思想；新軍成為革命黨滲透的對象；立憲進程緩慢令立憲派失望。1911 年武昌起義爆發，各省紛紛獨立，清朝在翌年退位，中國進入共和時代。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Self-Strengthening: learning technology',
          body: 'After the Second Opium War, officials such as Prince Gong, Zeng Guofan, and Li Hongzhang urged China to learn Western military and industrial technology. They set up the Zongli Yamen for foreign affairs, built arsenals such as the Jiangnan Arsenal, later expanded into civilian enterprises in shipping, telegraphs, and mining, and sent students abroad while training translators. Yet reform was limited by the formula of Chinese essence and Western utility, left political institutions untouched, and suffered from official management, inefficiency, and corruption.',
        },
        {
          heading: 'Defeat by Japan and the Hundred Days Reform',
          body: 'When war with Japan broke out in 1894, the Beiyang Fleet was destroyed, and the Treaty of Shimonoseki of the following year ceded Taiwan and imposed a huge indemnity, triggering a scramble among the powers for concessions in China. Amid this national crisis, reformers such as Kang Youwei and Liang Qichao advocated institutional reform modelled on the Meiji Restoration. In 1898 the Guangxu Emperor issued reform edicts covering education, the economy, and officialdom, but they threatened conservative interests, and a coup by the Empress Dowager Cixi ended the reform after about one hundred days.',
        },
        {
          heading: 'The New Policies and revolutionary ideas',
          body: 'After the Boxer uprising and the invasion by the Eight-Nation Alliance in 1900, the Qing court was forced into the New Policies, including abolition of the examinations, creation of a modern army, encouragement of commerce and industry, and preparation for constitutional government. Reform meant to preserve the dynasty backfired: abolishing the examinations pushed scholars into new schools and study abroad, where they met revolutionary ideas; the new army became a target for revolutionary infiltration; and slow constitutional progress alienated constitutionalists. The Wuchang uprising of 1911 led provinces to declare independence, the Qing abdicated the following year, and China entered the republican era.',
        },
      ],
      quickRefZh: [
        { term: '中體西用', detail: '以中國倫理制度為本體，採用西方科技為用，是自強運動的指導思想。' },
        { term: '《馬關條約》', detail: '1895 年清朝戰敗後簽訂，割讓台灣、賠償白銀二億兩。' },
        { term: '戊戌變法', detail: '1898 年光緒帝支持的制度改革，約百日後被保守派政變終止。' },
        { term: '清末新政', detail: '1901 年後推行廢科舉、新軍與預備立憲，未能挽救清朝。' },
      ],
      quickRefEn: [
        { term: 'Chinese essence, Western utility', detail: 'Keeping Chinese ethics and institutions as the essence while adopting Western technology for use; the guiding idea of Self-Strengthening.' },
        { term: 'Treaty of Shimonoseki', detail: 'Signed after defeat in 1895; China ceded Taiwan and paid an indemnity of 200 million taels of silver.' },
        { term: 'Hundred Days Reform', detail: 'Institutional reform backed by the Guangxu Emperor in 1898, ended by a conservative coup after about one hundred days.' },
        { term: 'New Policies', detail: 'Reforms after 1901 including abolition of the examinations, a modern army, and constitutional preparation, which still failed to save the Qing.' },
      ],
      workedExampleZh: {
        question: '「自強運動失敗，主要是因為只學習西方器物而不改革制度。」你是否同意？試以史實論證。',
        steps: [
          '同意的一面：自強運動以「中體西用」為綱，軍事與工業建設沒有配合政治制度改革，官辦企業受派系與貪腐拖累，北洋艦隊亦因經費與指揮問題在甲午戰爭中覆沒。',
          '然而，制度並非唯一因素：清廷財政拮据、列強不斷勒索賠款，令改革資源不足；地方督撫各自為政，中央難以統籌全國建設。',
          '同時，自強運動亦有不可抹殺的成效，包括引入近代工業、電報與新式教育，為日後改革培養了人才與基礎。',
          '因此，只學器物是重要局限，但失敗是制度、財政、領導與外來壓力共同作用的結果，不能歸因於單一因素。',
        ],
        answer: '大體同意但須補充：不改制度是自強運動的核心局限，然而財政困難、派系分裂與列強壓迫同樣關鍵，而且運動在工業與教育上留下了實質成果。',
      },
      workedExampleEn: {
        question: 'The Self-Strengthening Movement failed mainly because it learned Western technology without reforming institutions. Do you agree? Argue with historical evidence.',
        steps: [
          'In support: Self-Strengthening followed the formula of Chinese essence and Western utility, so military and industrial building was not matched by political reform; official enterprises suffered from factionalism and corruption, and funding and command problems contributed to the destruction of the Beiyang Fleet in the war against Japan.',
          'However, institutions were not the only factor: Qing finances were strained and repeated indemnities drained resources for reform, while powerful regional governors acted independently and the central government could not coordinate national development.',
          'At the same time, the movement achieved results that should not be dismissed, including modern industry, telegraphs, and new-style education, which trained talent and laid foundations for later reform.',
          'Learning only technology was therefore a major limitation, but failure resulted from institutions, finance, leadership, and foreign pressure together, not from a single cause.',
        ],
        answer: 'Broadly agree with qualification: failure to reform institutions was the core limitation of Self-Strengthening, but financial weakness, factional division, and foreign pressure were equally important, and the movement left real achievements in industry and education.',
      },
      checklistZh: [
        '能夠按時序說出三次晚清改革的背景與結果。',
        '能夠解釋「中體西用」及其局限。',
        '能夠比較戊戌變法與清末新政的分別。',
        '能夠以多因素分析評估改革成敗。',
      ],
      checklistEn: [
        'I can describe the background and outcome of the three late Qing reforms in order.',
        'I can explain the formula of Chinese essence and Western utility and its limits.',
        'I can compare the Hundred Days Reform with the New Policies.',
        'I can evaluate reform using multiple factors rather than a single cause.',
      ],
    },
  },
  'chinese-literature': {
    tang_poetry: {
      subjectId: 'chinese-literature',
      topicId: 'tang_poetry',
      titleZh: '唐詩鑑賞',
      titleEn: 'Appreciating Tang Poetry',
      conceptZh:
        '唐詩鑑賞要結合意象、情感、形式與時代背景：先把握詩中描繪的景物與意象，再推敲詩人的情感與主題，最後分析格律、對仗與用字如何加強表達效果。',
      conceptEn:
        'Appreciating Tang poetry means combining imagery, emotion, form, and historical context: first grasp the scenes and images in the poem, then infer the feelings of the poet and theme, and finally analyse how metre, parallelism, and diction strengthen the effect.',
      mustKnowZh: [
        '意象是寄託情感的具體物象，例如明月常寄託思鄉，落花常暗示時光流逝。',
        '絕句四句、律詩八句，律詩中間兩聯須對仗，平仄與押韻有嚴格規範。',
        '情景交融是唐詩常用手法，寫景往往同時烘托或反襯詩人心情。',
        '鑑賞時應結合詩人生平與時代背景，但須以文本證據支持，不可臆測。',
      ],
      mustKnowEn: [
        'An image is a concrete object carrying emotion; the bright moon often conveys homesickness and falling blossoms suggest the passing of time.',
        'A quatrain has four lines and a regulated verse eight lines; the middle couplets of regulated verse require parallelism, with strict rules for tonal pattern and rhyme.',
        'Blending scene and feeling is a common Tang technique, where landscape either echoes or contrasts with the mood of the poet.',
        'Appreciation should draw on the life of the poet and historical context, but every claim must be supported by textual evidence rather than speculation.',
      ],
      examTipZh:
        '作答鑑賞題宜按「引述詩句、指出手法、分析效果、扣連主題」的次序書寫，每一點都引用原文作證；只翻譯詩意而不分析手法，或只列手法名稱而不談效果，都難以取得高分。',
      examTipEn:
        'Answer appreciation questions in the order of quoting the line, naming the technique, analysing its effect, and linking it to the theme, with textual evidence for each point; merely paraphrasing the poem or naming techniques without discussing effects rarely scores highly.',
      commonTrapZh:
        '常見陷阱是把意象的常見含意機械套用到任何詩作，例如見月便寫思鄉，卻忽略詩中語境；另一陷阱是把對仗只理解為字數相同，而忽略詞性相對、意義相關的要求。',
      commonTrapEn:
        'A common trap is mechanically applying the usual meaning of an image to every poem, such as writing about homesickness whenever the moon appears while ignoring context; another is treating parallelism as merely equal line length, ignoring matching parts of speech and related meanings.',
      source: 'override',
      levelZh: '選修／必修課題 · 基礎至進階',
      levelEn: 'Compulsory and elective topic · Foundation to advanced',
      objectivesZh: [
        '能夠辨識詩中意象並解釋其情感含意。',
        '能夠分析絕句與律詩的形式特點及表達效果。',
        '能夠運用文本證據，結合背景鑑賞唐詩主題。',
      ],
      objectivesEn: [
        'Be able to identify images in a poem and explain their emotional meanings.',
        'Be able to analyse the formal features of quatrains and regulated verse and their effects.',
        'Be able to appreciate Tang poetry themes using textual evidence and context.',
      ],
      sectionsZh: [
        {
          heading: '意象與情感',
          body: '唐詩很少直白說出情感，而是把情感寄託在具體物象之中，形成意象。明月、孤雁、落花、流水等意象經歷代詩人反覆運用，逐漸累積了相對穩定的情感聯想，但每首詩的具體含意仍須按語境判斷。鑑賞時應先找出核心意象，再看詩人如何描寫它，最後推論意象所承載的情感與主題。',
        },
        {
          heading: '形式：格律與對仗',
          body: '近體詩講究平仄、押韻與對仗。絕句只有四句，篇幅短小，貴在含蓄留白；律詩八句分為首、頷、頸、尾四聯，中間兩聯必須對仗，即上下句字數相同、詞性相對、平仄相反、意義相關。形式並非束縛，整齊的對仗能營造均衡之美，關鍵位置的拗救與用字更能突出詩眼，令情感表達更集中有力。',
        },
        {
          heading: '鑑賞方法：文本與背景並重',
          body: '完整的鑑賞包括三個層次。第一是讀懂字面意思，留意典故與關鍵字詞。第二是分析手法，包括意象、情景關係、對比、誇張與用字效果，並說明手法如何服務主題。第三是結合作者生平與時代背景，例如安史之亂後的社會苦難如何影響杜甫的詩風，但背景只能輔助理解，不能取代文本分析，更不可把後世評價當成詩作原意。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Imagery and emotion',
          body: 'Tang poets rarely state emotion directly; instead they lodge feeling in concrete objects, creating images. Images such as the bright moon, a lone goose, falling blossoms, and flowing water accumulated fairly stable emotional associations through repeated use, yet the meaning in each poem must still be judged from context. In appreciation, identify the central images first, examine how the poet presents them, and then infer the emotion and theme they carry.',
        },
        {
          heading: 'Form: tonal pattern and parallelism',
          body: 'Regulated poetry observes rules of tonal pattern, rhyme, and parallelism. A quatrain has only four lines and values suggestion and restraint; regulated verse has eight lines in four couplets, and the middle two couplets must be parallel, with equal length, matching parts of speech, opposite tones, and related meanings. Form is not merely a constraint: balanced parallelism creates symmetry, and a striking key word can focus the poem and intensify expression.',
        },
        {
          heading: 'Method: text and context together',
          body: 'Complete appreciation works on three levels. First, understand the literal meaning, noting allusions and key words. Second, analyse technique, including imagery, the relation between scene and feeling, contrast, exaggeration, and diction, explaining how technique serves the theme. Third, bring in the life of the poet and historical context, such as how social suffering after the An Lushan rebellion shaped the style of Du Fu, but context only assists understanding and cannot replace textual analysis or turn later critical opinion into the original meaning of the poem.',
        },
      ],
      quickRefZh: [
        { term: '意象', detail: '寄託主觀情感的客觀物象，是詩歌表情達意的基本單位。' },
        { term: '對仗', detail: '上下句字數相同、詞性相對、平仄相反、意義相關。' },
        { term: '詩眼', detail: '全詩最精煉傳神的關鍵字詞，往往是動詞或形容詞。' },
        { term: '情景交融', detail: '景物描寫與情感抒發互相滲透，或烘托或反襯心情。' },
      ],
      quickRefEn: [
        { term: 'Image', detail: 'An objective object carrying subjective emotion; the basic unit of poetic expression.' },
        { term: 'Parallelism', detail: 'Paired lines of equal length with matching parts of speech, opposite tones, and related meanings.' },
        { term: 'Key word', detail: 'The most refined and expressive word in a poem, often a verb or adjective.' },
        { term: 'Scene and feeling', detail: 'Landscape description interwoven with emotion, either echoing or contrasting with the mood.' },
      ],
      workedExampleZh: {
        question: '杜甫《春望》首聯云：「國破山河在，城春草木深。」試分析此聯的鑑賞要點。',
        steps: [
          '「國破」與「山河在」形成對比：國家殘破，人事已非，但山河依舊，突出戰亂的摧毀與詩人的沉痛。',
          '「城春」本應是生機盎然的春天，「草木深」卻寫出城中人煙稀少、草木叢生，以樂景反襯哀情。',
          '兩句對仗工整，「國破」對「城春」、「山河」對「草木」、「在」對「深」，形式整齊而情感沉鬱。',
          '結合安史之亂的背景，此聯奠定全詩憂國傷時的基調，寫景同時抒情，是情景交融的典範。',
        ],
        answer: '此聯以山河依舊反襯國破、以春日草木深反襯城中荒涼，對仗工整，奠定憂國傷時的基調，體現情景交融。',
      },
      workedExampleEn: {
        question: 'The opening couplet of Spring View by Du Fu may be translated as follows: the state is broken, yet hills and rivers remain; in the spring city, grass and trees grow deep. Analyse the points of appreciation in this couplet.',
        steps: [
          'The broken state contrasts with hills and rivers that remain: human order has collapsed while nature endures, highlighting the destruction of war and the grief of the poet.',
          'Spring in the city should suggest renewal, yet deep grass and trees show a deserted city overgrown through absence of people, so a joyful scene contrasts with sorrow.',
          'The couplet is tightly parallel, pairing state with city, hills and rivers with grass and trees, and remaining with deep growth, giving formal balance to heavy emotion.',
          'Against the background of the An Lushan rebellion, the couplet sets a tone of grief for the state and the times, blending scene and feeling in a classic manner.',
        ],
        answer: 'The couplet contrasts enduring landscape with a broken state and spring growth with urban desolation; its strict parallelism sets a tone of grief for country and times and exemplifies the blending of scene and feeling.',
      },
      checklistZh: [
        '能夠找出核心意象並按語境解釋含意。',
        '能夠判斷絕句與律詩並分析對仗。',
        '能夠按引述、手法、效果、主題的次序作答。',
        '能夠結合背景鑑賞而不脫離文本證據。',
      ],
      checklistEn: [
        'I can identify central images and explain them in context.',
        'I can recognise quatrains and regulated verse and analyse parallelism.',
        'I can answer in the order of quotation, technique, effect, and theme.',
        'I can use context in appreciation without leaving textual evidence behind.',
      ],
    },
  },
  'english-literature': {
    devices: {
      subjectId: 'english-literature',
      topicId: 'devices',
      titleZh: '文學手法',
      titleEn: 'Literary Devices',
      conceptZh:
        '文學手法是作者塑造意義與效果的工具，包括比喻、象徵、反諷、意象與聲音效果。分析時不能只指出手法名稱，必須解釋它如何影響讀者對人物、主題與語氣的理解。',
      conceptEn:
        'Literary devices are the tools writers use to shape meaning and effect, including metaphor, symbolism, irony, imagery, and sound effects. Analysis must go beyond naming a device and explain how it shapes the understanding of the reader of character, theme, and tone.',
      mustKnowZh: [
        '明喻以 like 或 as 作比較，暗喻則直接把一事物說成另一事物，兩者都建立意象聯繫。',
        '象徵以具體事物代表抽象概念，其含意須由文本語境與重複出現來確定。',
        '反諷包括言語反諷、情境反諷與戲劇反諷，核心在於表面與實際之間的落差。',
        '頭韻、擬聲與節奏等聲音手法能強化情緒與氣氛，不只是裝飾。',
      ],
      mustKnowEn: [
        'A simile compares using like or as, while a metaphor states that one thing is another; both create links between images.',
        'A symbol uses a concrete object to represent an abstract idea, and its meaning is fixed by context and repetition in the text.',
        'Irony includes verbal, situational, and dramatic irony, and its core is the gap between appearance and reality.',
        'Sound devices such as alliteration, onomatopoeia, and rhythm intensify mood and atmosphere rather than serving as mere decoration.',
      ],
      examTipZh:
        '作答時先準確引述原文，再指出手法，最後分析效果並扣連主題或人物塑造；避免堆砌手法名稱而沒有解釋，亦不要把作者與敘述者混為一談。',
      examTipEn:
        'Quote the text accurately first, then name the device, and finally analyse its effect in relation to theme or characterisation; avoid piling up device names without explanation, and do not confuse the author with the narrator.',
      commonTrapZh:
        '常見陷阱是把所有比較都寫成明喻，卻忽略沒有 like 或 as 的暗喻與擬人；另一陷阱是見到重複出現的物件便斷定為象徵，卻沒有文本證據支持其抽象含意。',
      commonTrapEn:
        'A common trap is calling every comparison a simile while missing metaphor and personification that lack like or as; another is declaring any repeated object a symbol without textual evidence for an abstract meaning.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Compulsory topic · Foundation to advanced',
      objectivesZh: [
        '能夠準確分辨明喻、暗喻、擬人、象徵與反諷。',
        '能夠分析意象與聲音手法如何營造語氣與氣氛。',
        '能夠以文本證據論證手法與主題的關係。',
      ],
      objectivesEn: [
        'Be able to distinguish simile, metaphor, personification, symbolism, and irony accurately.',
        'Be able to analyse how imagery and sound devices create tone and atmosphere.',
        'Be able to argue from textual evidence how devices relate to theme.',
      ],
      sectionsZh: [
        {
          heading: '比喻性語言：明喻、暗喻與擬人',
          body: '比喻性語言透過把一事物與另一事物聯繫，令抽象感受變得具體。明喻用 like 或 as 明確比較，暗喻直接把一事物說成另一事物，語氣通常更強烈。擬人賦予非人事物人的行為或情感，令場景生動，也能投射敘述者的心情。分析時要說明比較的兩端有何相似之處，以及這種聯繫帶出甚麼情感或主題含意。',
        },
        {
          heading: '象徵與反諷',
          body: '象徵以具體事物承載抽象意義，例如反覆出現的門可以象徵機會或隔閡，但含意必須由情節與語境支持，不能憑空猜測。反諷的核心是落差：言語反諷是言不由衷，情境反諷是結果與期望相反，戲劇反諷是讀者知道而人物不知道的真相。辨識反諷能幫助讀者把握作者的批判態度與主題深度。',
        },
        {
          heading: '意象、聲音與語氣',
          body: '意象訴諸感官，包括視覺、聽覺、觸覺、嗅覺與味覺，密集的意象能營造氣氛並暗示人物心理。頭韻以重複首音加強節奏與記憶點，擬聲詞模仿聲音令場景逼真，句子長短與標點亦影響閱讀節奏。把意象與聲音一併分析，往往能準確判斷文本的語氣是歡快、陰鬱還是諷刺。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Figurative language: simile, metaphor, and personification',
          body: 'Figurative language makes abstract feeling concrete by linking one thing to another. A simile compares explicitly with like or as, while a metaphor states that one thing is another and usually sounds more forceful. Personification gives human actions or feelings to non-human things, enlivening a scene and projecting the mood of the narrator. Analysis should explain what the two sides of the comparison share and what emotional or thematic meaning the link creates.',
        },
        {
          heading: 'Symbolism and irony',
          body: 'A symbol carries abstract meaning in a concrete object; a repeatedly appearing door, for example, may symbolise opportunity or separation, but the meaning must be supported by plot and context rather than guesswork. Irony rests on a gap: verbal irony says the opposite of what is meant, situational irony reverses expectation, and dramatic irony lets the reader know what a character does not. Recognising irony reveals the critical attitude of the author and the depth of the theme.',
        },
        {
          heading: 'Imagery, sound, and tone',
          body: 'Imagery appeals to the senses of sight, hearing, touch, smell, and taste, and clustered images build atmosphere and hint at the state of mind of a character. Alliteration repeats initial sounds to strengthen rhythm and memorability, onomatopoeia imitates sound to make a scene vivid, and sentence length and punctuation shape reading pace. Analysing imagery and sound together usually pinpoints whether the tone is joyful, sombre, or satirical.',
        },
      ],
      quickRefZh: [
        { term: '明喻', detail: '以 like 或 as 作比較，例如 her voice was like a bell。' },
        { term: '暗喻', detail: '直接把一事物說成另一事物，例如 time is a thief。' },
        { term: '擬人', detail: '賦予非人事物人的行為或情感，例如 the wind whispered。' },
        { term: '戲劇反諷', detail: '讀者知道真相而人物不知道，形成張力與批判效果。' },
      ],
      quickRefEn: [
        { term: 'Simile', detail: 'A comparison using like or as, for example, her voice was like a bell.' },
        { term: 'Metaphor', detail: 'Stating that one thing is another, for example, time is a thief.' },
        { term: 'Personification', detail: 'Giving human actions or feelings to non-human things, for example, the wind whispered.' },
        { term: 'Dramatic irony', detail: 'The reader knows the truth while a character does not, creating tension and critical effect.' },
      ],
      workedExampleZh: {
        question:
          '分析以下原創句子所用的文學手法及其效果：「The city woke before dawn, its streets stretching like tired arms, while the first train sighed into the station.」',
        steps: [
          '「The city woke」是擬人，把城市寫成會醒來的人，令城市顯得有生命，也暗示新一天的活動即將開始。',
          '「stretching like tired arms」是明喻，以 like 把街道比作疲倦的手臂，帶出清晨未完全清醒的慵懶感。',
          '「the first train sighed」同屬擬人，火車的嘆息聲既是擬聲效果，也加強了清晨的疲憊氣氛。',
          '三種手法共同營造半睡半醒的城市清晨，語氣溫和而帶倦意，為其後的人物活動鋪墊情緒背景。',
        ],
        answer: '句子結合擬人與明喻，把城市與火車寫得有生命，營造清晨慵懶疲憊的氣氛，並以意象鋪墊情緒基調。',
      },
      workedExampleEn: {
        question:
          'Analyse the literary devices and their effects in this original sentence: The city woke before dawn, its streets stretching like tired arms, while the first train sighed into the station.',
        steps: [
          'The city woke is personification, presenting the city as a person who wakes up, which gives it life and signals the start of daily activity.',
          'Stretching like tired arms is a simile, using like to compare streets with tired arms and suggesting the drowsiness of early morning.',
          'The first train sighed is also personification, and the sighing sound adds an auditory image that deepens the weary atmosphere.',
          'Together the devices create a half-awake city at dawn with a gentle, tired tone, setting an emotional background for the human activity that follows.',
        ],
        answer: 'The sentence combines personification and simile to give life to the city and the train, creating a drowsy early-morning atmosphere and setting the emotional tone through imagery.',
      },
      checklistZh: [
        '能夠分辨明喻、暗喻與擬人。',
        '能夠以語境證據解釋象徵含意。',
        '能夠分辨三種反諷並說明其效果。',
        '能夠把手法分析扣連主題與語氣。',
      ],
      checklistEn: [
        'I can distinguish simile, metaphor, and personification.',
        'I can explain symbolic meaning from contextual evidence.',
        'I can distinguish the three types of irony and explain their effects.',
        'I can link device analysis to theme and tone.',
      ],
    },
  },
}
