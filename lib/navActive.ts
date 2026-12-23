// 五個主入口嘅路由歸屬（2026-12-23 何善恒 Brian 批准最小修復）。
// 之前底部欄／側欄／頂欄只認入口本身路徑，做題去到 /practice、睇結果
// /result、帳戶 /account 嗰陣五格冇一格著燈，學生唔知自己做緊乜。
// 呢張表係唯一真相：邊條路由屬於邊個入口，三處導航共用。
// 冇歸屬嘅頁（首頁、關於、私隱等）回 null，五格全滅係如實，唔扮著燈。
export type NavTabHref = '/subjects' | '/notes' | '/paper-warrior' | '/dashboard' | '/relax'

const ROUTE_OWNERS: readonly (readonly [string, NavTabHref])[] = [
  // 練習：科目、做題、結果、複習同練習型工具
  ['/subjects', '/subjects'],
  ['/subject', '/subjects'],
  ['/practice', '/subjects'],
  ['/result', '/subjects'],
  ['/review', '/subjects'],
  ['/writing', '/subjects'],
  ['/reading', '/subjects'],
  ['/concept-net', '/subjects'],
  ['/cantonese', '/subjects'],
  ['/dse-english', '/subjects'],
  ['/dse-maths', '/subjects'],
  ['/dse-physics', '/subjects'],
  // 筆記
  ['/notes', '/notes'],
  ['/notes-pack', '/notes'],
  // 列印卷
  ['/paper-warrior', '/paper-warrior'],
  ['/answer-sheet', '/paper-warrior'],
  // 我的：進度、帳戶、收藏、紀錄、考試日、意見
  ['/dashboard', '/dashboard'],
  ['/account', '/dashboard'],
  ['/bookmarks', '/dashboard'],
  ['/logic-log', '/dashboard'],
  ['/exam-day', '/dashboard'],
  ['/feedback', '/dashboard'],
  // 陪伴
  ['/relax', '/relax'],
  ['/capsule', '/relax'],
]

/** pathname 屬於邊個主入口；冇歸屬回 null。子路由跟父路由。 */
export function navTabForPath(pathname: string | null): NavTabHref | null {
  if (!pathname) return null
  let best: NavTabHref | null = null
  let bestLen = -1
  for (const [prefix, tab] of ROUTE_OWNERS) {
    if ((pathname === prefix || pathname.startsWith(`${prefix}/`)) && prefix.length > bestLen) {
      best = tab
      bestLen = prefix.length
    }
  }
  return best
}
