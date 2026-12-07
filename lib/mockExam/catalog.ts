import type Stripe from 'stripe'

export type MockExamProductCode = 'math_core_p2_single' | 'math_package_3' | 'math_package_5' | 'math_package_8'

export interface MockExamProduct {
  code: MockExamProductCode
  name: string
  description: string
  amountHkd: number
  subjectCode: 'MATH_CORE'
  productType: 'single_paper' | 'subject_package'
  paperCode: string | null
  packageCode: string | null
  credits: number
}

export const MOCK_EXAM_PRODUCTS: Readonly<Record<MockExamProductCode, MockExamProduct>> = {
  math_core_p2_single: {
    code: 'math_core_p2_single',
    name: '數學（必修）卷二 MC 模擬卷',
    description: '一份動態模擬試卷；非官方模擬練習。',
    amountHkd: 5800,
    subjectCode: 'MATH_CORE',
    productType: 'single_paper',
    paperCode: 'MATH_CORE_P2',
    packageCode: null,
    credits: 1,
  },
  math_package_3: {
    code: 'math_package_3',
    name: '數學（必修）3 份模擬卷套裝',
    description: '三份數學（必修）動態模擬卷；非官方模擬練習。',
    amountHkd: 15800,
    subjectCode: 'MATH_CORE',
    productType: 'subject_package',
    paperCode: null,
    packageCode: 'MATH_CORE_3',
    credits: 3,
  },
  math_package_5: {
    code: 'math_package_5',
    name: '數學（必修）5 份模擬卷套裝',
    description: '五份數學（必修）動態模擬卷；非官方模擬練習。',
    amountHkd: 24800,
    subjectCode: 'MATH_CORE',
    productType: 'subject_package',
    paperCode: null,
    packageCode: 'MATH_CORE_5',
    credits: 5,
  },
  math_package_8: {
    code: 'math_package_8',
    name: '數學（必修）8 份模擬卷套裝',
    description: '八份數學（必修）動態模擬卷；非官方模擬練習。',
    amountHkd: 36800,
    subjectCode: 'MATH_CORE',
    productType: 'subject_package',
    paperCode: null,
    packageCode: 'MATH_CORE_8',
    credits: 8,
  },
}

export function isConfiguredProductCode(value: unknown): value is MockExamProductCode {
  return typeof value === 'string' && Object.hasOwn(MOCK_EXAM_PRODUCTS, value)
}

export function getProductByCode(value: unknown): MockExamProduct | null {
  return isConfiguredProductCode(value) ? MOCK_EXAM_PRODUCTS[value] : null
}

export function validateCompletedCheckout(session: Stripe.Checkout.Session, product: MockExamProduct): boolean {
  return session.mode === 'payment'
    && session.payment_status === 'paid'
    && session.currency === 'hkd'
    && session.amount_total === product.amountHkd
    && session.metadata?.product_code === product.code
    && session.metadata?.subject_code === product.subjectCode
}
