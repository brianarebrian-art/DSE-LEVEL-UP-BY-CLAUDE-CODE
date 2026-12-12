// 表格題格式 tests（WP-024F §4）：容差、括號負數、千分位、follow-through、
// 文字 accept／自評、toPublicTable 答案鍵剔除、金額顯示。
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { TableSpec } from '../../data/questions/types.ts'
import {
  formatMoneyDisplay,
  gradeNumericCell,
  gradeTable,
  gradeTextCell,
  parseNumericInput,
  toPublicTable,
} from '../practice/cellGrading.ts'
import { TABLE_FIXTURE_EN, TABLE_FIXTURE_ZH } from '../practice/tableFixture.ts'

describe('parseNumericInput', () => {
  it('接受千分位、貨幣符號、百分號同空格', () => {
    assert.equal(parseNumericInput('1,234,567'), 1234567)
    assert.equal(parseNumericInput('$1,234'), 1234)
    assert.equal(parseNumericInput(' 12.5% '), 12.5)
    assert.equal(parseNumericInput('+42'), 42)
    assert.equal(parseNumericInput('.5'), 0.5)
  })

  it('接受負號同會計括號兩種負數寫法', () => {
    assert.equal(parseNumericInput('-123'), -123)
    assert.equal(parseNumericInput('(123)'), -123)
    assert.equal(parseNumericInput('($1,234)'), -1234)
    assert.equal(parseNumericInput('$(1,234)'), -1234)
  })

  it('接受全形數字、括號同逗號', () => {
    assert.equal(parseNumericInput('１２３'), 123)
    assert.equal(parseNumericInput('（１，２３４）'), -1234)
    assert.equal(parseNumericInput('－５６'), -56)
  })

  it('空白同非數字回 null', () => {
    assert.equal(parseNumericInput(''), null)
    assert.equal(parseNumericInput('   '), null)
    assert.equal(parseNumericInput(null), null)
    assert.equal(parseNumericInput(undefined), null)
    assert.equal(parseNumericInput('abc'), null)
    assert.equal(parseNumericInput('12a'), null)
    assert.equal(parseNumericInput('1.2.3'), null)
    assert.equal(parseNumericInput('--1'), null)
    assert.equal(parseNumericInput('()'), null)
    assert.equal(parseNumericInput('1,2,3'), null)
  })
})

describe('gradeNumericCell 容差', () => {
  it('money 零容差：差 1 都錯', () => {
    assert.equal(gradeNumericCell('820,000', 820000, 'money').status, 'correct')
    assert.equal(gradeNumericCell('820001', 820000, 'money').status, 'wrong')
    assert.equal(gradeNumericCell('(30,000)', -30000, 'money').status, 'correct')
  })

  it('ratio 容差 0.01、percent 容差 0.1（百分點）', () => {
    assert.equal(gradeNumericCell('1.01', 1.0, 'ratio').status, 'correct')
    assert.equal(gradeNumericCell('1.02', 1.0, 'ratio').status, 'wrong')
    assert.equal(gradeNumericCell('12.6%', 12.5, 'percent').status, 'correct')
    assert.equal(gradeNumericCell('12.7%', 12.5, 'percent').status, 'wrong')
  })

  it('tolerance 物件可覆寫缺省容差', () => {
    assert.equal(gradeNumericCell('1005', 1000, 'money', { money: 10 }).status, 'correct')
    assert.equal(gradeNumericCell('1011', 1000, 'money', { money: 10 }).status, 'wrong')
    // 覆寫只影響指定 kind，其他 kind 用返缺省。
    assert.equal(gradeNumericCell('1.05', 1.0, 'ratio', { money: 10 }).status, 'wrong')
  })

  it('空白回 blank、非數字回 wrong，分數欄位正確', () => {
    assert.deepEqual(gradeNumericCell('', 100, 'money', undefined, 2), {
      status: 'blank',
      marksAwarded: 0,
      marks: 2,
      parsed: null,
    })
    const wrong = gradeNumericCell('唔知', 100, 'money', undefined, 2)
    assert.equal(wrong.status, 'wrong')
    assert.equal(wrong.marksAwarded, 0)
    const right = gradeNumericCell('100', 100, 'money', undefined, 2)
    assert.equal(right.marksAwarded, 2)
  })
})

describe('gradeTextCell', () => {
  it('正規化後中 accept 同義詞俾全分', () => {
    assert.equal(gradeTextCell('毛利潤', ['毛利', '毛利潤']).status, 'correct')
    assert.equal(gradeTextCell('  Gross   Profit。', ['gross profit']).status, 'correct')
    assert.equal(gradeTextCell('Ｇｒｏｓｓ　ｐｒｏｆｉｔ', ['Gross profit']).status, 'correct')
    assert.equal(gradeTextCell('毛利', ['毛利'], 2).marksAwarded, 2)
  })

  it('唔中回 self（待自評，唔判錯）；空白回 blank', () => {
    const self = gradeTextCell('營業利潤', ['毛利', '毛利潤'], 2)
    assert.equal(self.status, 'self')
    assert.equal(self.marksAwarded, 0)
    assert.equal(self.marks, 2)
    assert.equal(gradeTextCell('  ', ['毛利']).status, 'blank')
  })
})

const correctInputs: Record<string, string> = {
  'sales_returns:amount': '(30,000)',
  'turnover:amount': '820,000',
  'purchases:amount': '480000',
  'cost_of_sales:amount': '510,000',
  'gross_profit:item': '毛利潤',
  'gross_profit:amount': '310000',
  'wages:amount': '$84,000',
  'net_profit:amount': '110,000',
}

describe('gradeTable（fixture）', () => {
  it('全對：9 分全取，無待自評', () => {
    const grade = gradeTable(TABLE_FIXTURE_ZH.table, correctInputs)
    assert.equal(grade.totalMarks, 9)
    assert.equal(grade.awardedMarks, 9)
    assert.equal(grade.selfMarkMarks, 0)
    assert.ok(grade.cells.every((c) => c.status === 'correct'))
  })

  it('follow-through：上文錯但合計跟自己數字啱，合計照俾分', () => {
    // 購貨填錯 400,000（標準 480,000）；銷售成本跟自己數字
    // 120,000 + 400,000 − 90,000 = 430,000，毛利再跟
    // 820,000 − 430,000 = 390,000，淨利跟 390,000 − 96,000 − 84,000 − 20,000
    // = 190,000。三個合計都應 follow-through 俾分，只扣購貨嗰 1 分。
    const grade = gradeTable(TABLE_FIXTURE_ZH.table, {
      ...correctInputs,
      'purchases:amount': '400,000',
      'cost_of_sales:amount': '430,000',
      'gross_profit:amount': '390,000',
      'net_profit:amount': '190,000',
    })
    const byKey = new Map(grade.cells.map((c) => [`${c.rowKey}:${c.colKey}`, c]))
    assert.equal(byKey.get('purchases:amount')?.status, 'wrong')
    for (const key of ['cost_of_sales:amount', 'gross_profit:amount', 'net_profit:amount']) {
      assert.equal(byKey.get(key)?.status, 'correct', key)
      assert.equal(byKey.get(key)?.followThroughApplied, true, key)
    }
    assert.equal(byKey.get('cost_of_sales:amount')?.expected, 430000)
    assert.equal(byKey.get('net_profit:amount')?.expected, 190000)
    assert.equal(grade.awardedMarks, 8)
  })

  it('follow_through 關閉：合計跟自己錯數字唔俾分', () => {
    const noFollow: TableSpec = { ...TABLE_FIXTURE_ZH.table, follow_through: false }
    const grade = gradeTable(noFollow, {
      ...correctInputs,
      'purchases:amount': '400,000',
      'cost_of_sales:amount': '430,000',
    })
    const costOfSales = grade.cells.find((c) => c.rowKey === 'cost_of_sales')
    assert.equal(costOfSales?.status, 'wrong')
    assert.equal(costOfSales?.followThroughApplied, false)
    assert.equal(costOfSales?.expected, undefined)
  })

  it('上文空白時唔將空白當 0 跟隨，改同標準答案比', () => {
    const grade = gradeTable(TABLE_FIXTURE_ZH.table, {
      ...correctInputs,
      'purchases:amount': '',
      // 標準銷售成本 510,000：空白唔當 0，所以呢格照標準答案判啱。
      'cost_of_sales:amount': '510,000',
    })
    const costOfSales = grade.cells.find((c) => c.rowKey === 'cost_of_sales')
    assert.equal(costOfSales?.status, 'correct')
    assert.equal(costOfSales?.followThroughApplied, false)
  })

  it('文字格唔中 accept：selfMarkMarks 累計待自評分', () => {
    const grade = gradeTable(TABLE_FIXTURE_ZH.table, {
      ...correctInputs,
      'gross_profit:item': '營業利潤',
    })
    assert.equal(grade.selfMarkMarks, 1)
    assert.equal(grade.awardedMarks, 8)
    assert.equal(grade.totalMarks, 9)
  })

  it('無 formula 時 fallback：同欄上方至上一個 total 為止相加', () => {
    const table: TableSpec = {
      title: 'fallback 示範',
      columns: [
        { key: 'item', label: '項目', kind: 'label' },
        { key: 'amount', label: '金額', kind: 'money' },
      ],
      rows: [
        { key: 'a', cells: { item: { given: '甲' }, amount: { given: 100 } } },
        { key: 'b', cells: { item: { given: '乙' }, amount: { answer: 200, marks: 1 } } },
        // 小計無 formula：fallback 100 + 學生乙值。
        { key: 'subtotal', cells: { item: { given: '小計' }, amount: { answer: 300, marks: 1, total: true } } },
        { key: 'c', cells: { item: { given: '丙' }, amount: { given: 50 } } },
        // 第二個小計只加丙（至上一個 total 為止），唔加甲乙。
        { key: 'subtotal2', cells: { item: { given: '小計二' }, amount: { answer: 50, marks: 1, total: true } } },
      ],
      follow_through: true,
    }
    const grade = gradeTable(table, {
      'b:amount': '250',
      'subtotal:amount': '350',
      'subtotal2:amount': '50',
    })
    const byKey = new Map(grade.cells.map((c) => [c.rowKey, c]))
    assert.equal(byKey.get('b')?.status, 'wrong')
    assert.equal(byKey.get('subtotal')?.status, 'correct')
    assert.equal(byKey.get('subtotal')?.expected, 350)
    assert.equal(byKey.get('subtotal2')?.status, 'correct')
    assert.equal(byKey.get('subtotal2')?.expected, 50)
  })
})

describe('toPublicTable', () => {
  it('剔除所有答案鍵，JSON 唔含答案值同 accept 內容', () => {
    const publicTable = toPublicTable(TABLE_FIXTURE_ZH.table)
    const json = JSON.stringify(publicTable)
    // 答案值（given 值 850000／120000／90000／96000／20000 可以出現）。
    for (const leaked of ['820000', '480000', '510000', '310000', '84000', '110000', '-30000']) {
      assert.equal(json.includes(leaked), false, `leaked ${leaked}`)
    }
    assert.equal(json.includes('毛利潤'), false)
    assert.equal(json.includes('"answer"'), false)
    assert.equal(json.includes('answer_text'), false)
    assert.equal(json.includes('"accept"'), false)
    assert.equal(json.includes('formula'), false)
  })

  it('保留 given／marks／total，並加 input 提示', () => {
    const publicTable = toPublicTable(TABLE_FIXTURE_ZH.table)
    const row = (key: string) => publicTable.rows.find((r) => r.key === key)
    assert.equal(row('sales')?.cells.amount.given, 850000)
    assert.equal(row('sales')?.cells.amount.input, undefined)
    assert.equal(row('purchases')?.cells.amount.input, 'number')
    assert.equal(row('purchases')?.cells.amount.marks, 1)
    assert.equal(row('gross_profit')?.cells.item.input, 'text')
    assert.equal(row('net_profit')?.cells.amount.total, true)
    assert.equal(row('net_profit')?.cells.amount.marks, 2)
    assert.equal(publicTable.follow_through, true)
    assert.deepEqual(publicTable.tolerance, { money: 0 })
  })

  it('深拷貝：改學生版唔影響原表', () => {
    const publicTable = toPublicTable(TABLE_FIXTURE_ZH.table)
    publicTable.rows[0].cells.amount.given = 1
    publicTable.columns[0].label = '改咗'
    assert.equal(TABLE_FIXTURE_ZH.table.rows[0].cells.amount.given, 850000)
    assert.equal(TABLE_FIXTURE_ZH.table.columns[0].label, '項目')
  })

  it('英文版 fixture 同樣剔除答案鍵', () => {
    const json = JSON.stringify(toPublicTable(TABLE_FIXTURE_EN.table))
    assert.equal(json.includes('Gross profit'), false)
    assert.equal(json.includes('110000'), false)
  })
})

describe('formatMoneyDisplay', () => {
  it('千分位、負數括號、小數兩位', () => {
    assert.equal(formatMoneyDisplay(1234567), '1,234,567')
    assert.equal(formatMoneyDisplay(-1234), '(1,234)')
    assert.equal(formatMoneyDisplay(0), '0')
    assert.equal(formatMoneyDisplay(-0), '0')
    assert.equal(formatMoneyDisplay(1234.5), '1,234.50')
    assert.equal(formatMoneyDisplay(-1234.567), '(1,234.57)')
    assert.equal(formatMoneyDisplay(820000), '820,000')
  })
})
