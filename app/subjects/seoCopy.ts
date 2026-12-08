export function subjectDescription(name: string): string {
  const description = `DSE Level Up 的${name}頁提供按課題選擇原創改寫練習的入口，並說明選擇題與書寫題的不同作答方式。題目與解析只供溫習參考，並非香港考試及評核局官方試題或評分安排，應配合課本、課堂及教師指引使用。公開題庫會持續更新，實際題數及可用題型在開啟頁面後確認，不把未提供的卷別或技能宣稱為已涵蓋。`
  return Array.from(description).length < 150 ? `${description}可隨時選讀。` : description
}

export function notesDescription(name: string): string {
  const description = `DSE Level Up 的${name}知識凝結筆記按課題整理核心概念、必記要點、考試技巧與常見陷阱，可閱讀、列印或儲存為 PDF，再連到相關課題練習。筆記內容與即時公開題庫分開呈現，個人進度按裝置練習紀錄顯示。材料並非香港考試及評核局官方試題或評分安排，只供溫習參考，應配合課本、課堂及教師指引使用。`
  return Array.from(description).length < 150 ? `${description}可隨時選讀。` : description
}

export function subjectGeneralFaq(en: boolean) {
  return [
    {
      q: en ? 'Are these HKDSE past-paper questions?' : '題目係咪 DSE 歷屆試題？',
      a: en ? 'No. These are original rewritten practice questions, not official HKEAA past papers. Use them alongside textbooks and teacher guidance.' : '唔係。呢啲係原創改寫練習題，並非考評局官方歷屆試題，請配合課本同教師指引使用。',
    },
    {
      q: en ? 'Is it free? Do I need an account?' : '使唔使錢？要唔要登入？',
      a: en ? 'Practice is free and does not require an account. Signing in lets you sync progress across devices.' : '練習免費，毋須登入；登入後可以跨裝置同步進度。',
    },
  ]
}
