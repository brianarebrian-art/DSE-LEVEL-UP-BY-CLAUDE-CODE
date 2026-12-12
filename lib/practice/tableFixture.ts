// 表格題示範 fixture（WP-024F §4）—— 俾日後 BAFS 財務會計批次跟格式用。
//
// ⚠️ 呢度嘅公司同數字全部係原創假設、明示示範，，
// 唔可以當真題俾學生。用途：
// 1. 示範 data 物件形態：{ format: 'table', table: TableSpec}；
// 2. 示範 given／answer／total+formula／answer_text+accept 四種格點寫；
// 3. 俾 tests 同前端開發有一個數字自洽嘅真實形狀樣本。
//
// 數字驗算（中英兩版相同）：
// - 營業額 = 850,000 + (−30,000) = 820,000
// - 銷售成本 = 120,000 + 480,000 − 90,000 = 510,000
// - 毛利 = 820,000 − 510,000 = 310,000
// - 淨利 = 310,000 − 96,000 − 84,000 − 20,000 = 110,000
// 總分 9 分：銷售退回 1、營業額 1、購貨 1、銷售成本 1、毛利標籤 1、
// 毛利 1、工資 1、淨利 2。

import type { TableSpec} from '../../data/questions/types.ts'

/** 表格題 data 物件形態：format 標記 + table 規格（答案鍵只留 server）。 */
export interface TableFixtureData {
format: 'table'
table: TableSpec
}

export const TABLE_FIXTURE_ZH: TableFixtureData = {
format: 'table',
table: {
title: '示範（假設數字）：宏圖貿易公司損益表——截至 2026 年 12 月 31 日止年度（港元）',
columns: [
{ key: 'item', label: '項目', kind: 'label'},
{ key: 'amount', label: '金額 $', kind: 'money'},
],
rows: [
{
key: 'sales',
cells: {
item: { given: '銷售收入'},
amount: { given: 850000},
},
},
{
key: 'sales_returns',
cells: {
item: { given: '減：銷售退回'},
amount: { answer: -30000, marks: 1},
},
},
{
key: 'turnover',
cells: {
item: { given: '營業額'},
amount: {
answer: 820000,
marks: 1,
total: true,
formula: {
terms: [
{ row: 'sales', col: 'amount'},
{ row: 'sales_returns', col: 'amount'},
],
},
},
},
},
{
key: 'opening_inventory',
cells: {
item: { given: '期初存貨'},
amount: { given: 120000},
},
},
{
key: 'purchases',
cells: {
item: { given: '加：購貨'},
amount: { answer: 480000, marks: 1},
},
},
{
key: 'closing_inventory',
cells: {
item: { given: '減：期末存貨'},
amount: { given: 90000},
},
},
{
key: 'cost_of_sales',
cells: {
item: { given: '銷售成本'},
amount: {
answer: 510000,
marks: 1,
total: true,
formula: {
terms: [
{ row: 'opening_inventory', col: 'amount'},
{ row: 'purchases', col: 'amount'},
{ row: 'closing_inventory', col: 'amount', sign: -1},
],
},
},
},
},
{
key: 'gross_profit',
cells: {
// 文字格示範：填返正確標籤；accept 收同義寫法，唔中交學生自評。
item: { answer_text: '毛利', accept: ['毛利', '毛利潤'], marks: 1},
amount: {
answer: 310000,
marks: 1,
total: true,
formula: {
terms: [
{ row: 'turnover', col: 'amount'},
{ row: 'cost_of_sales', col: 'amount', sign: -1},
],
},
},
},
},
{
key: 'rent',
cells: {
item: { given: '減：租金'},
amount: { given: 96000},
},
},
{
key: 'wages',
cells: {
item: { given: '減：工資'},
amount: { answer: 84000, marks: 1},
},
},
{
key: 'depreciation',
cells: {
item: { given: '減：折舊'},
amount: { given: 20000},
},
},
{
key: 'net_profit',
cells: {
item: { given: '淨利'},
amount: {
answer: 110000,
marks: 2,
total: true,
formula: {
terms: [
{ row: 'gross_profit', col: 'amount'},
{ row: 'rent', col: 'amount', sign: -1},
{ row: 'wages', col: 'amount', sign: -1},
{ row: 'depreciation', col: 'amount', sign: -1},
],
},
},
},
},
],
tolerance: { money: 0},
follow_through: true,
},
}

export const TABLE_FIXTURE_EN: TableFixtureData = {
format: 'table',
table: {
title:
'Demonstration (hypothetical figures): Grand Plan Trading Company — Income Statement for the year ended 31 December 2026 (HK$)',
columns: [
{ key: 'item', label: 'Item', kind: 'label'},
{ key: 'amount', label: 'Amount $', kind: 'money'},
],
rows: [
{
key: 'sales',
cells: {
item: { given: 'Sales revenue'},
amount: { given: 850000},
},
},
{
key: 'sales_returns',
cells: {
item: { given: 'Less: Sales returns'},
amount: { answer: -30000, marks: 1},
},
},
{
key: 'turnover',
cells: {
item: { given: 'Turnover'},
amount: {
answer: 820000,
marks: 1,
total: true,
formula: {
terms: [
{ row: 'sales', col: 'amount'},
{ row: 'sales_returns', col: 'amount'},
],
},
},
},
},
{
key: 'opening_inventory',
cells: {
item: { given: 'Opening inventory'},
amount: { given: 120000},
},
},
{
key: 'purchases',
cells: {
item: { given: 'Add: Purchases'},
amount: { answer: 480000, marks: 1},
},
},
{
key: 'closing_inventory',
cells: {
item: { given: 'Less: Closing inventory'},
amount: { given: 90000},
},
},
{
key: 'cost_of_sales',
cells: {
item: { given: 'Cost of sales'},
amount: {
answer: 510000,
marks: 1,
total: true,
formula: {
terms: [
{ row: 'opening_inventory', col: 'amount'},
{ row: 'purchases', col: 'amount'},
{ row: 'closing_inventory', col: 'amount', sign: -1},
],
},
},
},
},
{
key: 'gross_profit',
cells: {
item: { answer_text: 'Gross profit', accept: ['Gross profit'], marks: 1},
amount: {
answer: 310000,
marks: 1,
total: true,
formula: {
terms: [
{ row: 'turnover', col: 'amount'},
{ row: 'cost_of_sales', col: 'amount', sign: -1},
],
},
},
},
},
{
key: 'rent',
cells: {
item: { given: 'Less: Rent'},
amount: { given: 96000},
},
},
{
key: 'wages',
cells: {
item: { given: 'Less: Wages'},
amount: { answer: 84000, marks: 1},
},
},
{
key: 'depreciation',
cells: {
item: { given: 'Less: Depreciation'},
amount: { given: 20000},
},
},
{
key: 'net_profit',
cells: {
item: { given: 'Net profit'},
amount: {
answer: 110000,
marks: 2,
total: true,
formula: {
terms: [
{ row: 'gross_profit', col: 'amount'},
{ row: 'rent', col: 'amount', sign: -1},
{ row: 'wages', col: 'amount', sign: -1},
{ row: 'depreciation', col: 'amount', sign: -1},
],
},
},
},
},
],
tolerance: { money: 0},
follow_through: true,
},
}
