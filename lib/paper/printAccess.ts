// 列印練習卷存取閘（架構預留）。
//
// 現況：列印練習卷同其他基本功能一樣免費、全開，唔需要登入，
// 學生介面唔會顯示任何收費字眼。
//
// 日後如創辦人決定列印練習卷改為收費，只需要改呢度：
//   1. PRINT_PAPER_ACCESS.mode 改做 'paid'
//   2. canPrintPaper 內按登入用戶嘅權益（entitlement）判斷
//   3. /api/paper/build 已喺出卷前 call canPrintPaper，
//      唔合資格回 402，client 再顯示相應畫面
// 唔好喺其他地方散佈收費判斷，更加唔好未決定就喺文案提收費。

export const PRINT_PAPER_ACCESS = {
  mode: 'free' as 'free' | 'paid',
} as const

export interface PrintPaperUser {
  /** 日後收費模式用：用戶係咪已有列印練習卷權益。免費模式忽略。 */
  hasPrintEntitlement?: boolean
}

export function canPrintPaper(user?: PrintPaperUser | null): boolean {
  if (PRINT_PAPER_ACCESS.mode === 'free') return true
  return user?.hasPrintEntitlement === true
}
