// 配對／填空／真假示範題 fixture（原創內容，2026-12-12）。
// 只喺 code 入面做格式樣本同 tests 用，production 題庫（Supabase），
// 學生喺網站唔會見到呢三題。正式題目生產另行開線，入庫形狀跟呢度：
// data.format + data.matching／cloze／trueFalse（中文行）／英文行同構，
// key／marks／correct 相同，只譯文字。

import type { ClozeSpec, MatchingSpec, TrueFalseSpec} from '../../data/questions/types.ts'

/** 配對示範：4 項配 6 個選項（2 個干擾項），每項 1 分，共 4 分。 */
export const MATCHING_FIXTURE_ZH: MatchingSpec = {
title: '示範：將以下實驗儀器與其主要用途配對',
leftLabel: '儀器',
rightLabel: '主要用途',
items: [
{ key: 'burette', text: '滴定管', correct: 'titration', marks: 1},
{ key: 'pipette', text: '移液管', correct: 'fixed_volume', marks: 1},
{ key: 'condenser', text: '冷凝器', correct: 'condense_vapour', marks: 1},
{ key: 'thermometer', text: '溫度計', correct: 'measure_temperature', marks: 1},
],
options: [
{ key: 'measure_temperature', text: '量度溫度'},
{ key: 'weigh_mass', text: '量度質量（干擾項）'},
{ key: 'titration', text: '逐滴加入溶液進行滴定'},
{ key: 'condense_vapour', text: '將蒸氣冷凝成液體'},
{ key: 'filter_solid', text: '過濾不溶性固體（干擾項）'},
{ key: 'fixed_volume', text: '準確移取固定體積溶液'},
],
}

export const MATCHING_FIXTURE_EN: MatchingSpec = {
title: 'Demo: match each piece of apparatus with its main use',
leftLabel: 'Apparatus',
rightLabel: 'Main use',
items: [
{ key: 'burette', text: 'Burette', correct: 'titration', marks: 1},
{ key: 'pipette', text: 'Pipette', correct: 'fixed_volume', marks: 1},
{ key: 'condenser', text: 'Condenser', correct: 'condense_vapour', marks: 1},
{ key: 'thermometer', text: 'Thermometer', correct: 'measure_temperature', marks: 1},
],
options: [
{ key: 'measure_temperature', text: 'Measuring temperature'},
{ key: 'weigh_mass', text: 'Measuring mass (distractor)'},
{ key: 'titration', text: 'Adding solution drop by drop in a titration'},
{ key: 'condense_vapour', text: 'Condensing vapour into liquid'},
{ key: 'filter_solid', text: 'Filtering an insoluble solid (distractor)'},
{ key: 'fixed_volume', text: 'Transferring a fixed volume of solution accurately'},
],
}

/** 填空示範：3 格，每格 1 分，共 3 分。accept 列同義寫法。 */
export const CLOZE_FIXTURE_ZH: ClozeSpec = {
title: '示範：完成以下有關光合作用的句子',
text: '植物進行光合作用時，吸收空氣中的{{gas_in}}，並釋放{{gas_out}}；反應所需的能量來自{{energy}}。',
blanks: [
{ key: 'gas_in', accept: ['二氧化碳', 'CO2', 'CO₂'], answer_text: '二氧化碳', marks: 1},
{ key: 'gas_out', accept: ['氧氣', '氧', 'O2', 'O₂'], answer_text: '氧氣', marks: 1},
{ key: 'energy', accept: ['陽光', '光能', '太陽光'], answer_text: '陽光', marks: 1},
],
}

export const CLOZE_FIXTURE_EN: ClozeSpec = {
title: 'Demo: complete the sentences about photosynthesis',
text: 'During photosynthesis, plants absorb {{gas_in}} from the air and release {{gas_out}}; the energy for the reaction comes from {{energy}}.',
blanks: [
{
key: 'gas_in',
accept: ['carbon dioxide', 'CO2', 'CO₂'],
answer_text: 'carbon dioxide',
marks: 1,
},
{ key: 'gas_out', accept: ['oxygen', 'O2', 'O₂'], answer_text: 'oxygen', marks: 1},
{
key: 'energy',
accept: ['sunlight', 'light energy', 'light'],
answer_text: 'sunlight',
marks: 1,
},
],
}

/**
* 真假示範：4 句（2 真 2 假），每句 1 分；要求改正，假句改正各 1 分，
* 共 6 分。改正 accept 列關鍵寫法，唔中交學生自評。
*/
export const TRUE_FALSE_FIXTURE_ZH: TrueFalseSpec = {
title: '示範：判斷以下各句真假，假句須寫出改正',
requireCorrection: true,
correctionMarks: 1,
statements: [
{ key: 's1', text: '水在標準大氣壓下於 100°C 沸騰。', correct: true, marks: 1},
{
key: 's2',
text: '所有金屬在室溫下都是固體。',
correct: false,
marks: 1,
correction: {
accept: ['汞在室溫下是液體', '水銀在室溫下是液體', '汞是液體', '水銀是液體'],
answer_text: '汞（水銀）在室溫下是液體。',
},
},
{ key: 's3', text: '植物的光合作用需要葉綠素吸收光能。', correct: true, marks: 1},
{
key: 's4',
text: '聲音在真空中傳播得最快。',
correct: false,
marks: 1,
correction: {
accept: ['聲音不能在真空中傳播', '聲音在真空中不能傳播', '真空不能傳聲'],
answer_text: '聲音不能在真空中傳播，需要介質。',
},
},
],
}

export const TRUE_FALSE_FIXTURE_EN: TrueFalseSpec = {
title: 'Demo: decide whether each statement is true or false; correct the false ones',
requireCorrection: true,
correctionMarks: 1,
statements: [
{ key: 's1', text: 'Water boils at 100°C at standard atmospheric pressure.', correct: true, marks: 1},
{
key: 's2',
text: 'All metals are solids at room temperature.',
correct: false,
marks: 1,
correction: {
accept: ['mercury is a liquid at room temperature', 'mercury is liquid'],
answer_text: 'Mercury is a liquid at room temperature.',
},
},
{
key: 's3',
text: 'Photosynthesis in plants needs chlorophyll to absorb light energy.',
correct: true,
marks: 1,
},
{
key: 's4',
text: 'Sound travels fastest in a vacuum.',
correct: false,
marks: 1,
correction: {
accept: ['sound cannot travel through a vacuum', 'sound needs a medium'],
answer_text: 'Sound cannot travel through a vacuum; it needs a medium.',
},
},
],
}
