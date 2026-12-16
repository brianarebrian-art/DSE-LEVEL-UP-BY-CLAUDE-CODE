// 題數千分位統一格式（2026-12-16 表格規則審計）：
// 首頁總數一向有 1,624 格式，科目卡/課題行/筆記係裸數字，
// 同一數字兩種寫法掃讀難對位。所有題數顯示經呢度，
// 數字本身唔改，唔扮假數。
export function formatCount(n: number): string {
  return n.toLocaleString('en-HK')
}
