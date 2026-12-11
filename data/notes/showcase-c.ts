import type { StudyNote } from './types'

/**
 * 自學筆記示範內容（原創撰寫，唔抄任何補習社／教科書／真題）。
 * 內容按 2027 DSE 課程範圍編寫，供知識凝結模板示範用。
 */
export const SHOWCASE_C: Record<string, Record<string, StudyNote>> = {
  'ethics-religious': {
    ethical_theories: {
      subjectId: 'ethics-religious',
      topicId: 'ethical_theories',
      titleZh: '規範倫理學',
      titleEn: 'Normative Ethical Theories',
      conceptZh:
        '規範倫理學探討「應該怎樣做」，為判斷行為對錯提供原則。功利主義著重後果與整體福祉，義務論著重責任、權利與不可逾越的底線，德性倫理則著重品格與做一個怎樣的人。',
      conceptEn:
        'Normative ethics asks what we ought to do and supplies principles for judging right and wrong. Utilitarianism focuses on consequences and overall well-being, deontology on duty, rights and limits that must not be crossed, and virtue ethics on character and the kind of person one becomes.',
      mustKnowZh: [
        '功利主義：選擇帶來最大整體淨福祉的行動，每個人的福祉同等重要',
        '義務論：某些行為本身違反責任或侵犯權利，即使後果較好亦不可做',
        '德性倫理：以誠實、勇氣、仁慈等品格判斷行為，並考慮習慣與榜樣',
        '應用理論時要交代事實、受影響者、原則、反駁與結論，唔可以只貼標籤',
      ],
      mustKnowEn: [
        'Utilitarianism: choose the act with the greatest overall net well-being, counting everyone equally',
        'Deontology: some acts breach duty or violate rights and remain wrong even if outcomes look better',
        'Virtue ethics: judge acts through character traits such as honesty, courage and kindness, plus habits and exemplars',
        'Apply a theory through facts, affected parties, principle, counterargument and conclusion rather than a label alone',
      ],
      examTipZh:
        '論述題先準確界定爭議，再分別用最少兩個理論分析同一情境，最後比較它們為何得出不同結論並提出有理由的立場。引用思想家時要連繫其原則與題目事實，唔好背誦生平代替論證。',
      examTipEn:
        'In essay questions, define the issue precisely, apply at least two theories to the same facts, explain why they diverge, and defend a reasoned position. Link any thinker to a principle and to the case instead of reciting biography in place of argument.',
      commonTrapZh:
        '把功利主義誤解為「多數人喜歡就正確」，忽略少數人的損失與權利；或把義務論寫成盲目守規則，唔交代理性、普遍性與尊重人作為目的本身等理由。',
      commonTrapEn:
        'Treating utilitarianism as “whatever the majority likes”, while ignoring minority losses and rights; or reducing deontology to blind rule-following without reasons such as rationality, universality and treating persons as ends in themselves.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Core topic · Foundation to advanced',
      objectivesZh: [
        '能夠準確區分功利主義、義務論與德性倫理的核心判斷標準',
        '能夠把三種理論應用於同一道德情境並比較其結論',
        '能夠提出反駁、回應反駁，並為自己的立場提供一致的理由',
      ],
      objectivesEn: [
        'Be able to distinguish the core standards of utilitarianism, deontology and virtue ethics',
        'Be able to apply the three theories to one moral situation and compare their conclusions',
        'Be able to raise objections, answer them, and defend a consistent position',
      ],
      sectionsZh: [
        {
          heading: '功利主義：後果與整體福祉',
          body: '功利主義以行為後果判斷對錯，並要求把所有受影響者的快樂、痛苦、利益與損失一併計算。邊沁強調福祉可以比較，穆勒則進一步重視自由、質素較高的快樂與長遠社會利益。它的強項是重視真實影響和公平計算，弱點是可能容許犧牲少數人，亦難以準確量度所有價值。',
        },
        {
          heading: '義務論：責任、權利與底線',
          body: '義務論認為行為的道德價值不只取決於結果，還取決於行動者是否履行責任並尊重他人的權利與尊嚴。康德主張道德原則應能普遍化，而且人不應只被當作達成目的的工具。這套理論能保護少數與弱勢者，但當責任互相衝突時，仍需解釋應優先履行哪一項責任。',
        },
        {
          heading: '德性倫理：品格與實踐智慧',
          body: '德性倫理追問一個有德性的人在具體情境中會怎樣判斷和行動，重視誠實、勇氣、節制、仁慈與公正等品格。品格透過習慣、教育和榜樣逐步形成，而實踐智慧幫助人在不同價值之間作出合宜取捨。它的強項是連結日常修養與道德判斷，弱點是不同文化對理想品格可能有不同理解。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Utilitarianism: consequences and overall well-being',
          body: 'Utilitarianism judges actions by their consequences and counts the pleasure, pain, benefits and losses of everyone affected. Bentham stressed that well-being can be compared, while Mill also gave weight to liberty, higher-quality pleasures and long-term social interests. Its strength is attention to real effects and impartial counting, but it may permit sacrificing a minority and cannot measure every value precisely.',
        },
        {
          heading: 'Deontology: duty, rights and moral limits',
          body: 'Deontology holds that moral worth depends not only on results but also on whether the agent fulfils duty and respects the rights and dignity of others. Kant argued that moral principles should be universalizable and that persons must not be treated merely as tools for another end. This approach protects minorities and vulnerable people, although conflicting duties still require a reasoned order of priority.',
        },
        {
          heading: 'Virtue ethics: character and practical wisdom',
          body: 'Virtue ethics asks how a person of good character would judge and act in a concrete situation, giving weight to honesty, courage, temperance, kindness and justice. Character is formed gradually through habits, education and exemplars, while practical wisdom helps a person balance competing values appropriately. Its strength is the link between everyday formation and moral judgement, although cultures may understand ideal character differently.',
        },
      ],
      quickRefZh: [
        { term: '淨福祉', detail: '總收益減總損失；功利主義比較方案時可用 $\\text{淨福祉}=\\text{總收益}-\\text{總損失}$ 作簡化模型' },
        { term: '普遍化', detail: '檢查一條行動原則能否成為所有人在相同情況下都遵守的普遍規則' },
        { term: '人作為目的', detail: '尊重人的理性與尊嚴，唔可以只把人當作工具利用' },
        { term: '實踐智慧', detail: '在具體情境中辨識相關價值、風險與合宜行動的判斷能力' },
      ],
      quickRefEn: [
        { term: 'Net well-being', detail: 'Total benefit minus total loss; a simplified utilitarian comparison is $\\text{net well-being}=\\text{total benefit}-\\text{total loss}$' },
        { term: 'Universalizability', detail: 'Testing whether a principle of action could be followed by everyone in relevantly similar situations' },
        { term: 'Persons as ends', detail: 'Respecting human rationality and dignity rather than using people merely as tools' },
        { term: 'Practical wisdom', detail: 'The capacity to identify relevant values, risks and fitting action in a concrete situation' },
      ],
      workedExampleZh: {
        question:
          '學校有兩個原創情境方案。方案甲令 80 人各得 6 單位福祉、20 人各失 2 單位；方案乙令 50 人各得 10 單位、10 人各失 5 單位。按簡化功利計算應選哪個？為何仍要檢查權利？',
        steps: [
          '方案甲淨福祉：$80\\times6-20\\times2=480-40=440$ 單位。',
          '方案乙淨福祉：$50\\times10-10\\times5=500-50=450$ 單位。',
          '只按總量比較，方案乙比方案甲高 10 單位，所以功利主義傾向選乙。',
          '仍要檢查受損者是否被欺騙、強迫或失去基本權利，因為義務論認為高總量不能自動合理化侵犯底線。',
        ],
        answer: '簡化功利計算選方案乙（450 > 440）；完整判斷還須檢查權利、程序公平與損失分配。',
      },
      workedExampleEn: {
        question:
          'A school compares two original options. Option A gives 80 people 6 units of well-being each and makes 20 people lose 2 units each. Option B gives 50 people 10 units each and makes 10 people lose 5 units each. Which wins on a simplified utilitarian calculation, and why must rights still be checked?',
        steps: [
          'Option A net well-being: $80\\times6-20\\times2=480-40=440$ units.',
          'Option B net well-being: $50\\times10-10\\times5=500-50=450$ units.',
          'On totals alone, Option B is 10 units higher, so utilitarianism tends to favour B.',
          'Check whether those who lose are deceived, coerced or denied basic rights, because deontology denies that a higher total automatically justifies crossing moral limits.',
        ],
        answer: 'The simplified calculation selects Option B (450 > 440); a complete judgement must also examine rights, fair procedure and the distribution of losses.',
      },
      checklistZh: [
        '我能夠用一句話講清三種理論各自看重甚麼',
        '我能夠把理論原則連繫到情境中的具體事實',
        '我能夠指出每種理論的一個強項和一個限制',
        '我能夠回應反駁並提出一致的最終立場',
      ],
      checklistEn: [
        'I can state in one sentence what each theory values most',
        'I can connect each principle to concrete facts in a case',
        'I can identify one strength and one limitation of each theory',
        'I can answer an objection and defend a consistent final position',
      ],
    },
  },
  ths: {
    service: {
      subjectId: 'ths',
      topicId: 'service',
      titleZh: '優質顧客服務',
      titleEn: 'Quality Customer Service',
      conceptZh:
        '優質顧客服務是機構在接觸前、接觸期間與接觸後，持續理解顧客需要並可靠地兌現承諾。服務質素取決於顧客期望與實際感知之間的差距，亦受員工能力、流程設計、溝通和服務補救影響。',
      conceptEn:
        'Quality customer service means understanding customer needs and reliably keeping promises before, during and after each encounter. Service quality depends on the gap between customer expectations and actual perceptions, and is shaped by staff competence, process design, communication and service recovery.',
      mustKnowZh: [
        '服務特點：無形、生產與消費同時發生、質素易變、難以儲存',
        '質素面向：有形證據、可靠性、回應性、保證性與同理心',
        '顧客期望受宣傳、口碑、過往經驗、個人需要與價格影響',
        '服務補救要先聆聽與致歉，再查明原因、提出方案、跟進並改善流程',
      ],
      mustKnowEn: [
        'Service traits: intangibility, simultaneous production and consumption, variability and perishability',
        'Quality dimensions: tangibles, reliability, responsiveness, assurance and empathy',
        'Expectations are shaped by promotion, word of mouth, past experience, personal needs and price',
        'Service recovery: listen and apologise, diagnose the cause, offer a remedy, follow up and improve the process',
      ],
      examTipZh:
        '個案題要指出證據屬於哪個質素面向，並解釋它如何改變顧客的期望或感知。建議措施時同時寫負責人、行動與預期效果，例如培訓前線員工授權即時更換房間，以縮短投訴處理時間。',
      examTipEn:
        'In case questions, identify the quality dimension shown by the evidence and explain how it changes expectations or perceptions. When recommending action, name the owner, the action and the expected effect, such as empowering front-line staff to change a room immediately to shorten complaint handling time.',
      commonTrapZh:
        '把優質服務等同「員工有禮貌」或「送贈品」，忽略準確兌現承諾、等候時間、資訊一致與售後跟進；亦唔好在未查明原因前責怪顧客或承諾做不到的補償。',
      commonTrapEn:
        'Equating quality service with polite staff or free gifts while ignoring accurate promises, waiting time, consistent information and after-service follow-up; also avoid blaming the customer or promising an impossible remedy before diagnosing the cause.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Core topic · Foundation to advanced',
      objectivesZh: [
        '能夠解釋服務的四項特點如何影響質素管理',
        '能夠運用五個質素面向分析旅遊及款待業個案',
        '能夠設計包含聆聽、補救、跟進與流程改善的服務補救方案',
      ],
      objectivesEn: [
        'Be able to explain how the four service traits affect quality management',
        'Be able to analyse tourism and hospitality cases with the five quality dimensions',
        'Be able to design service recovery covering listening, remedy, follow-up and process improvement',
      ],
      sectionsZh: [
        {
          heading: '期望與感知之間的差距',
          body: '顧客會把實際體驗與事前期望比較，感知高於期望通常帶來滿意，低於期望則容易形成失望與投訴。機構宣傳若誇大承諾，會抬高期望並擴大差距；準確資訊與合理承諾反而有助建立信任。管理者因此要同時管理服務表現和顧客期望，唔可以只追求表面宣傳。',
        },
        {
          heading: '五個質素面向',
          body: '有形證據包括環境、設備、員工儀容與文件，幫助顧客判斷無形服務的質素。可靠性指準確兌現承諾，回應性指願意並迅速協助，保證性來自員工知識、禮貌與安全感，同理心則是理解個別需要並給予個人化關注。五個面向互相影響，例如員工態度親切但訂房資料錯誤，仍會損害可靠性。',
        },
        {
          heading: '失誤處理與服務補救',
          body: '服務失誤發生後，顧客首先需要被聆聽、被尊重，並知道機構正在處理問題。有效補救包括真誠致歉、查明原因、提供合比例的解決方案、確認顧客接受程度及事後跟進。機構還應記錄失誤模式，修訂流程或培訓員工，令同類問題減少再次發生。',
        },
      ],
      sectionsEn: [
        {
          heading: 'The gap between expectation and perception',
          body: 'Customers compare the actual experience with prior expectations; perception above expectation usually creates satisfaction, while perception below it can produce disappointment and complaints. Exaggerated promotion raises expectations and widens the gap, whereas accurate information and realistic promises help build trust. Managers must therefore manage both service performance and customer expectations rather than relying on surface promotion.',
        },
        {
          heading: 'Five dimensions of quality',
          body: 'Tangibles include the environment, equipment, staff appearance and documents, helping customers judge an intangible service. Reliability means keeping promises accurately, responsiveness means willingness and speed in helping, assurance comes from staff knowledge, courtesy and a sense of security, and empathy means understanding individual needs with personal attention. The dimensions interact: friendly staff cannot fully offset an incorrect room booking that damages reliability.',
        },
        {
          heading: 'Failure handling and service recovery',
          body: 'After a service failure, customers first need to be heard and respected and to know that the organisation is acting. Effective recovery includes a sincere apology, diagnosis of the cause, a proportionate remedy, confirmation that the customer accepts it and later follow-up. The organisation should also record failure patterns and revise processes or training so similar problems recur less often.',
        },
      ],
      quickRefZh: [
        { term: '服務質素差距', detail: '$\\text{差距}=\\text{感知表現}-\\text{期望}$；負數表示感知低於期望' },
        { term: '可靠性', detail: '第一次就準確完成承諾的服務，例如房型、時間與收費正確' },
        { term: '回應性', detail: '迅速回覆與協助，並清楚告知等候時間和下一步' },
        { term: '服務補救', detail: '聆聽、致歉、查因、補救、跟進、改善流程的完整循環' },
      ],
      quickRefEn: [
        { term: 'Service quality gap', detail: '$\\text{gap}=\\text{perceived performance}-\\text{expectation}$; a negative value means perception falls short' },
        { term: 'Reliability', detail: 'Delivering the promised service accurately the first time, such as the correct room type, time and charge' },
        { term: 'Responsiveness', detail: 'Replying and helping promptly while clearly stating waiting time and the next step' },
        { term: 'Service recovery', detail: 'A complete cycle of listening, apology, diagnosis, remedy, follow-up and process improvement' },
      ],
      workedExampleZh: {
        question:
          '一間原創民宿的顧客期望平均為 4.5 分，五個面向感知分數依次為有形證據 4.2、可靠性 3.6、回應性 3.4、保證性 4.0、同理心 3.8。求平均感知、質素差距與最優先改善面向。',
        steps: [
          '五個面向總分：$4.2+3.6+3.4+4.0+3.8=19.0$ 分。',
          '平均感知：$19.0\\div5=3.8$ 分。',
          '質素差距：$3.8-4.5=-0.7$ 分，表示整體感知低於期望。',
          '回應性只有 3.4 分，是五項最低，應優先檢討回覆速度、授權與等候資訊。',
        ],
        answer: '平均感知 3.8 分，差距 −0.7 分；最優先改善回應性。',
      },
      workedExampleEn: {
        question:
          'Guests at an original guesthouse report mean expectation of 4.5. Perceived scores are tangibles 4.2, reliability 3.6, responsiveness 3.4, assurance 4.0 and empathy 3.8. Find mean perception, the quality gap and the first dimension to improve.',
        steps: [
          'Total perceived score: $4.2+3.6+3.4+4.0+3.8=19.0$.',
          'Mean perception: $19.0\\div5=3.8$.',
          'Quality gap: $3.8-4.5=-0.7$, so overall perception falls below expectation.',
          'Responsiveness is lowest at 3.4, so review reply speed, staff empowerment and waiting-time information first.',
        ],
        answer: 'Mean perception is 3.8 and the gap is −0.7; improve responsiveness first.',
      },
      checklistZh: [
        '我能夠解釋四項服務特點及其管理含意',
        '我能夠分辨五個質素面向並舉出行業例子',
        '我能夠計算期望與感知之間的差距',
        '我能夠提出完整而合比例的服務補救步驟',
      ],
      checklistEn: [
        'I can explain the four service traits and their management implications',
        'I can distinguish the five quality dimensions with industry examples',
        'I can calculate the gap between expectation and perception',
        'I can propose complete and proportionate service recovery steps',
      ],
    },
  },
  'health-management': {
    health_concept: {
      subjectId: 'health-management',
      topicId: 'health_concept',
      titleZh: '健康概念',
      titleEn: 'Concepts of Health',
      conceptZh:
        '健康不只是沒有疾病，而是身體、心理、社交與靈性等方面處於良好狀態，並有能力應付日常生活與環境變化。個人行為固然重要，但遺傳、社會經濟條件、居住環境、醫療服務與公共政策同樣影響健康。',
      conceptEn:
        'Health is not merely the absence of disease; it is a state of physical, mental, social and spiritual well-being with the capacity to cope with daily life and environmental change. Personal behaviour matters, but heredity, socioeconomic conditions, living environments, health services and public policy also shape health.',
      mustKnowZh: [
        '整全健康涵蓋身體、心理、社交、靈性與環境適應能力',
        '健康決定因素包括遺傳、行為、社會經濟、環境與醫療服務',
        '健康促進強調賦權、支援性環境與跨部門合作，不只責怪個人',
        '單一指標不能全面判斷健康，須結合功能、症狀、生活質素與風險因素',
      ],
      mustKnowEn: [
        'Holistic health covers physical, mental, social and spiritual well-being plus adaptation to the environment',
        'Determinants include heredity, behaviour, socioeconomic conditions, environment and health services',
        'Health promotion stresses empowerment, supportive environments and cross-sector action rather than blaming individuals alone',
        'No single indicator captures health fully; combine function, symptoms, quality of life and risk factors',
      ],
      examTipZh:
        '分析個案時分開個人、家庭、社區與政策層面，並指出因素之間如何互相影響。提出介入措施時要對應原因，例如改善街道照明與安全步行路線，較單叫長者「多做運動」更能處理環境障礙。',
      examTipEn:
        'Analyse cases at individual, family, community and policy levels and show how factors interact. Match interventions to causes: safer lighting and walking routes address environmental barriers better than simply telling older adults to exercise more.',
      commonTrapZh:
        '把健康寫成「無病、體重正常」便足夠，忽略心理健康、社交連結、功能能力與生活質素；或把所有問題歸咎於個人自律，忽略收入、工時、住屋與服務可及性。',
      commonTrapEn:
        'Reducing health to “no disease and normal weight” while ignoring mental health, social connection, functional ability and quality of life; or blaming every problem on personal discipline while ignoring income, working hours, housing and access to services.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Core topic · Foundation to advanced',
      objectivesZh: [
        '能夠以整全角度界定健康並分辨不同健康面向',
        '能夠分析個人、社會、環境與政策因素如何共同影響健康',
        '能夠運用簡單健康指標並指出其限制與正確解讀方法',
      ],
      objectivesEn: [
        'Be able to define health holistically and distinguish its dimensions',
        'Be able to analyse how personal, social, environmental and policy factors jointly affect health',
        'Be able to use simple health indicators and state their limits and correct interpretation',
      ],
      sectionsZh: [
        {
          heading: '由無病到整全健康',
          body: '傳統生物醫學觀點主要關注疾病、病因與治療，現代整全觀點則同時重視身心狀態、社交關係、人生意義與適應能力。一個人即使患有長期病，只要病情受控、能參與生活並獲得支援，仍可在多方面享有良好健康。相反，沒有確診疾病的人也可能因孤獨、壓力或功能受限而健康欠佳。',
        },
        {
          heading: '健康決定因素與不平等',
          body: '健康受遺傳與年齡影響，也受飲食、運動、睡眠、吸煙和飲酒等行為影響。收入、教育、職業、住屋、空氣質素、交通與醫療服務可及性會改變個人作出健康選擇的機會。這些條件分布不均，便形成不同群體之間的健康不平等，所以改善健康需要個人行動與社會政策配合。',
        },
        {
          heading: '量度健康與健康促進',
          body: '身體質量指數、血壓、腰圍、患病率和死亡率等指標可協助監察風險，但每項指標只反映健康的一部分。解讀時要考慮年齡、肌肉量、量度方法、功能狀態與個人病史，避免用單一數字標籤一個人。健康促進透過教育、社區參與、支援性環境和健康公共政策，幫助人增加控制健康的資源與能力。',
        },
      ],
      sectionsEn: [
        {
          heading: 'From absence of disease to holistic health',
          body: 'The traditional biomedical view focuses mainly on disease, causes and treatment, while the modern holistic view also values physical and mental state, social relationships, meaning in life and adaptive capacity. A person with a long-term condition can still enjoy good health in many respects when the condition is controlled, participation is possible and support is available. Conversely, someone without a diagnosis may have poor health because of loneliness, stress or limited function.',
        },
        {
          heading: 'Determinants and health inequality',
          body: 'Health is influenced by heredity and age and by behaviours such as diet, exercise, sleep, smoking and alcohol use. Income, education, occupation, housing, air quality, transport and access to health services change the opportunities people have to make healthy choices. Unequal distribution of these conditions creates health inequality between groups, so improving health requires both personal action and social policy.',
        },
        {
          heading: 'Measuring health and promoting health',
          body: 'Indicators such as body mass index, blood pressure, waist circumference, prevalence and mortality help monitor risk, but each reflects only part of health. Interpretation should consider age, muscle mass, measurement method, functional status and medical history instead of labelling a person by one number. Health promotion uses education, community participation, supportive environments and healthy public policy to increase people’s resources and capacity to control their health.',
        },
      ],
      quickRefZh: [
        { term: '身體質量指數', detail: '$\\text{BMI}=\\dfrac{\\text{體重 (kg)}}{[\\text{身高 (m)}]^2}$，只作初步篩查，唔能分辨脂肪與肌肉' },
        { term: '患病率', detail: '$\\text{患病率}=\\dfrac{\\text{某時點現有病例數}}{\\text{同期人口}}\\times100\\%$' },
        { term: '健康決定因素', detail: '影響健康的遺傳、行為、社會、環境與服務因素' },
        { term: '健康促進', detail: '增加個人與社區控制及改善健康能力的過程' },
      ],
      quickRefEn: [
        { term: 'Body mass index', detail: '$\\text{BMI}=\\dfrac{\\text{mass (kg)}}{[\\text{height (m)}]^2}$; a screening tool that cannot separate fat from muscle' },
        { term: 'Prevalence', detail: '$\\text{prevalence}=\\dfrac{\\text{existing cases at a time point}}{\\text{population at that time}}\\times100\\%$' },
        { term: 'Health determinants', detail: 'Hereditary, behavioural, social, environmental and service factors that influence health' },
        { term: 'Health promotion', detail: 'The process of increasing the capacity of individuals and communities to control and improve health' },
      ],
      workedExampleZh: {
        question:
          '一名原創情境成年人體重 68 kg、身高 1.70 m。計算其身體質量指數，並說明為何不能只憑結果判斷整體健康。',
        steps: [
          '先計算身高平方：$1.70^2=2.89$。',
          '代入公式：$\\text{BMI}=68\\div2.89\\approx23.5$。',
          '此數值只反映體重與身高的比例，不能分辨肌肉與脂肪分布，也不能顯示血壓、體能或心理狀態。',
          '完整評估還要考慮腰圍、病史、功能、睡眠、社交支援與生活質素。',
        ],
        answer: 'BMI 約為 23.5；它只是初步指標，不能單獨代表整體健康。',
      },
      workedExampleEn: {
        question:
          'An adult in an original scenario has mass 68 kg and height 1.70 m. Calculate the body mass index and explain why the result alone cannot judge overall health.',
        steps: [
          'Square the height: $1.70^2=2.89$.',
          'Substitute into the formula: $\\text{BMI}=68\\div2.89\\approx23.5$.',
          'The value only relates mass to height; it cannot distinguish muscle from fat distribution or show blood pressure, fitness or mental state.',
          'A fuller assessment also considers waist circumference, medical history, function, sleep, social support and quality of life.',
        ],
        answer: 'BMI is about 23.5; it is only a preliminary indicator and cannot represent overall health on its own.',
      },
      checklistZh: [
        '我能夠以整全角度界定健康',
        '我能夠舉例說明不同層面的健康決定因素',
        '我能夠計算 BMI 與患病率並正確使用單位',
        '我能夠指出單一健康指標的限制',
      ],
      checklistEn: [
        'I can define health from a holistic perspective',
        'I can give examples of determinants at different levels',
        'I can calculate BMI and prevalence with correct units',
        'I can state the limits of a single health indicator',
      ],
    },
  },
  'design-tech': {
    design_process: {
      subjectId: 'design-tech',
      topicId: 'design_process',
      titleZh: '設計過程',
      titleEn: 'The Design Process',
      conceptZh:
        '設計過程是由理解使用者與情境開始，經界定問題、研究、構思、原型、測試與改良，逐步形成合適方案的迭代循環。每一步都要以證據和準則作決定，並平衡功能、美感、成本、安全、可持續性與生產可行性。',
      conceptEn:
        'The design process is an iterative cycle that begins with users and context, then moves through problem definition, research, ideation, prototyping, testing and refinement. Each step should use evidence and criteria while balancing function, aesthetics, cost, safety, sustainability and manufacturability.',
      mustKnowZh: [
        '設計簡報要寫清使用者、需要、情境、限制與成功準則',
        '研究包括使用者觀察、訪談、現有產品分析與材料／技術資料',
        '原型由草圖、模型到功能樣辦，目的是以低成本及早發現問題',
        '評估要對照原定準則與測試證據，唔可以只寫個人喜好',
      ],
      mustKnowEn: [
        'A design brief states users, needs, context, constraints and success criteria',
        'Research includes user observation, interviews, existing-product analysis and material or technical data',
        'Prototypes range from sketches and models to functional samples and reveal problems early at low cost',
        'Evaluation compares test evidence with the original criteria rather than personal preference alone',
      ],
      examTipZh:
        '作答設計題時先把抽象要求轉成可量度規格，例如「輕便」改為「連內容不超過 800 g」。構思圖要標註尺寸、材料、連接方式與使用者操作步驟，並解釋每個決定如何回應簡報。',
      examTipEn:
        'Turn abstract requirements into measurable specifications, such as changing “lightweight” to “no more than 800 g including contents”. Annotate sketches with dimensions, materials, joining methods and user actions, and explain how each decision answers the brief.',
      commonTrapZh:
        '未研究使用者便直接畫最終產品，或把裝飾當成創新而忽略人機工學、安全與維修；測試後只寫「效果良好」，沒有數據、失敗原因和具體改良。',
      commonTrapEn:
        'Drawing a final product before researching users, or treating decoration as innovation while ignoring ergonomics, safety and maintenance; also writing “it worked well” after testing without data, failure causes or specific improvements.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Core topic · Foundation to advanced',
      objectivesZh: [
        '能夠把使用者需要轉化為清晰的設計簡報與可量度規格',
        '能夠運用研究與構思方法產生多個有理據的方案',
        '能夠製作原型、進行測試，並按證據評估與改良設計',
      ],
      objectivesEn: [
        'Be able to turn user needs into a clear design brief and measurable specifications',
        'Be able to use research and ideation methods to generate several justified concepts',
        'Be able to prototype, test, evaluate against evidence and refine a design',
      ],
      sectionsZh: [
        {
          heading: '理解問題與訂立規格',
          body: '設計師先觀察使用者在真實情境中的行為，找出困難、習慣與未被滿足的需要。研究結果要整理成設計簡報，列明目標使用者、使用環境、預算、尺寸、安全要求和完成期限。規格應盡量可量度，令後續選材、構思與測試都有客觀依據。',
        },
        {
          heading: '構思、原型與迭代',
          body: '構思階段應產生多個方向，並以草圖和註釋快速比較結構、材料、操作方式與外觀。低保真原型適合檢查尺寸和流程，功能原型則用來測試強度、穩定性、電子功能或使用者反應。測試發現問題後要回到相關步驟改良，這種迭代比一次完成最終產品更能降低風險。',
        },
        {
          heading: '評估、生產與責任',
          body: '評估時要對照原定規格，記錄測試方法、樣本、結果與限制，再判斷方案是否達標。設計還要考慮生產方法、成本、維修、產品壽命、材料來源與廢棄處理，令方案在技術和環境上都可行。清楚的設計記錄能顯示決策理據，亦方便團隊溝通和日後改版。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Understanding the problem and setting specifications',
          body: 'Designers first observe users in real contexts to identify difficulties, habits and unmet needs. Findings are organised into a design brief covering target users, environment, budget, dimensions, safety requirements and deadline. Specifications should be measurable wherever possible so that material choice, ideation and testing have an objective basis.',
        },
        {
          heading: 'Ideation, prototyping and iteration',
          body: 'Ideation should produce several directions, compared quickly through sketches and annotations of structure, materials, operation and appearance. Low-fidelity prototypes check size and workflow, while functional prototypes test strength, stability, electronic performance or user response. When testing reveals a problem, the designer returns to the relevant step and refines it; this iteration reduces risk better than aiming for a final product in one attempt.',
        },
        {
          heading: 'Evaluation, production and responsibility',
          body: 'Evaluation compares results with the original specifications and records methods, samples, outcomes and limitations before judging success. A design must also consider production methods, cost, maintenance, product life, material sources and disposal so that it is technically and environmentally feasible. Clear design records show the reasoning behind decisions and support team communication and later revision.',
        },
      ],
      quickRefZh: [
        { term: '設計簡報', detail: '界定使用者、需要、情境、限制與成功準則的文件' },
        { term: '規格', detail: '可檢查的要求，例如尺寸、重量、負載、成本與安全標準' },
        { term: '加權評分', detail: '$\\text{總分}=\\sum(\\text{準則分數}\\times\\text{權重})$，權重總和應為 1 或 100%' },
        { term: '迭代', detail: '按測試證據重複構思、原型與改良，逐步收窄至可行方案' },
      ],
      quickRefEn: [
        { term: 'Design brief', detail: 'A document defining users, needs, context, constraints and success criteria' },
        { term: 'Specification', detail: 'A checkable requirement such as dimensions, mass, load, cost or a safety standard' },
        { term: 'Weighted score', detail: '$\\text{total}=\\sum(\\text{criterion score}\\times\\text{weight})$; weights should sum to 1 or 100%' },
        { term: 'Iteration', detail: 'Repeating ideation, prototyping and refinement from test evidence to reach a feasible solution' },
      ],
      workedExampleZh: {
        question:
          '兩個原創收納盒方案以 5 分為滿分。可用性權重 40%、成本 30%、可持續性 30%。方案甲得分 4、3、5；方案乙得分 5、2、3。計算加權總分並作出選擇。',
        steps: [
          '方案甲：$4\\times0.4+3\\times0.3+5\\times0.3=1.6+0.9+1.5=4.0$ 分。',
          '方案乙：$5\\times0.4+2\\times0.3+3\\times0.3=2.0+0.6+0.9=3.5$ 分。',
          '方案甲總分較高，主要因為成本與可持續性表現足以抵銷可用性的差距。',
          '正式決定前仍要確認兩者都通過安全與尺寸等必要規格，唔可以讓加權分掩蓋不合格項目。',
        ],
        answer: '方案甲 4.0 分，高於方案乙 3.5 分；在通過必要規格的前提下選甲。',
      },
      workedExampleEn: {
        question:
          'Two original storage-box concepts are scored out of 5. Usability has weight 40%, cost 30% and sustainability 30%. Concept A scores 4, 3 and 5; Concept B scores 5, 2 and 3. Calculate the weighted totals and choose.',
        steps: [
          'Concept A: $4\\times0.4+3\\times0.3+5\\times0.3=1.6+0.9+1.5=4.0$.',
          'Concept B: $5\\times0.4+2\\times0.3+3\\times0.3=2.0+0.6+0.9=3.5$.',
          'Concept A leads because its cost and sustainability advantages outweigh the usability gap.',
          'Before a final decision, confirm that both pass essential specifications such as safety and dimensions; a weighted score must not hide a failed requirement.',
        ],
        answer: 'Concept A scores 4.0 against 3.5 for Concept B; choose A if it passes all essential specifications.',
      },
      checklistZh: [
        '我能夠寫出包含使用者與限制的設計簡報',
        '我能夠把抽象要求改寫成可量度規格',
        '我能夠用原型測試並記錄證據',
        '我能夠按準則評估方案並提出具體改良',
      ],
      checklistEn: [
        'I can write a design brief covering users and constraints',
        'I can rewrite abstract requirements as measurable specifications',
        'I can test with prototypes and record evidence',
        'I can evaluate concepts against criteria and propose specific refinements',
      ],
    },
  },
  'visual-arts': {
    art_appreciation: {
      subjectId: 'visual-arts',
      topicId: 'art_appreciation',
      titleZh: '藝術評賞',
      titleEn: 'Art Appreciation',
      conceptZh:
        '藝術評賞是仔細觀看作品，描述所見證據，分析視覺元素與組織原理，結合創作背景詮釋意義，最後以清晰準則作出評價。好的評賞把觀察、分析、詮釋與判斷分開，並用作品細節支持每個結論。',
      conceptEn:
        'Art appreciation involves looking closely, describing visible evidence, analysing visual elements and organising principles, interpreting meaning in context, and judging the work against clear criteria. Strong appreciation separates observation, analysis, interpretation and judgement while supporting every conclusion with details from the work.',
      mustKnowZh: [
        '視覺元素：線條、形狀、色彩、明暗、質感、空間與形態',
        '組織原理：平衡、對比、強調、節奏、比例、統一與變化',
        '詮釋要結合題材、媒介、創作者意圖、時代與文化背景',
        '評價須交代準則與證據，唔可以只寫「好靚」或「唔鍾意」',
      ],
      mustKnowEn: [
        'Visual elements: line, shape, colour, value, texture, space and form',
        'Organising principles: balance, contrast, emphasis, rhythm, proportion, unity and variety',
        'Interpretation combines subject, medium, intention, period and cultural context',
        'Judgement needs criteria and evidence rather than “beautiful” or “I dislike it” alone',
      ],
      examTipZh:
        '用「證據—效果—意義」句式作答，例如先指出低角度與巨大前景人物，再說明它製造壓迫感，最後連繫到權力主題。比較兩件作品時用同一組準則逐項對照，唔好先寫完一件才寫另一件而無真正比較。',
      examTipEn:
        'Use an evidence–effect–meaning structure: identify the low viewpoint and oversized foreground figure, explain the sense of pressure, then link it to power. When comparing two works, apply the same criteria point by point instead of describing one fully and then the other without real comparison.',
      commonTrapZh:
        '把描述當分析，只羅列「有紅色、有山、有屋」而唔講視覺關係與效果；或在無證據下猜測創作者生平和意圖，把個人聯想寫成作品的唯一意義。',
      commonTrapEn:
        'Mistaking description for analysis by listing “red, mountains and houses” without visual relationships or effects; or guessing biography and intention without evidence and presenting personal association as the only meaning.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Core topic · Foundation to advanced',
      objectivesZh: [
        '能夠準確描述作品的題材、媒介與可見細節',
        '能夠分析視覺元素與組織原理如何製造效果',
        '能夠結合背景詮釋意義，並以準則和證據評價作品',
      ],
      objectivesEn: [
        'Be able to describe subject, medium and visible details accurately',
        'Be able to analyse how visual elements and organising principles create effects',
        'Be able to interpret meaning in context and judge a work with criteria and evidence',
      ],
      sectionsZh: [
        {
          heading: '描述與形式分析',
          body: '評賞先要放慢觀看，記錄作品的媒介、尺寸、題材、人物動作、空間安排與主要色彩。形式分析進一步研究線條方向、明暗對比、色彩關係、質感和構圖如何引導視線。描述回答「看見甚麼」，分析回答「這些安排怎樣運作」，兩者唔可以混為一談。',
        },
        {
          heading: '背景、象徵與詮釋',
          body: '作品意義受創作年代、社會環境、文化符號、展示場地與目標觀眾影響。詮釋時要把視覺證據與可靠背景連繫，並承認同一作品可以有不同但有理據的閱讀。若資料不足，應使用「可能暗示」等審慎措辭，唔好把推測寫成確定事實。',
        },
        {
          heading: '評價與比較',
          body: '評價要先訂準則，例如形式是否統一、意念是否清晰、媒介運用是否合適、情感或思想效果是否深刻。判斷時既要指出成功之處，也要承認限制，並用具體細節證明。比較作品時應按同一準則對照兩者的處理方法與效果，最後才總結哪件作品在何種意義上較成功。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Description and formal analysis',
          body: 'Appreciation begins with slow looking: record medium, scale, subject, gestures, spatial arrangement and dominant colours. Formal analysis then examines how line direction, tonal contrast, colour relationships, texture and composition guide the eye. Description answers “what is visible”, while analysis answers “how do these arrangements work”; the two should not be confused.',
        },
        {
          heading: 'Context, symbolism and interpretation',
          body: 'Meaning is shaped by period, social setting, cultural symbols, display site and intended audience. Interpretation should connect visual evidence with reliable context and recognise that one work can support different reasoned readings. When information is limited, use cautious wording such as “may suggest” instead of presenting speculation as established fact.',
        },
        {
          heading: 'Judgement and comparison',
          body: 'Judgement begins with criteria such as formal unity, clarity of idea, suitability of medium and depth of emotional or intellectual effect. A balanced judgement identifies strengths and limitations and proves both with specific details. In comparison, apply the same criteria to the methods and effects of both works before concluding which succeeds in a particular respect.',
        },
      ],
      quickRefZh: [
        { term: '形式分析', detail: '研究線條、色彩、明暗、質感、空間與構圖的關係和效果' },
        { term: '強調', detail: '以尺寸、對比、位置或細節令某部分成為視覺焦點' },
        { term: '互補色對比', detail: '色環上相對的顏色並置時互相加強，例如藍與橙' },
        { term: '評賞四步', detail: '描述 $\\rightarrow$ 分析 $\\rightarrow$ 詮釋 $\\rightarrow$ 評價' },
      ],
      quickRefEn: [
        { term: 'Formal analysis', detail: 'Studying relationships and effects of line, colour, value, texture, space and composition' },
        { term: 'Emphasis', detail: 'Making one area the focal point through size, contrast, placement or detail' },
        { term: 'Complementary contrast', detail: 'Opposite colours on the colour wheel intensify each other when juxtaposed, such as blue and orange' },
        { term: 'Four-step appreciation', detail: 'Description $\\rightarrow$ analysis $\\rightarrow$ interpretation $\\rightarrow$ judgement' },
      ],
      workedExampleZh: {
        question:
          '原創作品描繪雨夜巴士站：一名小童站在畫面左下，佔畫面約八分之一；右上巨型廣告牌以橙光照亮濕地面，藍色雨幕斜向覆蓋全畫。寫出有證據的評賞結論。',
        steps: [
          '描述證據：小童細小並位於左下，廣告牌巨大並位於右上，藍雨與橙光形成強烈對比。',
          '形式分析：尺寸與位置造成不平衡，斜雨線帶動視線，互補色令廣告牌成為焦點。',
          '詮釋意義：弱小人物與商業訊息的尺度差，可能暗示城市消費環境對個人的壓迫。',
          '評價：構圖與色彩一致地支持主題，但若小童面部完全被遮擋，情感連結可能較弱。',
        ],
        answer: '作品以尺度、位置與藍橙對比製造壓迫感，形式與主題互相支持；限制是人物情感細節較少。',
      },
      workedExampleEn: {
        question:
          'An original work shows a rainy bus stop at night. A child at lower left occupies about one eighth of the picture; a huge billboard at upper right casts orange light on wet ground, while blue rain crosses the whole image diagonally. Give an evidence-based appreciation.',
        steps: [
          'Describe evidence: the child is small at lower left, the billboard is huge at upper right, and blue rain contrasts strongly with orange light.',
          'Analyse form: scale and placement create imbalance, diagonal rain moves the eye, and complementary colours make the billboard the focus.',
          'Interpret meaning: the scale gap between a vulnerable figure and a commercial message may suggest pressure from the consumer city on the individual.',
          'Judge: composition and colour consistently support the theme, although a fully hidden face would weaken emotional connection.',
        ],
        answer: 'Scale, placement and blue–orange contrast create pressure and align form with theme; limited facial detail is a possible weakness.',
      },
      checklistZh: [
        '我能夠先描述證據再作分析',
        '我能夠指出視覺元素與組織原理的效果',
        '我能夠審慎結合背景作詮釋',
        '我能夠以準則和細節支持評價',
      ],
      checklistEn: [
        'I can describe evidence before analysing it',
        'I can explain effects of visual elements and organising principles',
        'I can interpret cautiously with context',
        'I can support judgement with criteria and details',
      ],
    },
  },
  music: {
    elements: {
      subjectId: 'music',
      topicId: 'elements',
      titleZh: '音樂元素',
      titleEn: 'Elements of Music',
      conceptZh:
        '音樂元素是組成與分析音樂的基本材料，包括旋律、節奏、和聲、音色、織體、力度、速度與曲式。聆聽時要指出元素如何變化和互相配合，從而製造情緒、張力、統一感或對比。',
      conceptEn:
        'The elements of music are the basic materials for composing and analysing music: melody, rhythm, harmony, timbre, texture, dynamics, tempo and form. Listening analysis identifies how elements change and interact to create mood, tension, unity or contrast.',
      mustKnowZh: [
        '旋律由音高與節奏組成，要留意輪廓、樂句、重複與變化',
        '節奏包括拍子、節奏型、切分音與重音；速度決定每分鐘拍數',
        '和聲研究同時發聲的音與和弦進行，織體研究聲部如何組合',
        '音色取決於樂器、人聲、演奏法與發聲方式，力度表示音量強弱',
      ],
      mustKnowEn: [
        'Melody combines pitch and rhythm; notice contour, phrasing, repetition and variation',
        'Rhythm includes metre, rhythmic patterns, syncopation and accent; tempo gives beats per minute',
        'Harmony studies simultaneous pitches and chord progressions; texture studies how parts combine',
        'Timbre depends on instrument, voice, technique and sound production; dynamics indicate loudness',
      ],
      examTipZh:
        '聆聽題要用時間或段落定位證據，例如「副歌加入弦樂與更密鼓點，織體變厚、力度增強」。先判斷最明顯的元素變化，再解釋它對情緒或結構的作用，唔好只列樂器名稱。',
      examTipEn:
        'Locate evidence by time or section, such as “strings and denser drumming enter in the chorus, thickening texture and increasing dynamics”. Identify the clearest elemental change first, then explain its effect on mood or structure instead of listing instruments only.',
      commonTrapZh:
        '混淆節奏與速度、音高與力度、和聲與織體；或把「音樂好聽、好感人」當分析，沒有指出旋律輪廓、和弦、音色或節奏證據。',
      commonTrapEn:
        'Confusing rhythm with tempo, pitch with dynamics, or harmony with texture; or calling music “pleasant and moving” without evidence from melodic contour, chords, timbre or rhythm.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Core topic · Foundation to advanced',
      objectivesZh: [
        '能夠準確分辨旋律、節奏、和聲、音色、織體、力度與速度',
        '能夠以聆聽證據描述音樂元素在不同段落的變化',
        '能夠計算簡單拍值與速度，並解釋元素如何塑造情緒和結構',
      ],
      objectivesEn: [
        'Be able to distinguish melody, rhythm, harmony, timbre, texture, dynamics and tempo accurately',
        'Be able to describe changes in musical elements across sections with listening evidence',
        'Be able to calculate simple note values and tempo and explain how elements shape mood and structure',
      ],
      sectionsZh: [
        {
          heading: '旋律、節奏與速度',
          body: '旋律是連串音高形成的線條，其輪廓可以上行、下行、波浪形或以重複音為主。節奏安排音的長短、重音與休止，拍號顯示每小節的拍子組織，速度則以每分鐘拍數表示快慢。切分音把重音移到弱拍或拍與拍之間，常製造推動感和不穩定感。',
        },
        {
          heading: '和聲與織體',
          body: '和聲關注同時發聲的音如何組合成和弦，以及和弦進行如何製造穩定、期待或張力。織體描述聲部的數目與關係，單音織體只有一條旋律，主調織體以旋律加伴奏為主，複音織體則有多條相對獨立的旋律。分析時要分辨「用了甚麼和弦」與「聲部怎樣組合」兩個不同問題。',
        },
        {
          heading: '音色、力度與曲式',
          body: '音色是聲音的質感，令聽者分辨鋼琴、弦樂、人聲或電子合成音，即使它們演奏相同音高。力度由弱到強的變化可以突出高潮、製造驚喜或顯示距離感。曲式是段落的組織方式，重複與對比幫助聽者辨認主題、發展與結束，元素變化通常是劃分段落的重要線索。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Melody, rhythm and tempo',
          body: 'Melody is a line formed by successive pitches, with a contour that may rise, fall, move in waves or repeat one pitch. Rhythm organises note lengths, accents and rests, the time signature shows the beat organisation of each bar, and tempo states speed in beats per minute. Syncopation shifts accent to a weak beat or between beats, often creating drive and instability.',
        },
        {
          heading: 'Harmony and texture',
          body: 'Harmony concerns how simultaneous pitches form chords and how chord progressions create stability, expectation or tension. Texture describes the number and relationship of parts: monophony has one melodic line, homophony features melody with accompaniment, and polyphony combines relatively independent melodies. Analysis should separate “which chords are used” from “how the parts are combined”.',
        },
        {
          heading: 'Timbre, dynamics and form',
          body: 'Timbre is the quality of sound that lets listeners distinguish piano, strings, voice or synthesiser even at the same pitch. Dynamic change from soft to loud can highlight a climax, create surprise or suggest distance. Form is the organisation of sections, where repetition and contrast help listeners recognise themes, development and ending; changes in elements are important clues to section boundaries.',
        },
      ],
      quickRefZh: [
        { term: '拍值', detail: '在 $\\dfrac{3}{4}$ 拍中，每小節總拍值等於 3 個四分音符拍' },
        { term: '速度', detail: '$\\text{每拍秒數}=\\dfrac{60}{\\text{BPM}}$；BPM 是每分鐘拍數' },
        { term: '音程', detail: '兩個音高之間的距離；C 到上方 G 是完全五度，相距 7 個半音' },
        { term: '織體', detail: '單音、主調與複音等聲部組合方式' },
      ],
      quickRefEn: [
        { term: 'Note value', detail: 'In $\\dfrac{3}{4}$ time, each bar totals three crotchet beats' },
        { term: 'Tempo', detail: '$\\text{seconds per beat}=\\dfrac{60}{\\text{BPM}}$, where BPM means beats per minute' },
        { term: 'Interval', detail: 'The distance between two pitches; C up to G is a perfect fifth, spanning 7 semitones' },
        { term: 'Texture', detail: 'Ways parts combine, including monophony, homophony and polyphony' },
      ],
      workedExampleZh: {
        question:
          '一段原創旋律為 $\\dfrac{3}{4}$ 拍，第一小節有附點四分音符、八分音符與四分音符；速度為每分鐘 120 拍。檢查小節是否完整，並計算四小節所需時間。',
        steps: [
          '附點四分音符等於 1.5 拍，八分音符等於 0.5 拍，四分音符等於 1 拍。',
          '總拍值：$1.5+0.5+1=3$ 拍，剛好填滿 $\\dfrac{3}{4}$ 小節。',
          '每分鐘 120 拍即每拍 $60\\div120=0.5$ 秒。',
          '四小節共有 $4\\times3=12$ 拍，時間為 $12\\times0.5=6$ 秒。',
        ],
        answer: '小節完整；四小節共需 6 秒（未計起拍與演奏彈性）。',
      },
      workedExampleEn: {
        question:
          'An original melody is in $\\dfrac{3}{4}$ time. Its first bar contains a dotted crotchet, a quaver and a crotchet, and the tempo is 120 beats per minute. Check the bar and calculate the duration of four bars.',
        steps: [
          'A dotted crotchet equals 1.5 beats, a quaver 0.5 beat and a crotchet 1 beat.',
          'Total value: $1.5+0.5+1=3$ beats, exactly filling a $\\dfrac{3}{4}$ bar.',
          'At 120 beats per minute, each beat lasts $60\\div120=0.5$ seconds.',
          'Four bars contain $4\\times3=12$ beats, lasting $12\\times0.5=6$ seconds.',
        ],
        answer: 'The bar is complete; four bars last 6 seconds, excluding any upbeat or expressive timing.',
      },
      checklistZh: [
        '我能夠分辨八個主要音樂元素',
        '我能夠用段落證據描述元素變化',
        '我能夠計算拍值與速度時間',
        '我能夠解釋元素如何影響情緒與結構',
      ],
      checklistEn: [
        'I can distinguish the main musical elements',
        'I can describe elemental change with sectional evidence',
        'I can calculate note values and tempo duration',
        'I can explain how elements affect mood and structure',
      ],
    },
  },
  pe: {
    fitness_training: {
      subjectId: 'pe',
      topicId: 'fitness_training',
      titleZh: '體適能與訓練',
      titleEn: 'Physical Fitness and Training',
      conceptZh:
        '體適能是身體有效應付日常活動、運動表現與突發體力需求的能力，包括心肺耐力、肌力、肌耐力、柔軟度與身體組成等健康相關成分。有效訓練要按目標安排頻率、強度、時間與類型，並循序漸進、留足恢復及注意安全。',
      conceptEn:
        'Physical fitness is the capacity to meet daily activity, sport performance and unexpected physical demands effectively, including health-related components such as cardiorespiratory endurance, muscular strength, muscular endurance, flexibility and body composition. Effective training organises frequency, intensity, time and type around a goal, progresses gradually, allows recovery and protects safety.',
      mustKnowZh: [
        '訓練原則：超負荷、漸進、專項性、個別差異、可逆性與恢復',
        'FITT 原則：頻率、強度、時間、類型，改變時宜逐項調整',
        '心肺訓練可用心率、自覺用力程度與說話測試監察強度',
        '熱身、正確技術、合適裝備與休息有助減低受傷風險',
      ],
      mustKnowEn: [
        'Training principles: overload, progression, specificity, individuality, reversibility and recovery',
        'FITT principle: frequency, intensity, time and type, ideally adjusted one variable at a time',
        'Cardiorespiratory intensity can be monitored by heart rate, perceived exertion and the talk test',
        'Warm-up, correct technique, suitable equipment and rest help reduce injury risk',
      ],
      examTipZh:
        '設計訓練計劃時先寫目標與起點，再逐項交代 FITT、進階方法、監察指標和安全措施。若題目給年齡與心率，要列公式和單位，並說明估算最大心率只是粗略參考。',
      examTipEn:
        'When designing a programme, state the goal and starting point, then specify FITT, progression, monitoring indicators and safety measures. If age and heart rate are given, show the formula and units and note that estimated maximum heart rate is only approximate.',
      commonTrapZh:
        '以為訓練愈辛苦愈有效，忽略恢復、睡眠、營養與技術；或只練專項動作而忽略基礎體適能。把估算最大心率當成精確個人上限亦是常見錯誤。',
      commonTrapEn:
        'Assuming harder training is always better while ignoring recovery, sleep, nutrition and technique, or training only sport-specific movements without foundational fitness. Treating estimated maximum heart rate as an exact personal limit is another common error.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Core topic · Foundation to advanced',
      objectivesZh: [
        '能夠分辨健康相關與技能相關體適能成分',
        '能夠運用訓練原則與 FITT 設計安全而有進階的計劃',
        '能夠計算目標心率範圍並以多種方法監察訓練強度',
      ],
      objectivesEn: [
        'Be able to distinguish health-related and skill-related fitness components',
        'Be able to use training principles and FITT to design a safe progressive programme',
        'Be able to calculate a target heart-rate range and monitor intensity by several methods',
      ],
      sectionsZh: [
        {
          heading: '體適能成分與專項需要',
          body: '健康相關體適能包括心肺耐力、肌力、肌耐力、柔軟度與身體組成，直接關係日常功能與長期健康。技能相關成分包括速度、爆發力、敏捷、平衡、協調與反應時間，對不同運動表現有不同重要性。訓練前應分析項目需要和個人弱點，避免用同一計劃應付所有目標。',
        },
        {
          heading: '訓練原則與 FITT',
          body: '超負荷指訓練刺激要高於日常適應水平，漸進原則要求負荷逐步增加，專項性強調訓練方式要配合目標動作與能量系統。FITT 把計劃拆成頻率、強度、時間與類型，方便記錄和調整。個別差異、可逆性與恢復提醒我們，同一計劃的效果因人而異，停練後能力會下降，適應亦在休息期間鞏固。',
        },
        {
          heading: '監察強度與預防受傷',
          body: '心率可估計有氧訓練強度，自覺用力程度反映主觀負荷，說話測試則檢查呼吸是否容許完整句子。三種方法互相補充，因為天氣、疲勞、藥物與情緒都可能影響心率。訓練應包括熱身與緩和、逐步增加負荷、正確技術、合適鞋履場地，並在疼痛或異常症狀出現時停止及尋求專業意見。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Fitness components and specific needs',
          body: 'Health-related fitness includes cardiorespiratory endurance, muscular strength, muscular endurance, flexibility and body composition, all linked to daily function and long-term health. Skill-related components include speed, power, agility, balance, coordination and reaction time, with different importance across sports. Before training, analyse event demands and personal weaknesses instead of using one programme for every goal.',
        },
        {
          heading: 'Training principles and FITT',
          body: 'Overload means the training stimulus exceeds the level to which the body is accustomed, progression raises load gradually, and specificity matches training to the target movement and energy system. FITT separates a programme into frequency, intensity, time and type for clear recording and adjustment. Individuality, reversibility and recovery remind us that responses differ, fitness declines when training stops, and adaptation is consolidated during rest.',
        },
        {
          heading: 'Monitoring intensity and preventing injury',
          body: 'Heart rate estimates aerobic intensity, perceived exertion reflects subjective load, and the talk test checks whether breathing allows complete sentences. The methods complement one another because weather, fatigue, medication and emotion can affect heart rate. Training should include warm-up and cool-down, gradual load increase, correct technique and suitable footwear and surfaces, and should stop for professional advice if pain or abnormal symptoms occur.',
        },
      ],
      quickRefZh: [
        { term: '估算最大心率', detail: '$\\text{HR}_{\\max}\\approx220-\\text{年齡}$，只作粗略估算，個體差異可以很大' },
        { term: '目標心率', detail: '$\\text{目標心率}=\\text{HR}_{\\max}\\times\\text{目標強度百分比}$' },
        { term: 'FITT', detail: '頻率 Frequency、強度 Intensity、時間 Time、類型 Type' },
        { term: '超負荷', detail: '刺激高於已適應水平，身體才會在恢復後產生適應' },
      ],
      quickRefEn: [
        { term: 'Estimated maximum heart rate', detail: '$\\text{HR}_{\\max}\\approx220-\\text{age}$; a rough estimate with wide individual variation' },
        { term: 'Target heart rate', detail: '$\\text{target HR}=\\text{HR}_{\\max}\\times\\text{target intensity percentage}$' },
        { term: 'FITT', detail: 'Frequency, Intensity, Time and Type' },
        { term: 'Overload', detail: 'A stimulus above the adapted level, followed by recovery, drives adaptation' },
      ],
      workedExampleZh: {
        question:
          '一名原創情境 17 歲學生計劃以估算最大心率的 60% 至 80% 進行有氧訓練。計算目標心率範圍，並指出一個監察限制。',
        steps: [
          '估算最大心率：$220-17=203$ 次／分鐘。',
          '下限：$203\\times60\\%=121.8\\approx122$ 次／分鐘。',
          '上限：$203\\times80\\%=162.4\\approx162$ 次／分鐘。',
          '估算公式不能反映個人真實最大心率，應同時使用自覺用力程度與說話測試。',
        ],
        answer: '目標範圍約為每分鐘 122 至 162 次；實際強度須按個人反應調整。',
      },
      workedExampleEn: {
        question:
          'A 17-year-old student in an original scenario plans aerobic training at 60% to 80% of estimated maximum heart rate. Calculate the target range and state one monitoring limitation.',
        steps: [
          'Estimated maximum heart rate: $220-17=203$ beats per minute.',
          'Lower limit: $203\\times60\\%=121.8\\approx122$ beats per minute.',
          'Upper limit: $203\\times80\\%=162.4\\approx162$ beats per minute.',
          'The formula cannot reveal true individual maximum heart rate, so perceived exertion and the talk test should also be used.',
        ],
        answer: 'The target range is about 122 to 162 beats per minute; adjust actual intensity to individual response.',
      },
      checklistZh: [
        '我能夠分辨主要體適能成分',
        '我能夠解釋六項訓練原則',
        '我能夠用 FITT 寫出完整訓練安排',
        '我能夠計算目標心率並指出估算限制',
      ],
      checklistEn: [
        'I can distinguish the main fitness components',
        'I can explain the training principles',
        'I can write a complete programme with FITT',
        'I can calculate target heart rate and state estimation limits',
      ],
    },
  },
  'technology-living': {
    nutrition: {
      subjectId: 'technology-living',
      topicId: 'nutrition',
      titleZh: '膳食營養素',
      titleEn: 'Dietary Nutrients',
      conceptZh:
        '膳食營養素為身體提供能量、建造與修復組織，並調節代謝和免疫等功能。均衡飲食要按年齡、活動量與健康狀況，適量攝取碳水化合物、蛋白質、脂肪、維生素、礦物質、水與膳食纖維。',
      conceptEn:
        'Dietary nutrients supply energy, build and repair tissues, and regulate functions such as metabolism and immunity. A balanced diet provides suitable amounts of carbohydrates, protein, fat, vitamins, minerals, water and dietary fibre according to age, activity level and health condition.',
      mustKnowZh: [
        '碳水化合物是主要能量來源，膳食纖維有助腸道健康與飽足感',
        '蛋白質提供氨基酸，用於生長、修復、酵素與免疫物質合成',
        '脂肪提供能量與必需脂肪酸，並協助吸收脂溶性維生素',
        '維生素與礦物質需求量較少，但缺乏或過量都可影響健康',
      ],
      mustKnowEn: [
        'Carbohydrate is a major energy source, and dietary fibre supports gut health and satiety',
        'Protein supplies amino acids for growth, repair, enzymes and immune substances',
        'Fat supplies energy and essential fatty acids and helps absorb fat-soluble vitamins',
        'Vitamins and minerals are needed in smaller amounts, but deficiency or excess can harm health',
      ],
      examTipZh:
        '分析餐單時先計算能量與營養素比例，再對照個人需要指出過多、不足與食物來源。建議改善時要具體替換食物和份量，例如以豆類或魚取代部分加工肉，並增加蔬菜與全穀類。',
      examTipEn:
        'Analyse a menu by calculating energy and nutrient proportions, then compare them with individual needs and identify excesses, shortages and food sources. Make substitutions specific, such as replacing part of processed meat with beans or fish and adding vegetables and whole grains.',
      commonTrapZh:
        '把「低脂」等同健康，忽略添加糖、鈉與總能量；或認為蛋白質愈多愈好，忽略整體飲食、腎臟狀況與其他營養素平衡。只看單一食物標籤而唔看食用份量亦會誤判。',
      commonTrapEn:
        'Treating “low fat” as automatically healthy while ignoring added sugar, sodium and total energy, or assuming more protein is always better regardless of overall diet, kidney condition and nutrient balance. Judging a label without serving size also misleads.',
      source: 'override',
      levelZh: '必修課題 · 基礎至進階',
      levelEn: 'Core topic · Foundation to advanced',
      objectivesZh: [
        '能夠說明六類營養素及膳食纖維的主要功能與食物來源',
        '能夠計算食物能量與宏量營養素供能比例',
        '能夠按個人需要評估餐單並提出具體均衡改善方法',
      ],
      objectivesEn: [
        'Be able to explain the main functions and food sources of the nutrient groups and dietary fibre',
        'Be able to calculate food energy and the energy proportions from macronutrients',
        'Be able to evaluate a menu against individual needs and propose specific balanced improvements',
      ],
      sectionsZh: [
        {
          heading: '供能營養素',
          body: '碳水化合物、蛋白質與脂肪都能提供能量，但功能並不相同。碳水化合物通常是日常活動的主要燃料，全穀類、豆類、蔬果同時提供纖維和微量營養素。蛋白質主要負責建造與修復，脂肪則提供較高能量密度、必需脂肪酸和保護作用，選擇時應留意脂肪種類與總攝取量。',
        },
        {
          heading: '微量營養素、水與纖維',
          body: '維生素與礦物質不直接供能，卻參與骨骼、血液、神經、免疫與能量代謝等過程。鈣與維生素 D 關係骨骼健康，鐵參與血紅蛋白形成，碘是甲狀腺激素的成分。水參與運輸、體溫調節與廢物排出，膳食纖維則促進腸道蠕動、增加飽足感並有助穩定餐後血糖反應。',
        },
        {
          heading: '均衡飲食與標籤閱讀',
          body: '均衡飲食重視食物種類、份量、比例與長期習慣，而唔係追求單一「超級食物」。閱讀營養標籤時要先看每份重量，再比較能量、糖、鈉、飽和脂肪、蛋白質與纖維。個人需要受年齡、性別、體型、活動量、懷孕、疾病與藥物影響，特殊情況應尋求專業營養意見。',
        },
      ],
      sectionsEn: [
        {
          heading: 'Energy-providing nutrients',
          body: 'Carbohydrate, protein and fat all provide energy, but their roles differ. Carbohydrate is usually the main fuel for daily activity, while whole grains, beans, vegetables and fruit also supply fibre and micronutrients. Protein mainly builds and repairs tissues, and fat provides higher energy density, essential fatty acids and protection; both fat type and total intake matter.',
        },
        {
          heading: 'Micronutrients, water and fibre',
          body: 'Vitamins and minerals do not directly provide energy, yet they support bones, blood, nerves, immunity and energy metabolism. Calcium and vitamin D relate to bone health, iron contributes to haemoglobin formation, and iodine is part of thyroid hormones. Water supports transport, temperature regulation and waste removal, while dietary fibre promotes bowel movement, increases satiety and helps moderate post-meal glucose response.',
        },
        {
          heading: 'Balanced eating and label reading',
          body: 'A balanced diet emphasises food variety, portion, proportion and long-term habits rather than one so-called superfood. When reading a nutrition label, check serving weight first, then compare energy, sugar, sodium, saturated fat, protein and fibre. Needs vary with age, sex, body size, activity, pregnancy, illness and medication, so special circumstances require professional nutrition advice.',
        },
      ],
      quickRefZh: [
        { term: '碳水化合物能量', detail: '約 $4\\ \\text{kcal/g}$' },
        { term: '蛋白質能量', detail: '約 $4\\ \\text{kcal/g}$' },
        { term: '脂肪能量', detail: '約 $9\\ \\text{kcal/g}$' },
        { term: '供能比例', detail: '$\\text{某營養素供能比例}=\\dfrac{\\text{該營養素能量}}{\\text{總能量}}\\times100\\%$' },
      ],
      quickRefEn: [
        { term: 'Carbohydrate energy', detail: 'About $4\\ \\text{kcal/g}$' },
        { term: 'Protein energy', detail: 'About $4\\ \\text{kcal/g}$' },
        { term: 'Fat energy', detail: 'About $9\\ \\text{kcal/g}$' },
        { term: 'Energy proportion', detail: '$\\text{proportion from a nutrient}=\\dfrac{\\text{energy from that nutrient}}{\\text{total energy}}\\times100\\%$' },
      ],
      workedExampleZh: {
        question:
          '一份原創餐食含碳水化合物 60 g、蛋白質 25 g、脂肪 15 g。計算總能量及脂肪供能比例。',
        steps: [
          '碳水化合物能量：$60\\times4=240$ kcal。',
          '蛋白質能量：$25\\times4=100$ kcal；脂肪能量：$15\\times9=135$ kcal。',
          '總能量：$240+100+135=475$ kcal。',
          '脂肪供能比例：$135\\div475\\times100\\%\\approx28.4\\%$。',
        ],
        answer: '總能量為 475 kcal，脂肪約佔供能 28.4%。',
      },
      workedExampleEn: {
        question:
          'An original meal contains 60 g carbohydrate, 25 g protein and 15 g fat. Calculate total energy and the proportion of energy from fat.',
        steps: [
          'Carbohydrate energy: $60\\times4=240$ kcal.',
          'Protein energy: $25\\times4=100$ kcal; fat energy: $15\\times9=135$ kcal.',
          'Total energy: $240+100+135=475$ kcal.',
          'Fat energy proportion: $135\\div475\\times100\\%\\approx28.4\\%$.',
        ],
        answer: 'Total energy is 475 kcal, with fat supplying about 28.4% of energy.',
      },
      checklistZh: [
        '我能夠說明各類營養素的功能與來源',
        '我能夠計算總能量與供能比例',
        '我能夠正確閱讀營養標籤的份量資料',
        '我能夠按個人需要提出均衡餐單改善',
      ],
      checklistEn: [
        'I can explain functions and sources of each nutrient group',
        'I can calculate total energy and energy proportions',
        'I can read serving information on nutrition labels correctly',
        'I can improve a menu for balance according to individual needs',
      ],
    },
  },
}
