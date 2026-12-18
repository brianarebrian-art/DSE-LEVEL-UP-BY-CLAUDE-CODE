import { ImageResponse } from 'next/og'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// 社交分享卡（og:image + twitter:image）。採用 Next.js 檔案約定，建置時產生一次，
// 執行期零成本、零新增套件。
//
// ⚠️ 刻意全英文：`ImageResponse` 內建字型不含中日韓字符集，寫中文會渲染成豆腐方塊。
//
// 2026-12-18 統一 icon 圖片：加黑底白線手繪貓頭鷹（同 favicon／PWA 同一張母圖），
// 品牌色奶油 #f6f1e7 底、深青 #0e4f4a 標題、陶土橙 #c96f4a 線。
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'DSE Level Up — free HKDSE practice platform'

export default function OpengraphImage() {
  const owl = `data:image/png;base64,${readFileSync(join(process.cwd(), 'public/icons/owl-512.png')).toString('base64')}`
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          backgroundColor: '#f6f1e7',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={owl} width={150} height={150} style={{ borderRadius: 28 }} alt="" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontSize: 76, fontWeight: 700, color: '#0e4f4a' }}>
              DSE&nbsp;<span style={{ color: '#c96f4a' }}>Level Up</span>
            </div>
            <div style={{ width: 220, height: 8, marginTop: 18, backgroundColor: '#c96f4a', borderRadius: 4 }} />
          </div>
        </div>

        <div style={{ display: 'flex', marginTop: 44, fontSize: 40, color: '#2c2a29', lineHeight: 1.35 }}>
          Free HKDSE practice — independently rewritten questions
        </div>

        <div style={{ display: 'flex', marginTop: 20, fontSize: 28, color: '#0e4f4a' }}>
          Master the logic, not the answers.
        </div>

        <div style={{ display: 'flex', marginTop: 'auto', fontSize: 21, color: '#6b6b6b' }}>
          Independently rewritten questions · Not affiliated with the HKEAA
        </div>
      </div>
    ),
    size,
  )
}
