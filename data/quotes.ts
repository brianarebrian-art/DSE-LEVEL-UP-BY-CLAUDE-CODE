// 呼吸空間金句：池田大作先生送俾青年（50句，2026-12-15 Ho批准上線）
// 全部核實自 daisakuikeda.org；英文為官方原句（第8句官方中文，英文為譯文），
// 中文為顯示譯文（第8句除外）。署名「池田大作先生／Daisaku Ikeda」加出處。
// 唔宣教、唔保證成績；本站唔係創價學會官方網站，任何背景學生都歡迎。

export interface Quote {
  id: number
  zh: string
  en: string
  source: string
}

// 首次顯示優先（放榜前）：第 1、3、4、6、44、47 句（id）
export const priorityQuoteIds = [1, 3, 4, 6, 44, 47]

export const quotes: Quote[] = [
  { id: 1, zh: "唔好因一時現象絕望或焦急。人生好長，你嘅未來仍然喺前面。", en: "Do not despair or grow impatient over transient phenomena. Life is long... your whole future still lies ahead of you.", source: "Discussions on Youth" },
  { id: 2, zh: "青年時期冇嘢係無法挽回。最可惜嘅，係因怕失敗而放棄自己。", en: "Nothing is irredeemable in youth... the worst mistake... is to give up on yourself... for fear of failure.", source: "Discussions on Youth" },
  { id: 3, zh: "學校俾人嘅標籤，長遠唔係最重要。堅韌同堅持做到底，先係人生真正資產。", en: "Labels placed on people in school... are not of great importance in the long run... resilience and the persistent effort to follow through... become real assets in life.", source: "Discussions on Youth" },
  { id: 4, zh: "無論寒冬幾長，冬天終會變成春天。只要抱住希望，春天一定會嚟。", en: "winter always turns to spring... As long as we hold on to hope, spring is sure to come.", source: "Discussions on Youth" },
  { id: 5, zh: "唔好因一兩次失敗就灰心。人生係長途，青年要帶住勇氣向前。", en: "To lose heart just because of one or two failures is shortsighted indeed. Life is a long journey... Youth should go forward with courage...", source: "Ikeda Daisaku Zenshu, Vol. 18" },
  { id: 6, zh: "無論昨日發生咩事，今日都係充滿新可能嘅一日。", en: "No matter what may have happened yesterday, a new day of fresh possibility dawns.", source: "Essay series, “Our Brilliant Path to Victory,” Seikyo Shimbun, Jan. 20, 2011" },
  { id: 7, zh: "有生命，就有希望。", en: "Where there’s life, there’s hope.", source: "Essay series, “Life Is Wonderful,” Seikyo Shimbun, Apr. 7, 2002" },
  { id: 8, zh: "青年是『可能性』的別名。", en: "Youth is another name for possibility.", source: "《集青年之力，創希望黎明》，2017 年 SGI 日紀念和平倡言" },
  { id: 9, zh: "挑戰自己做一件事，係咩都好。", en: "Challenge yourself in something—it doesn’t matter what.", source: "Discussions on Youth" },
  { id: 10, zh: "我相信，青年可以持續一生。", en: "I believe youth can last a lifetime.", source: "Essay, “Realizing the potential of an aging society,” in Embracing the Future" },
  { id: 11, zh: "覺得自己被需要，又為需要自己嘅人努力，人就會保持年輕有力。", en: "Individuals who feel needed and strive on behalf of others who need them remain youthful and energetic.", source: "Essay, “Realizing the potential of an aging society,” in Embracing the Future" },
  { id: 12, zh: "失去生活熱情嗰刻，人生就失去活力。", en: "Life loses its dynamism from the moment we lose the passion with which to live it.", source: "Speech at National Representatives Conference, Tokyo, Feb. 23, 2006" },
  { id: 13, zh: "青年真正嘅意義，同實際年齡無關。", en: "The real meaning of youth has nothing to do with physical age.", source: "Ikeda Daisaku Zenshu, Vol. 107" },
  { id: 14, zh: "年輕唔係由年齡決定。有希望嘅人，永遠年輕。", en: "Youthfulness is not determined by age... One who possesses hope is forever young.", source: "Speech at Women’s Division Leaders Conference, Tokyo, Nov. 24, 2007" },
  { id: 15, zh: "努力同辛勤，會搭起連接夢想同現實嘅橋。", en: "Effort and hard work construct the bridge that connects your dreams to reality.", source: "Discussions on Youth" },
  { id: 16, zh: "希望係信心。希望係決心。希望係勇氣。", en: "Hope is confidence. Hope is determination. Hope is courage.", source: "Speech at Headquarters Leaders Meeting, Tokyo, Feb. 24, 1996" },
  { id: 17, zh: "希望係生命力嘅源泉。", en: "Hope is the wellspring of life force.", source: "Discussions on Health" },
  { id: 18, zh: "希望係人生最大寶藏。冇希望，就創造希望。", en: "Hope is life’s greatest treasure... If you have no hope, create some.", source: "Speech at New Year’s Gongyo Meeting, Tokyo, Jan. 2, 2001" },
  { id: 19, zh: "生命力係相信未來嘅力量，係令希望活下去嘅堅強。", en: "Life force is the power to believe in the future, the strength to keep hope alive.", source: "Ikeda Daisaku Meigen 100 sen" },
  { id: 20, zh: "勇氣令人生燦爛，好似一件偉大藝術品。", en: "Courage is the force that makes our lives brilliant, like a great work of art.", source: "Ikeda Daisaku Zenshu, Vol. 134" },
  { id: 21, zh: "勇氣係創造歷史嘅最終力量。", en: "Courage is the ultimate force that creates history.", source: "Speech at Soka University and Soka Women's College Entrance Ceremony, Tokyo, Apr. 2, 2007" },
  { id: 22, zh: "最重要嘅時刻，要有勇氣清楚講出應該講嘅話。", en: "It’s important to have the courage to clearly say what needs to be said when it matters most.", source: "The New Human Revolution, Vol. 20, “Bridge Building” chapter" },
  { id: 23, zh: "小事都重要。看似微小嘅勇氣，仍然係勇氣。重要係願意向前行一步。", en: "Small things matter... The important thing is to be willing to take a step forward.", source: "Discussions on Youth" },
  { id: 24, zh: "逃避唔鍾意嘅事會帶來痛苦。面對同挑戰，反而令人生豐富。", en: "Running away from things you find unpleasant causes suffering. But facing and challenging such situations will enrich your life.", source: "Discussions on Youth" },
  { id: 25, zh: "耐性本身就係大挑戰，常常係突破僵局嘅鑰匙。", en: "Patience is, in and of itself, a great challenge and it often holds the key to breaking through a seeming impasse.", source: "Message to Soka University and Soka Women's College Graduation Ceremony, Tokyo, Mar. 21, 1996" },
  { id: 26, zh: "人生每次困難同逆境，都係令自己變強嘅機會。", en: "Every hardship and adversity we face in life is an opportunity to strengthen ourselves.", source: "Ikeda Daisaku Zenshu, Vol. 138" },
  { id: 27, zh: "人唔係被逆境打敗。人係被自己打敗，被放棄同捨棄信念打敗。", en: "Human beings aren’t defeated by adversity. They are defeated by themselves, by giving up and abandoning their own convictions.", source: "The New Human Revolution, Vol. 13, “Shining Citadel” chapter" },
  { id: 28, zh: "一日一日，穩穩向前，一步一步，用盡全力。小行動累積，會成就歷史性勝利。", en: "Day after day, steadily press ahead, one step at a time, with all your strength.", source: "The New Human Revolution, Vol. 30, “Bells of Dawn” chapter" },
  { id: 29, zh: "今日輸，明日贏。不停奮鬥，就有勝利者嘅心。", en: "If you lose today, win tomorrow! To struggle without cease is to possess the heart of a victor.", source: "“Days of Value,” Journey of Life: Selected Poems of Daisaku Ikeda" },
  { id: 30, zh: "就算事情唔如預期，都唔好灰心放棄。帶住積極精神前進嘅人，最終會贏。", en: "Even if things don’t unfold the way you expected, don’t be disheartened or give up.", source: "Speech at Soka Junior and Senior High Schools Graduation Ceremony, Tokyo, Mar. 16, 2009" },
  { id: 31, zh: "相信人，相信人有未被發現嘅豐富質素，再將佢引發出嚟，呢個就係教育嘅精神。", en: "Believing in people, believing in some rich undiscovered quality and drawing it out―that is the vigorous spirit of education.", source: "Dialogue with Drs. David Norton and Dayle M. Bethel, Seikyo Shimbun, Aug. 17, 1990" },
  { id: 32, zh: "一生認真學習同挑戰自己，係人類創造正面價值最確實嘅路。", en: "Earnestly studying and challenging ourselves throughout our lives is humanity’s surest path to the creation of positive value.", source: "The New Human Revolution, Vol. 19, “Song of Triumph” chapter" },
  { id: 33, zh: "教育令人自由。知識同知性嘅世界，係所有人相遇對話嘅地方。", en: "Education makes us free. The world of knowledge and of the intellect is where all people can meet and converse.", source: "Lecture at Rajiv Gandhi Institute for Contemporary Studies, New Delhi, Oct. 21, 1997" },
  { id: 34, zh: "教育要啟發信心：每個人都有力量同責任，帶嚟正面改變。", en: "Education must inspire the faith that each of us has both the power and the responsibility to effect positive change on a global scale.", source: "2002 Proposal for Sustainability" },
  { id: 35, zh: "只要堅持自我提升，任何地方都可以係學習之地。", en: "For people with an unflagging commitment to self-improvement, anywhere can be a place of learning.", source: "The New Human Revolution, Vol. 30, “Vow” chapter" },
  { id: 36, zh: "只有知識，唔會產生智慧。將知識變成智慧，需要心嘅投入。", en: "Knowledge alone does not produce wisdom. Transforming knowledge into wisdom requires input from the heart.", source: "Ikeda Daisaku Zenshu, Vol. 122" },
  { id: 37, zh: "人係由人塑造。冇真誠嘅生命交流同啟發，就冇真正教育。", en: "People are shaped by people. There is no genuine education without earnest life-to-life interaction and inspiration.", source: "Ikeda Daisaku Zenshu, Vol. 130" },
  { id: 38, zh: "教育根本任務，係確保知識用嚟促進人類幸福同和平。", en: "The fundamental task of education must be to ensure that knowledge serves to further the cause of human happiness and peace.", source: "Lecture at Teachers College, Columbia University, New York, Jun. 13, 1996" },
  { id: 39, zh: "教育嘅心，係師生一齊學習，老師引發學生潛能，令學生最終超越老師。", en: "The heart of education exists in the process of teacher and pupil learning together...", source: "Speech at SGI-USA and Kansai Joint General Meeting, Santa Monica, Jan. 27, 1993" },
  { id: 40, zh: "受過教育嘅人，崇高使命係以看得見同看不見嘅方式，服務未有呢個機會嘅人。", en: "The proud mission of those who have been able to receive education must be to serve... those who have not had this opportunity.", source: "Lecture at Teachers College, Columbia University, New York, Jun. 13, 1996" },
  { id: 41, zh: "微笑唔只係幸福嘅結果，也可以係幸福嘅原因。", en: "A smile is not only the result of happiness but can also be the cause of happiness.", source: "Words of Encouragement for Women—365 Days" },
  { id: 42, zh: "真正幸福喺勇氣入面搵到。勇氣係通往幸福嘅門。", en: "Genuine happiness is found in courage. Courage is the gateway to happiness.", source: "Ikeda Daisaku Zenshu, Vol. 136" },
  { id: 43, zh: "幸福唔係孤立存在，亦唔跟單一模式。幸福喺人與人關係入面呼吸同生活。", en: "Happiness is something that breathes and lives in the relationships between people.", source: "Ikeda Daisaku Zenshu, Vol. 20" },
  { id: 44, zh: "幸福喺你自己生命入面，喺一瞬間入面。你自己最尊貴。唔使羨慕人，唔使嚮往遠方。", en: "Happiness lies within your own life, within a single moment. You yourself are the most noble and precious.", source: "Speech at Youth Division General Meeting, Tokyo, Dec. 13, 1992" },
  { id: 45, zh: "真正幸福，係鍛鍊出無論環境幾艱難都唔被打敗嘅堅強精神。", en: "True happiness means forging a strong spirit that is undefeated, no matter how trying our circumstances.", source: "The New Human Revolution, Vol. 19, “Rainbow of Hope” chapter" },
  { id: 46, zh: "用自己方式繼續向前，就算只係一兩步。", en: "Keep moving forward, even one or two steps, in your own way.", source: "Discussions on Youth" },
  { id: 47, zh: "人生係多項目比賽。一個項目輸，另一個項目可以贏。關鍵係永不放棄。", en: "Life is a multi-event competition. Even if you lose in one event, you can still win in another... The key is to never give up.", source: "Ikeda Daisaku Zenshu, Vol. 64" },
  { id: 48, zh: "唔使同人比較。揀自己目標，用自己獨特方式向前。", en: "There is no need to compare ourselves to others. We should choose our own goal and move forward... in our own distinct way.", source: "Ikeda Daisaku Zenshu, Vol. 61" },
  { id: 49, zh: "唔好等將來某日先活得充實。要而家就活得充實。", en: "Unless we live fully, not “sometime” in the future, but right now, true fulfillment in life will forever elude us.", source: "Speech at Chubu and Hokuriku Representatives Conference, Aichi, May 18, 1995" },
  { id: 50, zh: "真正覺醒到自己生命如寶石般尊貴嘅人，先可以真正尊重別人身上同一份寶藏。", en: "A person fully awakened to the jewel-like dignity of their own life is capable of truly respecting that same treasure in others.", source: "Essay, “Planting seeds of hope in Japan’s youth,” in Embracing the Future" },
]
