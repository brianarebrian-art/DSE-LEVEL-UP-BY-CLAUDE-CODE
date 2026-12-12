export function subjectDescription(name: string, comingSoon = false): string {
  if (comingSoon) {
    return `DSE Level Up 的${name}頁說明本科課題範圍。${name}練習暫未開放，開放後會喺呢度公佈；現時唔好當本站有${name}練習題。材料並非香港考試及評核局官方試題或評分安排，只供溫習參考。`
  }
  const description = `DSE Level Up 的${name}頁提供按課題選擇原創改寫練習的入口，並說明選擇題與書寫題的不同作答方式。題目與解析只供溫習參考，並非香港考試及評核局官方試題或評分安排，應配合課本、課堂及教師指引使用。公開題庫會持續更新，實際題數及可用題型在開啟頁面後確認，不把未提供的卷別或技能宣稱為已涵蓋。`
  return Array.from(description).length < 150 ? `${description}可隨時選讀。` : description
}

export function notesDescription(name: string): string {
  const description = `DSE Level Up 的${name}知識凝結筆記按課題整理核心概念、必記要點、考試技巧與常見陷阱，可閱讀、列印或儲存為 PDF，再連到相關課題練習。筆記內容與即時公開題庫分開呈現，個人進度按裝置練習紀錄顯示。材料並非香港考試及評核局官方試題或評分安排，只供溫習參考，應配合課本、課堂及教師指引使用。`
  return Array.from(description).length < 150 ? `${description}可隨時選讀。` : description
}

// 創辦人 2026-12-12 確認嘅指定頁 SEO override（增長組草稿，對準查詢詞）。
// 只影響列明嗰頁，其他科目照用上面 template。
export const SUBJECT_METADATA_OVERRIDES: Record<string, { title: string; description: string }> = {
  'ethics-religious': {
    title: '倫理與宗教 DSE 題目 | 按課題練習 | DSE Level Up',
    description: '倫理與宗教 DSE 題目按課題練習，以書寫題為主，另設選擇題供溫習概念。2027 年此科考卷沒有選擇題。題目只供溫習參考，並非考評局官方試題。',
  },
}

export const NOTES_METADATA_OVERRIDES: Record<string, { title: string; description: string }> = {
  pe: {
    title: 'DSE PE Notes | 體育筆記，可免費列印 PDF | DSE Level Up',
    description: 'DSE PE notes 按課題整理體育核心概念、考試技巧與常見陷阱，可免費閱讀、列印或儲存為 PDF，再做相關練習。只供溫習參考，並非考評局官方試題。',
  },
}

export function subjectGeneralFaq(en: boolean) {
  return [
    {
      q: en ? 'Are these HKDSE past-paper questions?' : '題目係咪 DSE 歷屆試題？',
      a: en ? 'No. These are original rewritten practice questions, not official HKEAA past papers. Use them alongside textbooks and teacher guidance.' : '唔係。呢啲係原創改寫練習題，並非考評局官方歷屆試題，請配合課本同教師指引使用。',
    },
    {
      q: en ? 'Is it free? Do I need an account?' : '使唔使錢？要唔要登入？',
      a: en ? 'Basic practice is free with no ads. Without signing in you can do one set of 10 questions first; sign in (free) to keep practising without limit and sync progress across devices.' : '基本練習免費、冇廣告。未登入可以先做一節 10 題；登入（免費）之後無限練習，仲可以跨裝置同步進度。',
    },
  ]
}
