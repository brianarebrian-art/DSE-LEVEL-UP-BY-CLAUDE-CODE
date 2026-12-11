// 由 promote-sensei-cards.mjs 產生，請勿手動修改；如需更正請修改草稿並重新執行管線。
// 以下每張卡片均由具名真人逐張批准：
//   reviewer : Yuna
//   date     : 2026-08-27
//   source   : batch1-p2-register.json
//   approved : 10  (basic 3 / intermediate 5 / hard 2)
// ⚠️ 尚未生效：必須由人手在 ../index.ts 加入 import，才會在學生介面出現。
import type { KnowledgeCard } from '../../types'

export const englishBatch1P2RegisterCards: KnowledgeCard[] = [
  {
    "id": "en-reg-audience",
    "subject": "english",
    "topic": "Register: reading the audience",
    "subTopic": "誰在讀，決定怎樣寫",
    "difficulty": "basic",
    "source": "syllabus",
    "concept": "Register 由三樣決定：讀者是誰、寫作目的是甚麼、雙方關係有多接近。題目通常已經寫明，只是考生跳過不看。",
    "example": "同一件事寫給校長是 \"I would be grateful if you could consider\"，寫給同學則是 \"Do you think we could try\"。內容一樣，距離不同。",
    "examTechnique": "落筆前把題目中的收件人與身分圈出，並寫下一個形容詞（formal / semi-formal / informal），全篇按這個標準檢查。",
    "commonTrap": "全篇維持同一種語氣卻與收件人不符，例如寫給機構的投訴信用上 \"That's so annoying\"。錯不在英文本身，在對象判斷。",
    "conceptEn": "Register is determined by three things: who the reader is, what the purpose of the writing is, and how close the relationship between writer and reader is. The question usually states these already; candidates simply skip over them.",
    "exampleEn": "The same request addressed to the principal becomes \"I would be grateful if you could consider\", whereas addressed to a fellow student it becomes \"Do you think we could try\". The content is the same; the distance is different.",
    "examTechniqueEn": "Before you start writing, circle the recipient and their identity in the question, and note down one adjective (formal / semi-formal / informal); check the whole piece against that standard.",
    "keywords": [
      "register",
      "tone",
      "audience",
      "formal",
      "informal",
      "Paper 2",
      "語域"
    ],
    "relatedTopics": [
      "寫作手法"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "en-reg-contractions",
    "subject": "english",
    "topic": "Contractions and formality",
    "subTopic": "縮寫形式的訊號作用",
    "difficulty": "basic",
    "source": "syllabus",
    "concept": "縮寫形式（don't、it's、we'll）本身沒有對錯，但它是一個明確的語域訊號：出現在正式文書中會即時拉低距離感。",
    "example": "投訴信寫 \"I haven't received the item\" 不算文法錯誤，但改成 \"I have not received the item\" 立即符合場合。",
    "examTechnique": "判定為 formal 的文體，重讀時搜一次所有撇號，逐個決定是否還原。這是最快見效的語域修正。",
    "commonTrap": "在同一篇中時而縮寫時而不縮寫。不一致比一致地偏非正式更明顯，因為它顯示作者沒有標準。",
    "keywords": [
      "contractions",
      "formality",
      "register",
      "Paper 2",
      "縮寫"
    ],
    "relatedTopics": [
      "寫作手法"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "en-reg-phrasal",
    "subject": "english",
    "topic": "Phrasal verbs vs formal equivalents",
    "subTopic": "同義而不同場合",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "片語動詞多屬口語層次，正式文體通常改用單字動詞。兩者意思相近，差別在於場合，而非哪一個較「好」。",
    "example": "put off / postpone、find out / discover、look into / investigate、cut down on / reduce。左邊適合對話，右邊適合正式書信。",
    "examTechnique": "先按內容寫完初稿，再挑三至五個關鍵動詞按場合替換。全篇硬換反而生硬，關鍵位置換掉已足夠。",
    "commonTrap": "以為愈冷僻的字愈正式，於是把 \"ask\" 換成罕用同義詞。用錯搭配比用簡單字更影響表達。",
    "conceptEn": "Phrasal verbs generally belong to spoken register, whereas formal writing usually uses single-word verbs instead. The two are similar in meaning; the difference lies in the occasion, not in which one is \"better\".",
    "exampleEn": "Common pairs include put off / postpone, find out / discover, look into / investigate and cut down on / reduce. The forms on the left suit conversation, while those on the right suit formal letters.",
    "examTechniqueEn": "First draft the piece for content, then replace three to five key verbs to suit the occasion. Forcing replacements throughout makes the writing stilted; changing the key positions is enough.",
    "keywords": [
      "phrasal verbs",
      "formal",
      "vocabulary",
      "register",
      "Paper 2"
    ],
    "relatedTopics": [
      "寫作手法"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "en-reg-hedging",
    "subject": "english",
    "topic": "Hedging and directness",
    "subTopic": "留有餘地的說法",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "英文的禮貌很大程度靠 hedging：以 may、tend to、it appears that 等把斷言軟化。過度直接在正式文體中容易顯得無禮。",
    "example": "\"Your staff were rude\" 改為 \"I felt that the service could have been more considerate\"，投訴力度不減，語氣卻可接受。",
    "examTechnique": "凡涉及批評、要求或不同意的句子，加一層緩衝。其餘陳述事實的句子則保持直接，不必全篇軟化。",
    "commonTrap": "把 hedging 用在事實陳述上，寫成 \"I think the deadline may possibly be next week\"，令本應清楚的資訊變得含糊。",
    "keywords": [
      "hedging",
      "politeness",
      "tone",
      "complaint",
      "Paper 2"
    ],
    "relatedTopics": [
      "寫作手法"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "en-reg-letter",
    "subject": "english",
    "topic": "Letter and email conventions",
    "subTopic": "開首與結尾的配對",
    "difficulty": "basic",
    "source": "syllabus",
    "concept": "正式書信的稱呼與結尾必須配對：Dear Sir/Madam 配 Yours faithfully，Dear Mr Chan 配 Yours sincerely。配錯是格式問題，與內容無關。",
    "example": "不知道收件人姓名時用 Dear Sir/Madam；知道姓名則用 Dear Ms Wong，結尾相應改為 Yours sincerely。",
    "examTechnique": "寫完後先檢查這一組配對，只需數秒。它與內容互相獨立，即使內容出色，配錯仍然是明顯的失誤。",
    "commonTrap": "把電郵格式套用在書信上，或在正式書信中省略稱呼直接入正文。文體要求甚麼格式，題目通常已經指明。",
    "conceptEn": "In a formal letter, the salutation and the sign-off must match: Dear Sir/Madam pairs with Yours faithfully, and Dear Mr Chan pairs with Yours sincerely. A mismatch is a matter of format, unrelated to content.",
    "exampleEn": "Use Dear Sir/Madam when you do not know the recipient's name; when you do know the name, use Dear Ms Wong, and change the sign-off accordingly to Yours sincerely.",
    "examTechniqueEn": "After writing, check this pairing first; it takes only a few seconds. It is independent of content, so even with excellent content, a mismatched pairing is still an obvious error.",
    "keywords": [
      "letter",
      "email",
      "salutation",
      "Yours faithfully",
      "Yours sincerely",
      "format"
    ],
    "relatedTopics": [
      "文學體裁"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "en-reg-speech",
    "subject": "english",
    "topic": "Speech and proposal openings",
    "subTopic": "口語文體的書面呈現",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "演講稿雖然口語，仍有既定結構：稱呼聽眾、點出場合、預告內容。提案則相反，開首直接說明目的與建議事項。",
    "example": "演講：\"Good morning, fellow students. Today I would like to talk about...\"；提案：\"This proposal outlines three measures to reduce food waste in the canteen.\"",
    "examTechnique": "由題目指定的文體決定開首模式，不要一律用同一句起手。開首錯了文體，閱讀者第一行就察覺。",
    "commonTrap": "把演講稿寫成一篇文章，全篇沒有一句面向聽眾。演講的特徵在於它預設有人正在聽。",
    "keywords": [
      "speech",
      "proposal",
      "opening",
      "text type",
      "Paper 2"
    ],
    "relatedTopics": [
      "文學體裁"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "en-reg-cohesion",
    "subject": "english",
    "topic": "Cohesive devices",
    "subTopic": "連接詞標示的是關係",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "連接詞的作用是標示句子之間的邏輯關係，不是裝飾。用錯的連接詞會令讀者理解成相反的關係。",
    "example": "\"The plan is costly. However, it saves time.\" 是讓步；換成 \"Therefore\" 便變成因果，而原意並非如此。",
    "examTechnique": "每次用連接詞前，先用中文說出兩句之間的關係，再挑對應的英文詞。先定關係後選詞，錯配便大幅減少。",
    "commonTrap": "為顯示詞彙量而在每段開首硬塞 Moreover、Furthermore。連接詞過多會令論述顯得零碎，因為關係被反覆重設。",
    "keywords": [
      "cohesion",
      "linkers",
      "connectives",
      "however",
      "therefore",
      "Paper 2"
    ],
    "relatedTopics": [
      "寫作手法"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "en-reg-overgeneral",
    "subject": "english",
    "topic": "Avoiding overgeneralisation",
    "subTopic": "全稱說法的風險",
    "difficulty": "intermediate",
    "source": "syllabus",
    "concept": "以 all、never、everyone 作出的全稱斷言，只需一個反例便被推翻。改用限定說法既較穩妥，亦顯示考慮周全。",
    "example": "\"All teenagers are addicted to their phones\" 改為 \"Many teenagers find it difficult to put their phones down\"，說服力反而較高。",
    "examTechnique": "重讀時圈出所有全稱字眼，逐個問「有沒有例外」。有例外便改為 many、most、tend to。",
    "commonTrap": "以為強烈語氣等於有力論點。斷言愈絕對，愈容易被讀者在心中找到反例，論述因而變弱。",
    "keywords": [
      "overgeneralisation",
      "qualifiers",
      "argument",
      "writing",
      "Paper 2"
    ],
    "relatedTopics": [
      "寫作手法"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "en-reg-variety",
    "subject": "english",
    "topic": "Sentence variety",
    "subTopic": "長短句的分工",
    "difficulty": "hard",
    "source": "syllabus",
    "concept": "長句適合鋪陳條件與關係，短句適合下結論與造成停頓。變化本身不是目的，配合功能才有效。",
    "example": "\"Although the scheme was launched with considerable publicity and initial support from parents, it failed. The reason was simple: nobody asked the students.\"",
    "examTechnique": "在每段的結論句刻意用短句，其餘句子按內容需要延展。這樣的變化有理由，比隨機長短更自然。",
    "commonTrap": "為求變化而把短句無故拉長，加入大量修飾語卻沒有新增資訊，令讀者要花力氣才找到主幹。",
    "keywords": [
      "sentence variety",
      "syntax",
      "style",
      "writing",
      "Paper 2"
    ],
    "relatedTopics": [
      "寫作手法"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  },
  {
    "id": "en-reg-mixed",
    "subject": "english",
    "topic": "Mixed register",
    "subTopic": "同一篇內語域跳動",
    "difficulty": "hard",
    "source": "syllabus",
    "concept": "語域不一致比整體偏非正式更易察覺。讀者會在跳動處停頓，因為那一句顯示作者沒有固定標準。",
    "example": "正式報告中忽然出現 \"and that's basically it\"，或非正式電郵中忽然出現 \"pursuant to the aforementioned\"，兩者同樣突兀。",
    "examTechnique": "定稿前只讀一次，專門找「與全篇不同調」的句子，其餘一概不改。單一目標的檢查最有效率。",
    "commonTrap": "把口語表達直接搬進正式文體，例如 \"a lot of\"、\"kind of\"、\"stuff like that\"。這些在對話中自然，在書面正式文體中則不然。",
    "keywords": [
      "register",
      "consistency",
      "tone",
      "proofreading",
      "Paper 2"
    ],
    "relatedTopics": [
      "寫作手法"
    ],
    "reviewer": "Yuna",
    "reviewedAt": "2026-08-27"
  }
]
