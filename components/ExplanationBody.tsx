'use client'

import MathText from '@/components/MathText'
import { isGenericWritingGuide } from '@/lib/genericWritingGuide'
import { useLocale } from '@/lib/i18n'

/** 解析內文開頭自帶標題（「解析：」「解題思路：」「參考答案：」等）時剔走，
 * 避免同解析區本身嘅標題／摺疊掣重複出兩次。只剔開頭 exact 標題＋冒號／換行，
 * 剔完冇內容就原樣保留，唔會食走正文。 */
export function stripRedundantHeading(text: string): string {
  const stripped = text.replace(
    /^\s*(?:#{1,6}\s*)?(?:\*\*)?(?:解析|詳解|解題思路|正解思路|參考答案|評分準則(?:\s*\/\s*步驟分)?|步驟分|Explanation|Reasoning|Reference answer|Model answer|Marking scheme(?:\s*\/\s*step marks)?)(?:\*\*)?\s*(?:[:：]\s*|\n\s*)/i,
    '',
  )
  return stripped.trim() ? stripped : text
}

// When the stored explanation is the shared writing boilerplate, show that fact
// instead of the paragraph. The paragraph mentions calculation steps and what
// markers reward, which reads as a mark scheme for this item. It is not.
export default function ExplanationBody({ text }: { text: string }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  if (isGenericWritingGuide(text)) {
    return (
      <p>
        {en
          ? 'This note is reused across questions. It is not a mark scheme for this question, and it was not written for this item. Compare your own working with the reference answer.'
          : '呢段係各題共用嘅自評方向，唔係呢題嘅評卷參考，亦冇逐題核對過。請對照參考答案自己判斷。'}
      </p>
    )
  }
  return <MathText>{stripRedundantHeading(text)}</MathText>
}
