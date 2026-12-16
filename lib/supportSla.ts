// D11 支援表單 SLA 單一真相：目標而唔係保證；緊急安全唔好等表單／電郵。
export const SUPPORT_SLA = {
  wrongAnswerWorkingDays: 2,
  otherReportDays: 7,
  contactReplyDays: 7,
  feedbackReviewDays: 7,
} as const
export function supportSlaText(en: boolean): string {
  return en
    ? `Support targets (not guarantees): possible wrong answers checked within ${SUPPORT_SLA.wrongAnswerWorkingDays} working days; other reports and contact email within ${SUPPORT_SLA.contactReplyDays} days. We are two people, so peak periods may take longer. For urgent safety matters, use the hotlines on the transparency page instead of waiting for a form or email.`
    : `支援目標（唔係保證）：懷疑答案錯誤 ${SUPPORT_SLA.wrongAnswerWorkingDays} 個工作天內核查；其他報告同聯絡電郵 ${SUPPORT_SLA.contactReplyDays} 日內處理／回覆。我哋得兩個人，高峰期可能耐啲。緊急安全事項請用透明度頁熱線，唔好等表單或電郵。`
}
