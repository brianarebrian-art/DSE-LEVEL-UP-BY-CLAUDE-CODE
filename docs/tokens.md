<!-- generated from app/globals.css by scripts/gen-token-doc.mjs — do not edit -->

# 設計 token

**唯一來源係 `app/globals.css`，唔係呢個檔。** 呢度所有數字都由嗰邊抽出嚟。
改 token 改 CSS，然後重跑：

```bash
node scripts/gen-token-doc.mjs
```

掃到 **406** 個 custom property 宣告，分佈喺 **518** 個 block。

## ⚠️ 被覆蓋嘅宣告

同一個 token 喺預設態宣告咗多過一次。**上面嗰啲畫唔到** —— 後面嗰個贏。
照住早嗰個值去設計，出嚟嘅顏色同實際站唔同。

| token | 畫唔到嘅宣告 | 真正生效 | resolved |
|---|---|---|---|
| `--font-serif` | `var(--font-garamond), 'Songti TC', 'PMingLiU', 'Noto Serif TC', 'Noto Serif CJK TC', 'Source Han Serif TC', Georgia, serif` (L23) | `var(--font-display), 'Noto Serif TC', 'Songti TC', serif` (L2245) | `var(--font-display), 'Noto Serif TC', 'Songti TC', serif` |
| `--color-surface` | `#F4F0EA` (L53)<br>`var(--color-ml-canvas)` (L345)<br>`#f4f0ea` (L1701) | `#f6f1e7` (L2218) | `#f6f1e7` |
| `--color-surface-raised` | `#FFFDF9` (L54)<br>`var(--color-ml-surface)` (L346)<br>`#fffdf9` (L1702) | `#fffdf8` (L2219) | `#fffdf8` |
| `--color-surface-sunken` | `#F0EBE3` (L55)<br>`var(--color-ml-muted)` (L347)<br>`#f0ebe3` (L1703) | `#efe7d8` (L2220) | `#efe7d8` |
| `--color-ink` | `#2C2A29` (L56)<br>`var(--color-ml-ink)` (L348) | `#2c2a29` (L1704) | `#2c2a29` |
| `--color-ink-soft` | `#3D3A38` (L57)<br>`#3D3A38` (L349) | `#3d3a38` (L1705) | `#3d3a38` |
| `--color-ink-muted` | `#69635F` (L58)<br>`var(--color-ml-ink-soft)` (L350) | `#69635f` (L1706) | `#69635f` |
| `--color-ink-faint` | `#9C958D` (L60)<br>`#9C958D` (L351) | `#9c958d` (L1707) | `#9c958d` |
| `--color-accent` | `#4A656C` (L61)<br>`var(--color-ml-sage)` (L353)<br>`#4a656c` (L1708) | `#0e4f4a` (L2221) | `#0e4f4a` |
| `--color-accent-strong` | `#4A656C` (L62)<br>`var(--color-ml-sage)` (L354)<br>`#4a656c` (L1709) | `#0e4f4a` (L2222) | `#0e4f4a` |
| `--color-accent-hover` | `#3E555B` (L63)<br>`#4D584A` (L355)<br>`#3e555b` (L1710) | `#0b403c` (L2223) | `#0b403c` |
| `--color-accent-soft` | `#7C9AA6` (L64)<br>`#7c9aa6` (L1711) | `#5f8a84` (L2224) | `#5f8a84` |
| `--color-on-accent` | `#FFFFFF` (L65)<br>`var(--color-ml-on-brand)` (L356)<br>`#ffffff` (L1712) | `#ffffff` (L2225) | `#ffffff` |
| `--color-brand` | `#3E6B4F` (L69) | `#0e4f4a` (L2226) | `#0e4f4a` |
| `--color-brand-soft` | `#DCE8DC` (L70) | `#e3ece7` (L2227) | `#e3ece7` |
| `--color-line` | `rgba(44, 42, 41, 0.08)` (L71)<br>`rgba(44, 42, 41, 0.08)` (L357) | `rgba(44, 42, 41, 0.08)` (L1713) | `rgba(44, 42, 41, 0.08)` |
| `--color-line-strong` | `rgba(44, 42, 41, 0.16)` (L72)<br>`rgba(44, 42, 41, 0.16)` (L358) | `rgba(44, 42, 41, 0.16)` (L1714) | `rgba(44, 42, 41, 0.16)` |
| `--color-scrim` | `rgba(44, 42, 41, 0.72)` (L75)<br>`rgba(44, 42, 41, 0.72)` (L360) | `rgba(44, 42, 41, 0.72)` (L1715) | `rgba(44, 42, 41, 0.72)` |
| `--color-scrim-soft` | `rgba(44, 42, 41, 0.42)` (L76)<br>`rgba(44, 42, 41, 0.42)` (L361) | `rgba(44, 42, 41, 0.42)` (L1716) | `rgba(44, 42, 41, 0.42)` |
| `--color-gold` | `#706347` (L93)<br>`var(--color-ml-clay)` (L367) | `#706347` (L1729) | `#706347` |
| `--color-gold-soft` | `#B7A6A3` (L94)<br>`var(--color-ml-rose)` (L368) | `#b7a6a3` (L1730) | `#b7a6a3` |
| `--color-gold-strong` | `#5F5144` (L95)<br>`#5F5144` (L369) | `#5f5144` (L1731) | `#5f5144` |
| `--color-violet` | `#5B666F` (L96)<br>`#5B666F` (L370)<br>`#5b666f` (L1732) | `#0e4f4a` (L2236) | `#0e4f4a` |
| `--color-violet-strong` | `#4A545C` (L97)<br>`#4A545C` (L371)<br>`#4a545c` (L1733) | `#0b403c` (L2237) | `#0b403c` |
| `--color-rose` | `#845956` (L98)<br>`var(--color-ml-warn)` (L373) | `#845956` (L1734) | `#845956` |
| `--color-rose-strong` | `#724D3D` (L99)<br>`#724D3D` (L374) | `#724d3d` (L1735) | `#724d3d` |
| `--color-on-violet` | `#FFFFFF` (L100) | `#FFFFFF` (L372) | `#FFFFFF` |
| `--grade-5s` | `#846208` (L107) | `#846208` (L380) | `#846208` |
| `--grade-5` | `#16793A` (L108) | `#16793A` (L381) | `#16793A` |
| `--color-ml-canvas` | `#F4F0EA` (L138)<br>`#f4f0ea` (L1736) | `#f6f1e7` (L2229) | `#f6f1e7` |
| `--color-ml-surface` | `#FFFDF9` (L139)<br>`#fffdf9` (L1737) | `#fffdf8` (L2230) | `#fffdf8` |
| `--color-ml-muted` | `#F0EBE3` (L140)<br>`#f0ebe3` (L1738) | `#efe7d8` (L2231) | `#efe7d8` |
| `--color-ml-ink` | `#2C2A29` (L142) | `#2c2a29` (L1739) | `#2c2a29` |
| `--color-ml-ink-soft` | `#69635F` (L143) | `#69635f` (L1740) | `#69635f` |
| `--color-ml-sage` | `#4A656C` (L146)<br>`#4a656c` (L1741) | `#0e4f4a` (L2232) | `#0e4f4a` |
| `--color-ml-clay` | `#706347` (L147) | `#706347` (L1742) | `#706347` |
| `--color-ml-warn` | `#845956` (L148) | `#845956` (L1743) | `#845956` |
| `--color-ml-good` | `#566953` (L150) | `#566953` (L1744) | `#566953` |
| `--color-ml-on-brand` | `#FFFFFF` (L154) | `#ffffff` (L1745) | `#ffffff` |
| `--color-ml-rose` | `#C5908B` (L155) | `#B7A6A3` (L160) | `#B7A6A3` |
| `--color-ml-mist` | `#AFC2D1` (L156) | `#8A9BA8` (L161) | `#8A9BA8` |
| `--bottom-nav-h` | `0px` (L981) | `56px` (L2085) | `56px` |
| `--ease-spring-settle` | `cubic-bezier(0.22, 1, 0.36, 1)` (L1228) | `linear(0.0000, 0.0788, 0.2360, 0.4028, 0.5508, 0.6709, 0.7636, 0.8328, 0.8831, 0.9191, 0.9444, 0.9621, 0.9743, 0.9826, 0.9883, 0.9922, 0.9948, 0.9965, 0.9977, 0.9985, 0.9990, 0.9993, 0.9996, 0.9997, 0.9998, 0.9999, 1.0000)` (L1229) | `linear(0.0000, 0.0788, 0.2360, 0.4028, 0.5508, 0.6709, 0.7636, 0.8328, 0.8831, 0.9191, 0.9444, 0.9621, 0.9743, 0.9826, 0.9883, 0.9922, 0.9948, 0.9965, 0.9977, 0.9985, 0.9990, 0.9993, 0.9996, 0.9997, 0.9998, 0.9999, 1.0000)` |
| `--color-info` | `#4d667e` (L1726) | `#0e4f4a` (L2234) | `#0e4f4a` |
| `--color-info-strong` | `#3f5468` (L1727) | `#0b403c` (L2235) | `#0b403c` |
| `--color-chart-1` | `#4a656c` (L1748) | `#0e4f4a` (L2233) | `#0e4f4a` |
| `--duration-press` | `140ms` (L2242) | `150ms` (L2483) | `150ms` |

## Resolved — 預設態（冇 `data-theme` 屬性）

@theme ＋ 裸 `:root`，last-wins。

| token | resolved | 宣告 | 經過 | 備註 |
|---|---|---|---|---|
| `--bottom-nav-h` | `56px` | `56px` (L2085) | — |  |
| `--breakpoint-desk` | `90rem` | `90rem` (L15) | — |  |
| `--btn-danger` | `#b42318` | `#b42318` (L2081) | — |  |
| `--btn-danger-hover` | `#912018` | `#912018` (L2082) | — |  |
| `--btn-focus` | `#b44a2b` | `#b44a2b` (L2083) | — |  |
| `--btn-primary` | `#0e4f4a` | `#0e4f4a` (L2078) | — |  |
| `--btn-primary-active` | `#08332f` | `#08332f` (L2080) | — |  |
| `--btn-primary-hover` | `#0b403c` | `#0b403c` (L2079) | — |  |
| `--btn-radius` | `10px` | `10px` (L2084) | — |  |
| `--color-accent` | `#0e4f4a` | `#0e4f4a` (L2221) | — | the one primary: deep teal |
| `--color-accent-hover` | `#0b403c` | `#0b403c` (L2223) | — |  |
| `--color-accent-soft` | `#5f8a84` | `#5f8a84` (L2224) | — | decorative only, never sole text |
| `--color-accent-strong` | `#0e4f4a` | `#0e4f4a` (L2222) | — |  |
| `--color-brand` | `#0e4f4a` | `#0e4f4a` (L2226) | — |  |
| `--color-brand-soft` | `#e3ece7` | `#e3ece7` (L2227) | — |  |
| `--color-chart-1` | `#0e4f4a` | `#0e4f4a` (L2233) | — |  |
| `--color-chart-2` | `#706347` | `#706347` (L1749) | — |  |
| `--color-chart-3` | `#845956` | `#845956` (L1750) | — |  |
| `--color-chart-4` | `#566953` | `#566953` (L1751) | — |  |
| `--color-chart-5` | `#5b666f` | `#5b666f` (L1752) | — |  |
| `--color-chart-6` | `#8a8377` | `#8a8377` (L1753) | — |  |
| `--color-error` | `#845956` | `#845956` (L1723) | — |  |
| `--color-error-strong` | `#724d3d` | `#724d3d` (L1724) | — |  |
| `--color-gold` | `#706347` | `#706347` (L1729) | — |  |
| `--color-gold-soft` | `#b7a6a3` | `#b7a6a3` (L1730) | — |  |
| `--color-gold-strong` | `#5f5144` | `#5f5144` (L1731) | — |  |
| `--color-info` | `#0e4f4a` | `#0e4f4a` (L2234) | — |  |
| `--color-info-strong` | `#0b403c` | `#0b403c` (L2235) | — |  |
| `--color-ink` | `#2c2a29` | `#2c2a29` (L1704) | — |  |
| `--color-ink-faint` | `#9c958d` | `#9c958d` (L1707) | — |  |
| `--color-ink-muted` | `#69635f` | `#69635f` (L1706) | — |  |
| `--color-ink-soft` | `#3d3a38` | `#3d3a38` (L1705) | — |  |
| `--color-line` | `rgba(44, 42, 41, 0.08)` | `rgba(44, 42, 41, 0.08)` (L1713) | — |  |
| `--color-line-strong` | `rgba(44, 42, 41, 0.16)` | `rgba(44, 42, 41, 0.16)` (L1714) | — |  |
| `--color-material` | `rgba(255, 253, 249, 0.78)` | `rgba(255, 253, 249, 0.78)` (L1746) | — |  |
| `--color-material-heavy` | `rgba(244, 240, 234, 0.9)` | `rgba(244, 240, 234, 0.9)` (L1747) | — |  |
| `--color-ml-canvas` | `#f6f1e7` | `#f6f1e7` (L2229) | — |  |
| `--color-ml-clay` | `#706347` | `#706347` (L1742) | — |  |
| `--color-ml-good` | `#566953` | `#566953` (L1744) | — |  |
| `--color-ml-ink` | `#2c2a29` | `#2c2a29` (L1739) | — |  |
| `--color-ml-ink-soft` | `#69635f` | `#69635f` (L1740) | — |  |
| `--color-ml-line` | `#8A8377` | `#8A8377` (L151) | — | PC-027↓ 控件邊界（3.16，WCAG 1.4.11）。 |
| `--color-ml-mist` | `#8A9BA8` | `#8A9BA8` (L161) | — | 資訊／交通 —— 純裝飾填色 |
| `--color-ml-muted` | `#efe7d8` | `#efe7d8` (L2231) | — |  |
| `--color-ml-on-brand` | `#ffffff` | `#ffffff` (L1745) | — |  |
| `--color-ml-rose` | `#B7A6A3` | `#B7A6A3` (L160) | — | 情緒／關懷 —— 純裝飾填色 |
| `--color-ml-sage` | `#0e4f4a` | `#0e4f4a` (L2232) | — |  |
| `--color-ml-surface` | `#fffdf8` | `#fffdf8` (L2230) | — |  |
| `--color-ml-warn` | `#845956` | `#845956` (L1743) | — |  |
| `--color-neon-cyan` | `#00F5D4` | `#00F5D4` (L43) | — |  |
| `--color-neon-pink` | `#FF006E` | `#FF006E` (L44) | — |  |
| `--color-neon-purple` | `#9B5DE5` | `#9B5DE5` (L46) | — |  |
| `--color-neon-yellow` | `#FEE440` | `#FEE440` (L45) | — |  |
| `--color-on-accent` | `#ffffff` | `#ffffff` (L2225) | — |  |
| `--color-on-error` | `#ffffff` | `#ffffff` (L1725) | — |  |
| `--color-on-info` | `#ffffff` | `#ffffff` (L1728) | — |  |
| `--color-on-success` | `#ffffff` | `#ffffff` (L1719) | — |  |
| `--color-on-violet` | `#FFFFFF` | `#FFFFFF` (L372) | — |  |
| `--color-on-warning` | `#ffffff` | `#ffffff` (L1722) | — |  |
| `--color-paper` | `#F5E7C8` | `#F5E7C8` (L36) | — | PC-009 試卷紙（暗色模式改舊紙色，見下） |
| `--color-paper-ink` | `#2C2A29` | `#2C2A29` (L37) | — | 墨、遮蓋條（淺紙 11.66 / 舊紙 6.36） |
| `--color-paper-muted` | `#4A4642` | `#4A4642` (L38) | — | 輔助字（7.63 / 4.16） |
| `--color-paper-warn` | `#6B2B2B` | `#6B2B2B` (L39) | — | PC-004 陷阱標示（8.55 / 4.66）。 |
| `--color-rose` | `#845956` | `#845956` (L1734) | — |  |
| `--color-rose-strong` | `#724d3d` | `#724d3d` (L1735) | — |  |
| `--color-scrim` | `rgba(44, 42, 41, 0.72)` | `rgba(44, 42, 41, 0.72)` (L1715) | — |  |
| `--color-scrim-soft` | `rgba(44, 42, 41, 0.42)` | `rgba(44, 42, 41, 0.42)` (L1716) | — |  |
| `--color-subj-clay` | `#706347` | `#706347` (L88) | — | PC-011↓ 4.61 |
| `--color-subj-mist` | `#4D667E` | `#4D667E` (L87) | — | PC-020↓ 4.67 |
| `--color-subj-moss` | `#566953` | `#566953` (L86) | — | PC-032↓ 4.65 |
| `--color-subj-rose` | `#845956` | `#845956` (L89) | — | PC-003↓ 4.69 |
| `--color-subj-sage` | `#57685C` | `#57685C` (L85) | — | PC-016↓ 4.66 |
| `--color-subj-stone` | `#666557` | `#666557` (L90) | — | PC-028↓ 4.68 |
| `--color-success` | `#566953` | `#566953` (L1717) | — |  |
| `--color-success-strong` | `#4a5c48` | `#4a5c48` (L1718) | — |  |
| `--color-surface` | `#f6f1e7` | `#f6f1e7` (L2218) | — | cream |
| `--color-surface-raised` | `#fffdf8` | `#fffdf8` (L2219) | — |  |
| `--color-surface-sunken` | `#efe7d8` | `#efe7d8` (L2220) | — |  |
| `--color-terracotta` | `#b44a2b` | `#b44a2b` (L2228) | — | small accent only |
| `--color-violet` | `#0e4f4a` | `#0e4f4a` (L2236) | — |  |
| `--color-violet-strong` | `#0b403c` | `#0b403c` (L2237) | — |  |
| `--color-warning` | `#706347` | `#706347` (L1720) | — |  |
| `--color-warning-strong` | `#5f5144` | `#5f5144` (L1721) | — |  |
| `--ds-duration-feedback` | `180ms` | `180ms` (L2481) | — |  |
| `--ds-duration-panel` | `280ms` | `280ms` (L2482) | — |  |
| `--ds-radius-card` | `16px` | `16px` (L2480) | — |  |
| `--ds-radius-control` | `10px` | `10px` (L2479) | — |  |
| `--ds-space-1` | `4px` | `4px` (L2473) | — |  |
| `--ds-space-2` | `8px` | `8px` (L2474) | — |  |
| `--ds-space-3` | `12px` | `12px` (L2475) | — |  |
| `--ds-space-4` | `16px` | `16px` (L2476) | — |  |
| `--ds-space-5` | `24px` | `24px` (L2477) | — |  |
| `--ds-space-6` | `32px` | `32px` (L2478) | — |  |
| `--duration-panel` | `320ms` | `320ms` (L2244) | — |  |
| `--duration-press` | `150ms` | `150ms` (L2483) | — |  |
| `--duration-ui` | `200ms` | `200ms` (L2243) | — |  |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | `cubic-bezier(0.32, 0.72, 0, 1)` (L2241) | — |  |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | `cubic-bezier(0.77, 0, 0.175, 1)` (L2240) | — |  |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | `cubic-bezier(0.23, 1, 0.32, 1)` (L2239) | — |  |
| `--ease-spring-settle` | `linear(0.0000, 0.0788, 0.2360, 0.4028, 0.5508, 0.6709, 0.7636, 0.8328, 0.8831, 0.9191, 0.9444, 0.9621, 0.9743, 0.9826, 0.9883, 0.9922, 0.9948, 0.9965, 0.9977, 0.9985, 0.9990, 0.9993, 0.9996, 0.9997, 0.9998, 0.9999, 1.0000)` | `linear(0.0000, 0.0788, 0.2360, 0.4028, 0.5508, 0.6709, 0.7636, 0.8328, 0.8831, 0.9191, 0.9444, 0.9621, 0.9743, 0.9826, 0.9883, 0.9922, 0.9948, 0.9965, 0.9977, 0.9985, 0.9990, 0.9993, 0.9996, 0.9997, 0.9998, 0.9999, 1.0000)` (L1229) | — |  |
| `--font-sans` | `var(--font-noto), 'Noto Sans TC', 'PingFang HK', sans-serif` | `var(--font-noto), 'Noto Sans TC', 'PingFang HK', sans-serif` (L2246) | — |  |
| `--font-serif` | `var(--font-display), 'Noto Serif TC', 'Songti TC', serif` | `var(--font-display), 'Noto Serif TC', 'Songti TC', serif` (L2245) | — |  |
| `--grade-1` | `#334155` | `#334155` (L112) | — | 9.47 |
| `--grade-2` | `#475569` | `#475569` (L111) | — | 6.93 |
| `--grade-3` | `#7E22CE` | `#7E22CE` (L110) | — | 6.39 |
| `--grade-4` | `#1E52B8` | `#1E52B8` (L109) | — | 6.50 |
| `--grade-5` | `#16793A` | `#16793A` (L381) | — | 4.62（原 #177E3C 落莫蘭迪底只有 4.33） |
| `--grade-5s` | `#846208` | `#846208` (L380) | — | 4.74（原 #8A6608 落莫蘭迪底只有 4.44） |
| `--grade-5ss` | `#9A5B06` | `#9A5B06` (L106) | — | 4.96 |
| `--grade-u` | `#845956` | `#845956` (L113) | — | = rose／warn，唔用正紅 |
| `--shadow-float` | `none` | `none` (L2238) | — |  |
| `--sidebar-w` | `0px` | `0px` (L1013) | — |  |

## Resolved — `data-theme='cyber'`（暗色）

預設態再由 `:root[data-theme='cyber']` 覆蓋（specificity 0,1,1 贏 0,0,1）。

| token | resolved | 宣告 | 經過 | 備註 |
|---|---|---|---|---|
| `--bottom-nav-h` | `56px` | `56px` (L2085) | — |  |
| `--breakpoint-desk` | `90rem` | `90rem` (L15) | — |  |
| `--btn-danger` | `#f0a08e` | `#f0a08e` (L2381) | — |  |
| `--btn-danger-hover` | `#f7bda9` | `#f7bda9` (L2382) | — |  |
| `--btn-focus` | `#f0b090` | `#f0b090` (L2383) | — |  |
| `--btn-primary` | `#8fc1b8` | `#8fc1b8` (L2378) | — |  |
| `--btn-primary-active` | `#c2e2da` | `#c2e2da` (L2380) | — |  |
| `--btn-primary-hover` | `#a8d2c9` | `#a8d2c9` (L2379) | — |  |
| `--btn-radius` | `10px` | `10px` (L2084) | — |  |
| `--color-accent` | `#8fc1b8` | `#8fc1b8` (L2249) | — |  |
| `--color-accent-hover` | `#a8d2c9` | `#a8d2c9` (L2251) | — |  |
| `--color-accent-soft` | `#5f8a84` | `#5f8a84` (L2252) | — |  |
| `--color-accent-strong` | `#8fc1b8` | `#8fc1b8` (L2250) | — |  |
| `--color-brand` | `#8fc1b8` | `#8fc1b8` (L2254) | — |  |
| `--color-brand-soft` | `#22332f` | `#22332f` (L2255) | — |  |
| `--color-chart-1` | `#8fc1b8` | `#8fc1b8` (L2258) | — |  |
| `--color-chart-2` | `#b8956f` | `#b8956f` (L1802) | — |  |
| `--color-chart-3` | `#c49a9a` | `#c49a9a` (L1803) | — |  |
| `--color-chart-4` | `#a0b39b` | `#a0b39b` (L1804) | — |  |
| `--color-chart-5` | `#8a9fb8` | `#8a9fb8` (L1805) | — |  |
| `--color-chart-6` | `#918a7e` | `#918a7e` (L1806) | — |  |
| `--color-error` | `#c49a9a` | `#c49a9a` (L1776) | — |  |
| `--color-error-strong` | `#b89191` | `#b89191` (L1777) | — |  |
| `--color-gold` | `#b8956f` | `#b8956f` (L1782) | — |  |
| `--color-gold-soft` | `#e6ba8b` | `#e6ba8b` (L1783) | — |  |
| `--color-gold-strong` | `#d4ab80` | `#d4ab80` (L1784) | — |  |
| `--color-info` | `#8fc1b8` | `#8fc1b8` (L2259) | — |  |
| `--color-info-strong` | `#a8d2c9` | `#a8d2c9` (L2260) | — |  |
| `--color-ink` | `#f5efe4` | `#f5efe4` (L2384) | — |  |
| `--color-ink-faint` | `#a8a095` | `#a8a095` (L2387) | — |  |
| `--color-ink-muted` | `#c9c2b8` | `#c9c2b8` (L2386) | — |  |
| `--color-ink-soft` | `#e3ddd2` | `#e3ddd2` (L2385) | — |  |
| `--color-line` | `rgba(240, 232, 220, 0.18)` | `rgba(240, 232, 220, 0.18)` (L2390) | — |  |
| `--color-line-strong` | `rgba(240, 232, 220, 0.36)` | `rgba(240, 232, 220, 0.36)` (L2391) | — |  |
| `--color-material` | `rgba(37, 36, 34, 0.78)` | `rgba(37, 36, 34, 0.78)` (L1799) | — |  |
| `--color-material-heavy` | `rgba(26, 25, 23, 0.9)` | `rgba(26, 25, 23, 0.9)` (L1800) | — |  |
| `--color-ml-canvas` | `#1a1917` | `#1a1917` (L1789) | — |  |
| `--color-ml-clay` | `#b8956f` | `#b8956f` (L1795) | — |  |
| `--color-ml-good` | `#a0b39b` | `#a0b39b` (L1797) | — |  |
| `--color-ml-ink` | `#f5efe4` | `#f5efe4` (L2388) | — |  |
| `--color-ml-ink-soft` | `#c9c2b8` | `#c9c2b8` (L2389) | — |  |
| `--color-ml-line` | `#918a7e` | `#918a7e` (L301) | — | 控件邊界 3.97（WCAG 1.4.11 ≥3:1）。 |
| `--color-ml-mist` | `#8a9fb8` | `#8a9fb8` (L307) | — | 規格 --mist  裝飾（4.99） |
| `--color-ml-muted` | `#2f2e2c` | `#2f2e2c` (L1791) | — |  |
| `--color-ml-on-brand` | `#1a1917` | `#1a1917` (L1798) | — |  |
| `--color-ml-rose` | `#c49a9a` | `#c49a9a` (L306) | — | 規格 --rose  裝飾（5.45） |
| `--color-ml-sage` | `#8fc1b8` | `#8fc1b8` (L2257) | — |  |
| `--color-ml-surface` | `#2a2825` | `#2a2825` (L1790) | — |  |
| `--color-ml-warn` | `#c49a9a` | `#c49a9a` (L1796) | — |  |
| `--color-neon-cyan` | `#00F5D4` | `#00F5D4` (L43) | — |  |
| `--color-neon-pink` | `#FF006E` | `#FF006E` (L44) | — |  |
| `--color-neon-purple` | `#9B5DE5` | `#9B5DE5` (L46) | — |  |
| `--color-neon-yellow` | `#FEE440` | `#FEE440` (L45) | — |  |
| `--color-on-accent` | `#10201d` | `#10201d` (L2253) | — |  |
| `--color-on-error` | `#1a1917` | `#1a1917` (L1778) | — |  |
| `--color-on-info` | `#1a1917` | `#1a1917` (L1781) | — |  |
| `--color-on-success` | `#1a1917` | `#1a1917` (L1772) | — |  |
| `--color-on-violet` | `#1a1917` | `#1a1917` (L258) | — | 深字 on 霧藍 = 6.47（白字只有 1.9） |
| `--color-on-warning` | `#1a1917` | `#1a1917` (L1775) | — |  |
| `--color-paper` | `#DDD3C6` | `#DDD3C6` (L236) | — | PC-026 舊紙。純白紙落 #1a1917 頁底係 17.57， |
| `--color-paper-ink` | `#2C2A29` | `#2C2A29` (L37) | — | 墨、遮蓋條（淺紙 11.66 / 舊紙 6.36） |
| `--color-paper-muted` | `#4A4642` | `#4A4642` (L38) | — | 輔助字（7.63 / 4.16） |
| `--color-paper-warn` | `#6B2B2B` | `#6B2B2B` (L39) | — | PC-004 陷阱標示（8.55 / 4.66）。 |
| `--color-rose` | `#c49a9a` | `#c49a9a` (L1787) | — |  |
| `--color-rose-strong` | `#b89191` | `#b89191` (L1788) | — |  |
| `--color-scrim` | `rgba(10, 9, 9, 0.78)` | `rgba(10, 9, 9, 0.78)` (L230) | — |  |
| `--color-scrim-soft` | `rgba(10, 9, 9, 0.50)` | `rgba(10, 9, 9, 0.50)` (L231) | — |  |
| `--color-subj-clay` | `#b8956f` | `#b8956f` (L316) | — | 規格 --wood   4.89 |
| `--color-subj-mist` | `#8a9fb8` | `#8a9fb8` (L315) | — | 規格 --mist   4.99 |
| `--color-subj-moss` | `#9ab89d` | `#9ab89d` (L314) | — | moss ×1.25    6.28 |
| `--color-subj-rose` | `#c49a9a` | `#c49a9a` (L317) | — | 規格 --rose   5.45 |
| `--color-subj-sage` | `#7a9e7e` | `#7a9e7e` (L313) | — | 規格 --moss   4.53 |
| `--color-subj-stone` | `#c1bab0` | `#c1bab0` (L318) | — | 岩灰          7.05 |
| `--color-success` | `#a0b39b` | `#a0b39b` (L1770) | — |  |
| `--color-success-strong` | `#8aa68a` | `#8aa68a` (L1771) | — |  |
| `--color-surface` | `#1a1917` | `#1a1917` (L1756) | — |  |
| `--color-surface-raised` | `#2a2825` | `#2a2825` (L1757) | — | 卡對底 1.13→1.20:1，深色卡層次（2026-12-16） |
| `--color-surface-sunken` | `#2f2e2c` | `#2f2e2c` (L1758) | — |  |
| `--color-terracotta` | `#d98a68` | `#d98a68` (L2256) | — |  |
| `--color-violet` | `#8fc1b8` | `#8fc1b8` (L2261) | — |  |
| `--color-violet-strong` | `#a8d2c9` | `#a8d2c9` (L2262) | — |  |
| `--color-warning` | `#b8956f` | `#b8956f` (L1773) | — |  |
| `--color-warning-strong` | `#c4a484` | `#c4a484` (L1774) | — |  |
| `--ds-duration-feedback` | `180ms` | `180ms` (L2481) | — |  |
| `--ds-duration-panel` | `280ms` | `280ms` (L2482) | — |  |
| `--ds-radius-card` | `16px` | `16px` (L2480) | — |  |
| `--ds-radius-control` | `10px` | `10px` (L2479) | — |  |
| `--ds-space-1` | `4px` | `4px` (L2473) | — |  |
| `--ds-space-2` | `8px` | `8px` (L2474) | — |  |
| `--ds-space-3` | `12px` | `12px` (L2475) | — |  |
| `--ds-space-4` | `16px` | `16px` (L2476) | — |  |
| `--ds-space-5` | `24px` | `24px` (L2477) | — |  |
| `--ds-space-6` | `32px` | `32px` (L2478) | — |  |
| `--duration-panel` | `320ms` | `320ms` (L2244) | — |  |
| `--duration-press` | `150ms` | `150ms` (L2483) | — |  |
| `--duration-ui` | `200ms` | `200ms` (L2243) | — |  |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | `cubic-bezier(0.32, 0.72, 0, 1)` (L2241) | — |  |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | `cubic-bezier(0.77, 0, 0.175, 1)` (L2240) | — |  |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | `cubic-bezier(0.23, 1, 0.32, 1)` (L2239) | — |  |
| `--ease-spring-settle` | `linear(0.0000, 0.0788, 0.2360, 0.4028, 0.5508, 0.6709, 0.7636, 0.8328, 0.8831, 0.9191, 0.9444, 0.9621, 0.9743, 0.9826, 0.9883, 0.9922, 0.9948, 0.9965, 0.9977, 0.9985, 0.9990, 0.9993, 0.9996, 0.9997, 0.9998, 0.9999, 1.0000)` | `linear(0.0000, 0.0788, 0.2360, 0.4028, 0.5508, 0.6709, 0.7636, 0.8328, 0.8831, 0.9191, 0.9444, 0.9621, 0.9743, 0.9826, 0.9883, 0.9922, 0.9948, 0.9965, 0.9977, 0.9985, 0.9990, 0.9993, 0.9996, 0.9997, 0.9998, 0.9999, 1.0000)` (L1229) | — |  |
| `--font-sans` | `var(--font-noto), 'Noto Sans TC', 'PingFang HK', sans-serif` | `var(--font-noto), 'Noto Sans TC', 'PingFang HK', sans-serif` (L2246) | — |  |
| `--font-serif` | `var(--font-display), 'Noto Serif TC', 'Songti TC', serif` | `var(--font-display), 'Noto Serif TC', 'Songti TC', serif` (L2245) | — |  |
| `--grade-1` | `#a8a095` | `#a8a095` (L273) | — | 規格 --text-secondary 5.25 |
| `--grade-2` | `#c1bab0` | `#c1bab0` (L272) | — | 岩灰                7.05 |
| `--grade-3` | `#b8956f` | `#b8956f` (L271) | — | 規格 --wood         4.89 |
| `--grade-4` | `#8a9fb8` | `#8a9fb8` (L270) | — | 規格 --mist         4.99 —— 同 5 分開色相 |
| `--grade-5` | `#7a9e7e` | `#7a9e7e` (L269) | — | 規格 --moss         4.53 |
| `--grade-5s` | `#9ab89d` | `#9ab89d` (L268) | — | moss ×1.25          6.28 |
| `--grade-5ss` | `#e8e0d4` | `#e8e0d4` (L267) | — | 規格 --cream        10.36 |
| `--grade-u` | `#c49a9a` | `#c49a9a` (L274) | — | 規格 --rose         5.45 —— 唔用正紅（憲章 §7） |
| `--shadow-float` | `none` | `none` (L2263) | — |  |
| `--sidebar-w` | `0px` | `0px` (L1013) | — |  |

## 其他 scope

唔屬於上面兩個全站狀態嘅宣告（media query、無障礙 class、屬性 scope）。
列出嚟係因為漏咗一個 scope，就係一個永遠搵唔到嘅「點解個值唔啱」。

| token | 值 | scope | media | 行 |
|---|---|---|---|---|
| `--color-ink` | `#F0E8DC` | `.on-dark-overlay` | — | L414 |
| `--color-ink-soft` | `#C1BAB0` | `.on-dark-overlay` | — | L415 |
| `--color-ink-muted` | `#A8A095` | `.on-dark-overlay` | — | L416 |
| `--color-ink-faint` | `#6B6560` | `.on-dark-overlay` | — | L417 |
| `--color-accent` | `#7A9E7E` | `.on-dark-overlay` | — | L418 |
| `--color-accent-strong` | `#7A9E7E` | `.on-dark-overlay` | — | L419 |
| `--color-on-accent` | `#1A1917` | `.on-dark-overlay` | — | L420 |
| `--color-surface-sunken` | `#2F2E2C` | `.on-dark-overlay` | — | L421 |
| `--color-line` | `rgba(232, 224, 212, 0.10)` | `.on-dark-overlay` | — | L422 |
| `--color-line-strong` | `rgba(232, 224, 212, 0.20)` | `.on-dark-overlay` | — | L423 |
| `--bottom-nav-h` | `3.5rem` | `html[data-bottomnav='on']` | — | L984 |
| `--bottom-nav-h` | `0px` | `html[data-bottomnav='on']` | `@media (min-width: 768px)` | L991 |
| `--sidebar-w` | `5rem` | `html[data-sidebar='on']` | `@media (min-width: 48rem)` | L1020 |
| `--sidebar-w` | `260px` | `html[data-sidebar='on']` | `@media (min-width: 80rem)` | L1025 |
| `--flame-rgb` | `0, 245, 212` | `.combo-flame` | — | L1172 |
| `--flame-speed` | `1.5s` | `.combo-flame` | — | L1173 |
| `--color-ink` | `#141414` | `:root` | `@media (prefers-contrast: more)` | L1874 |
| `--color-ink-soft` | `#1a1816` | `:root` | `@media (prefers-contrast: more)` | L1875 |
| `--color-ink-muted` | `#4a4541` | `:root` | `@media (prefers-contrast: more)` | L1876 |
| `--color-accent` | `#3a545c` | `:root` | `@media (prefers-contrast: more)` | L1877 |
| `--color-accent-strong` | `#3a545c` | `:root` | `@media (prefers-contrast: more)` | L1878 |
| `--color-accent-hover` | `#2f454c` | `:root` | `@media (prefers-contrast: more)` | L1879 |
| `--color-on-accent` | `#ffffff` | `:root` | `@media (prefers-contrast: more)` | L1880 |
| `--color-success` | `#3f5340` | `:root` | `@media (prefers-contrast: more)` | L1881 |
| `--color-warning` | `#5a4a35` | `:root` | `@media (prefers-contrast: more)` | L1882 |
| `--color-error` | `#6b4040` | `:root` | `@media (prefers-contrast: more)` | L1883 |
| `--color-info` | `#3a545c` | `:root` | `@media (prefers-contrast: more)` | L1884 |
| `--color-line` | `rgba(20, 20, 20, 0.45)` | `:root` | `@media (prefers-contrast: more)` | L1885 |
| `--color-line-strong` | `rgba(20, 20, 20, 0.7)` | `:root` | `@media (prefers-contrast: more)` | L1886 |
| `--color-material` | `#fffdf9` | `:root` | `@media (prefers-contrast: more)` | L1887 |
| `--color-material-heavy` | `#f4f0ea` | `:root` | `@media (prefers-contrast: more)` | L1888 |
| `--color-ink` | `#fff8f0` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1891 |
| `--color-ink-soft` | `#f0e8dc` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1892 |
| `--color-ink-muted` | `#d4ccc0` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1893 |
| `--color-accent` | `#a3c0bb` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1894 |
| `--color-accent-strong` | `#a3c0bb` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1895 |
| `--color-accent-hover` | `#b5cec9` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1896 |
| `--color-on-accent` | `#1a1917` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1897 |
| `--color-success` | `#b5c9b0` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1898 |
| `--color-warning` | `#d4ab80` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1899 |
| `--color-error` | `#d4a8a8` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1900 |
| `--color-info` | `#a3c0bb` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1901 |
| `--color-line` | `rgba(255, 248, 240, 0.55)` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1902 |
| `--color-line-strong` | `rgba(255, 248, 240, 0.8)` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1903 |
| `--color-material` | `#252422` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1904 |
| `--color-material-heavy` | `#1a1917` | `:root[data-theme='cyber']` | `@media (prefers-contrast: more)` | L1905 |
| `--color-ink` | `#141414` | `html[data-contrast='more']` | — | L1909 |
| `--color-ink-soft` | `#1a1816` | `html[data-contrast='more']` | — | L1910 |
| `--color-ink-muted` | `#4a4541` | `html[data-contrast='more']` | — | L1911 |
| `--color-accent` | `#3a545c` | `html[data-contrast='more']` | — | L1912 |
| `--color-accent-strong` | `#3a545c` | `html[data-contrast='more']` | — | L1913 |
| `--color-accent-hover` | `#2f454c` | `html[data-contrast='more']` | — | L1914 |
| `--color-on-accent` | `#ffffff` | `html[data-contrast='more']` | — | L1915 |
| `--color-success` | `#3f5340` | `html[data-contrast='more']` | — | L1916 |
| `--color-warning` | `#5a4a35` | `html[data-contrast='more']` | — | L1917 |
| `--color-error` | `#6b4040` | `html[data-contrast='more']` | — | L1918 |
| `--color-info` | `#3a545c` | `html[data-contrast='more']` | — | L1919 |
| `--color-line` | `rgba(20, 20, 20, 0.45)` | `html[data-contrast='more']` | — | L1920 |
| `--color-line-strong` | `rgba(20, 20, 20, 0.7)` | `html[data-contrast='more']` | — | L1921 |
| `--color-material` | `#fffdf9` | `html[data-contrast='more']` | — | L1922 |
| `--color-material-heavy` | `#f4f0ea` | `html[data-contrast='more']` | — | L1923 |
| `--color-ink` | `#fff8f0` | `html[data-contrast='more'][data-theme='cyber']` | — | L1926 |
| `--color-ink-soft` | `#f0e8dc` | `html[data-contrast='more'][data-theme='cyber']` | — | L1927 |
| `--color-ink-muted` | `#d4ccc0` | `html[data-contrast='more'][data-theme='cyber']` | — | L1928 |
| `--color-accent` | `#a3c0bb` | `html[data-contrast='more'][data-theme='cyber']` | — | L1929 |
| `--color-accent-strong` | `#a3c0bb` | `html[data-contrast='more'][data-theme='cyber']` | — | L1930 |
| `--color-accent-hover` | `#b5cec9` | `html[data-contrast='more'][data-theme='cyber']` | — | L1931 |
| `--color-on-accent` | `#1a1917` | `html[data-contrast='more'][data-theme='cyber']` | — | L1932 |
| `--color-success` | `#b5c9b0` | `html[data-contrast='more'][data-theme='cyber']` | — | L1933 |
| `--color-warning` | `#d4ab80` | `html[data-contrast='more'][data-theme='cyber']` | — | L1934 |
| `--color-error` | `#d4a8a8` | `html[data-contrast='more'][data-theme='cyber']` | — | L1935 |
| `--color-info` | `#a3c0bb` | `html[data-contrast='more'][data-theme='cyber']` | — | L1936 |
| `--color-line` | `rgba(255, 248, 240, 0.55)` | `html[data-contrast='more'][data-theme='cyber']` | — | L1937 |
| `--color-line-strong` | `rgba(255, 248, 240, 0.8)` | `html[data-contrast='more'][data-theme='cyber']` | — | L1938 |
| `--color-material` | `#252422` | `html[data-contrast='more'][data-theme='cyber']` | — | L1939 |
| `--color-material-heavy` | `#1a1917` | `html[data-contrast='more'][data-theme='cyber']` | — | L1940 |
| `--bottom-nav-h` | `56px` | `html[data-bottomnav='on']` | — | L2087 |
| `--bottom-nav-h` | `0px` | `html[data-bottomnav='on']` | `@media (min-width: 768px)` | L2088 |

## 掃過嘅 block

| 行 | selector |
|---|---|
| L12 | `@theme` |
| L186 | `:root[data-theme='cyber']` |
| L344 | `:root` |
| L413 | `.on-dark-overlay` |
| L426 | `body` |
| L432 | `html` |
| L451 | `html` |
| L462 | `img, svg, video, canvas, iframe` |
| L467 | `img, video` |
| L474 | `body` |
| L483 | `.reading-pretty` |
| L484 | `.heading-balance` |
| L485 | `.cjk-keep` |
| L486 | `.badge-keep` |
| L499 | `.practice-next-bar .practice-next-btn, .practice-next-bar .practice-retry-btn, .practice-check-bar .practice-next-btn, .practice-check-bar .practice-retry-btn` |
| L502 | `.katex` |
| L509 | `.animate-on-scroll` |
| L517 | `.animate-on-scroll.visible` |
| L521 | `.stagger-1` |
| L522 | `.stagger-2` |
| L523 | `.stagger-3` |
| L524 | `.stagger-4` |
| L525 | `@media (prefers-reduced-motion: reduce)` |
| L526 | `@media (prefers-reduced-motion: reduce) › .animate-on-scroll` |
| L535 | `@keyframes hero-rise` |
| L536 | `@keyframes hero-rise › from` |
| L537 | `@keyframes hero-rise › to` |
| L539 | `.hero-rise` |
| L540 | `.hero-rise-1` |
| L541 | `.hero-rise-2` |
| L542 | `.hero-rise-3` |
| L543 | `@media (prefers-reduced-motion: reduce)` |
| L544 | `@media (prefers-reduced-motion: reduce) › .hero-rise` |
| L547 | `::-webkit-scrollbar` |
| L550 | `::-webkit-scrollbar-track` |
| L553 | `::-webkit-scrollbar-thumb` |
| L569 | `@keyframes pop-in` |
| L570 | `@keyframes pop-in › 0%` |
| L571 | `@keyframes pop-in › 100%` |
| L574 | `@keyframes slide-up` |
| L575 | `@keyframes slide-up › from` |
| L576 | `@keyframes slide-up › to` |
| L585 | `@keyframes fill-bar` |
| L586 | `@keyframes fill-bar › from` |
| L587 | `@keyframes fill-bar › to` |
| L590 | `.fill-bar` |
| L594 | `@media (prefers-reduced-motion: reduce)` |
| L595 | `@media (prefers-reduced-motion: reduce) › .fill-bar` |
| L600 | `.animate-pop-in` |
| L604 | `.animate-slide-up` |
| L619 | `.print-table-wrap` |
| L622 | `.exam-section-footer` |
| L626 | `@media print` |
| L637 | `@media print › nav, footer:not(.print-keep), button:not(.print-keep), .no-print, nextjs-portal` |
| L642 | `@media print › .print-qr-break` |
| L649 | `@media print › html, body` |
| L658 | `@media print › .min-h-screen` |
| L662 | `@media print › body, body *` |
| L674 | `@media print › [class*="bg-slate-9"], [class*="bg-slate-8"], [class*="bg-amber-5"], [class*="bg-rose-5"], [class*="bg-indigo-5"], [class*="bg-green-5"], [class*="bg-emerald-5"]` |
| L681 | `@media print › @page` |
| L686 | `@media print › .rounded-2xl, .rounded-xl` |
| L692 | `@media print › .paper-sheet` |
| L698 | `@media print › .paper-q` |
| L704 | `@media print › main` |
| L707 | `@media print › .paper-page-wrap` |
| L713 | `@media print › .exam-paper` |
| L718 | `@media print › .exam-subq` |
| L721 | `@media print › .exam-keep-next` |
| L724 | `@media print › .exam-ruled-line` |
| L728 | `@media print › .exam-paper h3, .exam-paper h4` |
| L731 | `@media print › .exam-end` |
| L736 | `@media print › .exam-paper table thead` |
| L739 | `@media print › .exam-paper table tr` |
| L742 | `@media print › .print-table-wrap` |
| L745 | `@media print › .print-table-wrap td span` |
| L750 | `@media print › .exam-section-footer` |
| L761 | `@media print › .paper-write-space` |
| L784 | `html.no-motion *, html.no-motion *::before, html.no-motion *::after` |
| L790 | `html.no-motion` |
| L793 | `@media (prefers-reduced-motion: reduce)` |
| L794 | `@media (prefers-reduced-motion: reduce) › *, *::before, *::after` |
| L809 | `@keyframes skeleton-breathe` |
| L810 | `@keyframes skeleton-breathe › 0%, 100%` |
| L811 | `@keyframes skeleton-breathe › 50%` |
| L813 | `.skeleton` |
| L819 | `@media (prefers-reduced-motion: reduce)` |
| L820 | `@media (prefers-reduced-motion: reduce) › .skeleton` |
| L827 | `@font-face` |
| L834 | `html.font-easy body` |
| L844 | `html.font-easy .font-serif` |
| L850 | `html.font-easy p, html.font-easy li` |
| L862 | `html.a11y-spacing body, html.a11y-spacing p, html.a11y-spacing li, html.a11y-spacing label, html.a11y-spacing button` |
| L900 | `html.focus-light .focus-dim` |
| L905 | `html.focus-light .focus-dim:hover, html.focus-light .focus-dim:focus-within` |
| L917 | `.katex-display` |
| L927 | `.skip-link` |
| L937 | `.skip-link:focus` |
| L958 | `@keyframes sand-stream` |
| L959 | `@keyframes sand-stream › to` |
| L961 | `.hourglass-stream` |
| L965 | `.hourglass-soft .hourglass-stream` |
| L968 | `@media (prefers-reduced-motion: reduce)` |
| L969 | `@media (prefers-reduced-motion: reduce) › .hourglass-stream` |
| L980 | `:root` |
| L983 | `html[data-bottomnav='on']` |
| L989 | `@media (min-width: 768px)` |
| L990 | `@media (min-width: 768px) › html[data-bottomnav='on']` |
| L994 | `.floating-bottom` |
| L998 | `html` |
| L1012 | `:root` |
| L1018 | `@media (min-width: 48rem)` |
| L1019 | `@media (min-width: 48rem) › html[data-sidebar='on']` |
| L1023 | `@media (min-width: 80rem)` |
| L1024 | `@media (min-width: 80rem) › html[data-sidebar='on']` |
| L1032 | `html.no-motion .mascot` |
| L1037 | `.floating-left` |
| L1040 | `.floating-left-2` |
| L1045 | `.floating-bottom-2` |
| L1048 | `.floating-bottom-3` |
| L1060 | `.floating-panel-max-h` |
| L1092 | `.scatter-title` |
| L1095 | `@keyframes scatter-in` |
| L1096 | `@keyframes scatter-in › from` |
| L1097 | `@keyframes scatter-in › to` |
| L1102 | `.answer-feedback` |
| L1106 | `.answer-feedback-miss` |
| L1109 | `@keyframes answer-feedback` |
| L1110 | `@keyframes answer-feedback › from` |
| L1111 | `@keyframes answer-feedback › to` |
| L1115 | `.option-checking` |
| L1118 | `@keyframes option-checking` |
| L1119 | `@keyframes option-checking › 0%, 100%` |
| L1120 | `@keyframes option-checking › 50%` |
| L1122 | `.option-checking-spin` |
| L1123 | `@keyframes option-checking-spin` |
| L1124 | `@media (prefers-reduced-motion: reduce)` |
| L1125 | `@media (prefers-reduced-motion: reduce) › .option-checking, .option-checking-spin` |
| L1127 | `html.font-easy .option-checking, html.font-easy .option-checking-spin` |
| L1132 | `.shockwave, .shockwave-gold, .pulse-correct` |
| L1139 | `.blindspot-in` |
| L1142 | `@keyframes blindspot-in` |
| L1143 | `@keyframes blindspot-in › from` |
| L1144 | `@keyframes blindspot-in › to` |
| L1150 | `.ring-draw` |
| L1153 | `@keyframes ring-draw` |
| L1154 | `@keyframes ring-draw › from` |
| L1159 | `.radar-grow` |
| L1164 | `@keyframes radar-grow` |
| L1165 | `@keyframes radar-grow › from` |
| L1166 | `@keyframes radar-grow › to` |
| L1171 | `.combo-flame` |
| L1179 | `@keyframes flame-pulse` |
| L1180 | `@keyframes flame-pulse › 0%, 100%` |
| L1181 | `@keyframes flame-pulse › 50%` |
| L1186 | `.carousel-3d` |
| L1187 | `.carousel-card` |
| L1191 | `.carousel-card:hover` |
| L1192 | `.carousel-card[aria-current='true']` |
| L1196 | `.ring-rotate` |
| L1197 | `@keyframes ring-rotate` |
| L1198 | `@keyframes ring-rotate › from` |
| L1199 | `@keyframes ring-rotate › to` |
| L1227 | `:root` |
| L1237 | `.achievement-pop` |
| L1240 | `@keyframes achievement-pop` |
| L1241 | `@keyframes achievement-pop › from` |
| L1242 | `@keyframes achievement-pop › to` |
| L1252 | `.relax-in` |
| L1267 | `@keyframes ml-q-enter` |
| L1270 | `@keyframes ml-q-enter › from` |
| L1271 | `@keyframes ml-q-enter › to` |
| L1273 | `@keyframes ml-q-leave` |
| L1274 | `@keyframes ml-q-leave › from` |
| L1275 | `@keyframes ml-q-leave › to` |
| L1277 | `.ml-q-enter` |
| L1278 | `.ml-q-leave` |
| L1281 | `.ml-press` |
| L1282 | `.ml-press:active` |
| L1286 | `.ml-pick-on` |
| L1287 | `.ml-pick` |
| L1290 | `@keyframes ml-reveal` |
| L1291 | `@keyframes ml-reveal › from` |
| L1292 | `@keyframes ml-reveal › to` |
| L1294 | `.ml-reveal` |
| L1297 | `@keyframes ml-modal-in` |
| L1298 | `@keyframes ml-modal-in › from` |
| L1299 | `@keyframes ml-modal-in › to` |
| L1301 | `.ml-modal-in` |
| L1305 | `.ml-stagger` |
| L1311 | `.ml-lift` |
| L1312 | `.ml-lift:hover` |
| L1317 | `@keyframes ml-notice` |
| L1318 | `@keyframes ml-notice › 0%, 100%` |
| L1319 | `@keyframes ml-notice › 50%` |
| L1321 | `.ml-notice` |
| L1325 | `@media (prefers-reduced-motion: reduce)` |
| L1326 | `@media (prefers-reduced-motion: reduce) › .ml-q-enter, .ml-q-leave, .ml-reveal, .ml-modal-in, .ml-stagger` |
| L1330 | `@media (prefers-reduced-motion: reduce) › .ml-press, .ml-pick, .ml-lift` |
| L1331 | `@media (prefers-reduced-motion: reduce) › .ml-press:active, .ml-pick-on, .ml-lift:hover` |
| L1332 | `@media (prefers-reduced-motion: reduce) › .ml-notice` |
| L1344 | `html.font-easy .ml-q-enter, html.font-easy .ml-q-leave, html.font-easy .ml-reveal, html.font-easy .ml-modal-in, html.font-easy .ml-stagger, html.font-easy .ml-notice` |
| L1351 | `html.font-easy .ml-press, html.font-easy .ml-pick, html.font-easy .ml-lift` |
| L1356 | `html.font-easy .ml-press:active, html.font-easy .ml-pick-on, html.font-easy .ml-lift:hover` |
| L1361 | `@keyframes relax-in` |
| L1362 | `@keyframes relax-in › from` |
| L1363 | `@keyframes relax-in › to` |
| L1369 | `:root[data-theme='light'] .combo-flame` |
| L1376 | `html.font-easy .combo-flame` |
| L1383 | `html.font-easy .scatter-title, html.font-easy .achievement-pop, html.font-easy .shockwave, html.font-easy .ring-rotate, html.font-easy .carousel-card` |
| L1390 | `html.font-easy .shockwave` |
| L1398 | `html.font-easy .answer-feedback, html.font-easy .answer-feedback-miss, html.font-easy .pulse-correct, html.font-easy .blindspot-in, html.font-easy .ring-draw, html.font-easy .radar-grow` |
| L1412 | `html.font-easy .relax-in, html.font-easy .animate-slide-up, html.font-easy .animate-pop-in, html.font-easy .skeleton` |
| L1419 | `@media (prefers-reduced-motion: reduce)` |
| L1424 | `@media (prefers-reduced-motion: reduce) › .combo-flame, .scatter-title, .achievement-pop, .ring-rotate, .carousel-card` |
| L1428 | `@media (prefers-reduced-motion: reduce) › .scatter-title` |
| L1429 | `@media (prefers-reduced-motion: reduce) › .achievement-pop` |
| L1430 | `@media (prefers-reduced-motion: reduce) › .carousel-card:hover` |
| L1431 | `@media (prefers-reduced-motion: reduce) › .shockwave` |
| L1440 | `@media (prefers-reduced-motion: reduce) › .answer-feedback, .answer-feedback-miss, .pulse-correct, .blindspot-in, .ring-draw, .radar-grow, .relax-in` |
| L1455 | `@media (prefers-reduced-motion: reduce) › .animate-slide-up, .animate-pop-in` |
| L1465 | `@media (max-height: 760px)` |
| L1466 | `@media (max-height: 760px) › .sidebar-quote` |
| L1473 | `@media (max-width: 639px)` |
| L1474 | `@media (max-width: 639px) › section:has([data-continue-card]) .hero-mascot` |
| L1481 | `body:has([data-a11y-trigger]) .a11y-fab` |
| L1487 | `.practice-session-revealed` |
| L1498 | `.practice-session-revealed > .practice-session-column` |
| L1506 | `.practice-revealed-scroll` |
| L1515 | `html` |
| L1518 | `.practice-option` |
| L1522 | `@media (max-width: 639px)` |
| L1523 | `@media (max-width: 639px) › .practice-option` |
| L1526 | `@media (max-width: 639px) › .practice-options-stack` |
| L1530 | `.practice-explain` |
| L1534 | `@media (max-width: 1023px) and (prefers-reduced-motion: no-preference)` |
| L1535 | `@media (max-width: 1023px) and (prefers-reduced-motion: no-preference) › html:not(.no-motion):not(.font-easy) .practice-feedback.animate-slide-up` |
| L1539 | `@keyframes practice-sheet-up` |
| L1540 | `@keyframes practice-sheet-up › from` |
| L1541 | `@keyframes practice-sheet-up › to` |
| L1543 | `@media (max-width: 1023px)` |
| L1544 | `@media (max-width: 1023px) › .practice-feedback` |
| L1551 | `.practice-miss` |
| L1555 | `.practice-next-bar` |
| L1569 | `.practice-retry-btn` |
| L1584 | `.practice-retry-btn:hover` |
| L1587 | `.practice-next-btn` |
| L1602 | `.practice-next-btn:hover` |
| L1608 | `.practice-next-btn:focus-visible, .practice-retry-btn:focus-visible, .practice-option:focus-visible, .practice-feedback:focus-visible` |
| L1614 | `body:has(.practice-session) [role="dialog"][aria-label="閱讀設定"], body:has(.practice-session) [role="dialog"][aria-label="Reading settings"]` |
| L1622 | `body:has(.practice-session) .a11y-fab` |
| L1625 | `body:has(.practice-session) [data-reading-ruler-fab]` |
| L1629 | `body:has(.practice-session) [data-sos-fab]` |
| L1636 | `.practice-check-bar` |
| L1649 | `.practice-next-btn:disabled` |
| L1655 | `.practice-session:not(.practice-session-revealed)` |
| L1658 | `.practice-session:not(.practice-session-revealed) > .practice-session-column` |
| L1665 | `@media (max-width: 639px)` |
| L1672 | `@media (max-width: 639px) › .practice-check-bar` |
| L1677 | `@media (max-width: 639px) › .practice-next-bar` |
| L1683 | `@media (max-width: 639px) › .practice-next-bar, .practice-check-bar` |
| L1684 | `@media (max-width: 639px) › .practice-retry-btn` |
| L1685 | `@media (max-width: 639px) › .practice-next-btn` |
| L1688 | `.practice-session` |
| L1692 | `.practice-session-column > *` |
| L1700 | `:root` |
| L1755 | `:root[data-theme='cyber']` |
| L1810 | `.chrome-material` |
| L1815 | `@media (prefers-reduced-transparency: reduce)` |
| L1816 | `@media (prefers-reduced-transparency: reduce) › .chrome-material` |
| L1825 | `.apple-card` |
| L1832 | `.apple-card:hover` |
| L1836 | `@media (prefers-reduced-motion: reduce)` |
| L1837 | `@media (prefers-reduced-motion: reduce) › .apple-card` |
| L1843 | `.pressable` |
| L1855 | `button, a, [role='button'], input, select, textarea, label` |
| L1859 | `button:not(:disabled)` |
| L1862 | `.pressable:active` |
| L1865 | `@media (prefers-reduced-motion: reduce)` |
| L1866 | `@media (prefers-reduced-motion: reduce) › .pressable:active` |
| L1872 | `@media (prefers-contrast: more)` |
| L1873 | `@media (prefers-contrast: more) › :root` |
| L1890 | `@media (prefers-contrast: more) › :root[data-theme='cyber']` |
| L1908 | `html[data-contrast='more']` |
| L1925 | `html[data-contrast='more'][data-theme='cyber']` |
| L1944 | `.chart-grid` |
| L1947 | `.chart-mark` |
| L1951 | `.chart-label` |
| L1954 | `.chart-series-1` |
| L1955 | `.chart-series-2` |
| L1956 | `.chart-series-3` |
| L1957 | `.chart-series-4` |
| L1958 | `.chart-series-5` |
| L1959 | `.chart-series-6` |
| L1962 | `@media screen and (max-width: 639px)` |
| L1963 | `@media screen and (max-width: 639px) › .notes-qr-card` |
| L1970 | `.notes-print-header, .notes-print-footer` |
| L1973 | `@media print` |
| L1974 | `@media print › .notes-sheet` |
| L1980 | `@media print › .notes-print-header` |
| L1990 | `@media print › .notes-print-footer` |
| L1998 | `@media print › .notes-keep` |
| L2003 | `@media print › .notes-sheet h3, .notes-sheet h4` |
| L2018 | `@keyframes loading-mascot-bob` |
| L2019 | `@keyframes loading-mascot-bob › 0%, 100%` |
| L2020 | `@keyframes loading-mascot-bob › 30%` |
| L2021 | `@keyframes loading-mascot-bob › 55%` |
| L2022 | `@keyframes loading-mascot-bob › 75%` |
| L2024 | `.loading-mascot-bob` |
| L2029 | `@keyframes loading-mascot-shadow` |
| L2030 | `@keyframes loading-mascot-shadow › 0%, 100%` |
| L2031 | `@keyframes loading-mascot-shadow › 30%` |
| L2032 | `@keyframes loading-mascot-shadow › 55%` |
| L2033 | `@keyframes loading-mascot-shadow › 75%` |
| L2035 | `.loading-mascot-shadow` |
| L2038 | `@keyframes loading-dot-bounce` |
| L2039 | `@keyframes loading-dot-bounce › 0%, 100%` |
| L2040 | `@keyframes loading-dot-bounce › 40%` |
| L2042 | `.loading-dot` |
| L2045 | `@keyframes loading-tip-in` |
| L2046 | `@keyframes loading-tip-in › from` |
| L2047 | `@keyframes loading-tip-in › to` |
| L2049 | `.loading-tip` |
| L2053 | `.loading-progress-fill` |
| L2056 | `@keyframes loading-indeterminate` |
| L2057 | `@keyframes loading-indeterminate › 0%` |
| L2058 | `@keyframes loading-indeterminate › 100%` |
| L2060 | `@media (prefers-reduced-motion: reduce)` |
| L2064 | `@media (prefers-reduced-motion: reduce) › .loading-mascot-bob, .loading-mascot-shadow, .loading-dot, .loading-tip` |
| L2067 | `@media (prefers-reduced-motion: reduce) › .loading-progress-fill` |
| L2077 | `:root` |
| L2087 | `html[data-bottomnav='on']` |
| L2088 | `@media (min-width: 768px)` |
| L2091 | `.min-h-11` |
| L2092 | `.min-h-12` |
| L2093 | `.min-h-14` |
| L2094 | `.min-h-16` |
| L2095 | `.min-w-11` |
| L2096 | `button.h-11, a.h-11, button.h-12, a.h-12` |
| L2097 | `button.min-h-9, a.min-h-9, button.min-h-10, a.min-h-10` |
| L2098 | `input.min-h-11, select.min-h-11, textarea.min-h-11` |
| L2101 | `:where(button, a[href], input, select, textarea, [tabindex]):focus-visible` |
| L2106 | `button.rounded-full:not([role='switch']), a.rounded-full` |
| L2109 | `.btn-primary, .btn-secondary, .btn-text, .btn-danger, .btn-danger-confirm, .btn-icon` |
| L2115 | `.btn-primary` |
| L2119 | `.btn-primary:hover` |
| L2120 | `.btn-primary:active` |
| L2121 | `.btn-secondary` |
| L2125 | `.btn-secondary:hover` |
| L2126 | `.btn-text` |
| L2131 | `.btn-danger` |
| L2135 | `.btn-danger:hover` |
| L2136 | `.btn-danger-confirm` |
| L2140 | `.btn-danger-confirm:hover` |
| L2141 | `.btn-icon` |
| L2142 | `.btn-primary:disabled, .btn-secondary:disabled, .btn-danger:disabled, .btn-danger-confirm:disabled` |
| L2145 | `@media (min-width: 1024px)` |
| L2146 | `@media (min-width: 1024px) › .btn-primary` |
| L2147 | `@media (min-width: 1024px) › .btn-secondary, .btn-danger, .btn-danger-confirm` |
| L2150 | `.btn-row` |
| L2153 | `.practice-next-bar, .practice-check-bar` |
| L2158 | `.practice-next-bar` |
| L2159 | `.practice-retry-btn` |
| L2164 | `.practice-next-btn` |
| L2169 | `.practice-next-btn:hover` |
| L2170 | `.practice-next-btn:disabled` |
| L2174 | `.practice-explain` |
| L2175 | `@media (max-width: 639px)` |
| L2176 | `@media (max-width: 639px) › .practice-next-bar` |
| L2177 | `@media (max-width: 639px) › .practice-check-bar` |
| L2181 | `.hotline-link` |
| L2186 | `.hotline-card, .hotline-bar` |
| L2188 | `body:has(.hotline-card) .a11y-fab, body:has(.hotline-bar) .a11y-fab` |
| L2191 | `[data-sonner-toaster], .toast-region` |
| L2196 | `.immersive-lang-bar` |
| L2217 | `:root` |
| L2248 | `:root[data-theme='cyber']` |
| L2269 | `.shadow-sm, .shadow, .shadow-md, .shadow-lg, .shadow-xl, .shadow-2xl, .apple-card, .apple-card:hover, .chrome-material, .ml-lift:hover` |
| L2272 | `.apple-card:hover` |
| L2273 | `.ml-lift` |
| L2274 | `.ml-lift:hover` |
| L2277 | `h1, .font-serif` |
| L2278 | `h1` |
| L2279 | `h2` |
| L2283 | `@keyframes hero-line-in` |
| L2284 | `@keyframes hero-line-in › from` |
| L2285 | `@keyframes hero-line-in › to` |
| L2287 | `.hero-line` |
| L2288 | `.hero-line-2` |
| L2289 | `.hero-line-3` |
| L2290 | `.hero-line-4` |
| L2291 | `@media (prefers-reduced-motion: reduce)` |
| L2292 | `@media (prefers-reduced-motion: reduce) › .hero-line` |
| L2294 | `html.no-motion .hero-line` |
| L2298 | `.btn-primary, .btn-secondary, .btn-text, .btn-danger, .btn-danger-confirm, .btn-icon, .pressable` |
| L2305 | `.btn-primary:active, .btn-secondary:active, .btn-danger:active, .btn-danger-confirm:active, .btn-icon:active` |
| L2308 | `@media (hover: none)` |
| L2309 | `@media (hover: none) › .btn-primary:hover` |
| L2310 | `@media (hover: none) › .btn-secondary:hover, .btn-danger:hover` |
| L2312 | `@media (prefers-reduced-motion: reduce)` |
| L2314 | `@media (prefers-reduced-motion: reduce) › .btn-primary:active, .btn-secondary:active, .btn-danger:active, .btn-danger-confirm:active, .btn-icon:active` |
| L2318 | `nav, .chrome-material` |
| L2324 | `html, body` |
| L2325 | `@media (max-width: 767px)` |
| L2326 | `@media (max-width: 767px) › body` |
| L2327 | `@media (max-width: 767px) › h1` |
| L2328 | `@media (max-width: 767px) › img, video, svg` |
| L2338 | `html` |
| L2339 | `.practice-next-bar` |
| L2342 | `@media (max-width: 639px)` |
| L2343 | `@media (max-width: 639px) › .practice-next-bar` |
| L2347 | `@media (max-width: 639px) › .practice-check-bar` |
| L2351 | `.hotline-card, .hotline-bar` |
| L2354 | `@media print` |
| L2355 | `@media print › nav.fixed, .no-print` |
| L2359 | `.practice-sticky-head, .practice-session .chrome-material.sticky` |
| L2363 | `.hotline-bar` |
| L2377 | `:root[data-theme='cyber']` |
| L2395 | `:root[data-theme='cyber'] .btn-primary, :root[data-theme='cyber'] .practice-next-btn` |
| L2398 | `:root[data-theme='cyber'] .btn-danger-confirm` |
| L2402 | `:root[data-theme='cyber'] .btn-secondary, :root[data-theme='cyber'] .practice-retry-btn` |
| L2409 | `:root[data-theme='cyber'] .btn-primary:disabled, :root[data-theme='cyber'] .btn-secondary:disabled, :root[data-theme='cyber'] .btn-danger:disabled, :root[data-theme='cyber'] .btn-danger-confirm:disabled` |
| L2413 | `:root[data-theme='cyber'] ::placeholder` |
| L2420 | `.bottom-tab` |
| L2424 | `.bottom-tab-icon` |
| L2434 | `.bottom-tab:active .bottom-tab-icon` |
| L2438 | `.bottom-tab[aria-current='page'] .bottom-tab-icon` |
| L2442 | `.bottom-tab[aria-current='page']:active .bottom-tab-icon` |
| L2446 | `.bottom-tab-label` |
| L2449 | `.bottom-tab:active .bottom-tab-label` |
| L2450 | `@media (prefers-reduced-motion: reduce)` |
| L2451 | `@media (prefers-reduced-motion: reduce) › .bottom-tab-icon, .bottom-tab-label` |
| L2454 | `@media (prefers-reduced-motion: reduce) › .bottom-tab:active .bottom-tab-icon, .bottom-tab[aria-current='page'] .bottom-tab-icon, .bottom-tab:active .bottom-tab-label` |
| L2457 | `html.no-motion .bottom-tab-icon, html.no-motion .bottom-tab-label` |
| L2458 | `html.no-motion .bottom-tab:active .bottom-tab-icon` |
| L2461 | `@media (max-width: 640px)` |
| L2462 | `@media (max-width: 640px) › input, select, textarea` |
| L2464 | `button:disabled` |
| L2472 | `:root` |
| L2488 | `.question-stem` |
| L2496 | `@media (min-width: 640px)` |
| L2497 | `@media (min-width: 640px) › .question-stem` |
| L2499 | `.question-option-text` |
| L2505 | `.question-explanation` |
| L2511 | `.question-explanation :where(p, li)` |
| L2512 | `.question-meta-row` |
| L2516 | `.question-cta-row` |
| L2520 | `.question-cta-row > *` |
| L2523 | `.ds-badge` |
| L2532 | `.ds-badge-success` |
| L2533 | `.ds-badge-warning` |
| L2534 | `.ds-badge-error` |
| L2535 | `.ds-badge-info` |
| L2538 | `.ds-status` |
| L2547 | `.ds-status-success` |
| L2548 | `.ds-status-warning` |
| L2549 | `.ds-status-error` |
| L2550 | `.ds-status-loading` |
| L2553 | `.ds-empty` |
| L2557 | `.ds-empty > :first-child` |
| L2560 | `.ds-progress-note` |
| L2569 | `.ds-sheet-backdrop` |
| L2574 | `.ds-bottom-sheet` |
| L2584 | `.ds-bottom-sheet::before` |
| L2589 | `@keyframes ds-sheet-in` |
| L2590 | `@keyframes ds-sheet-in › from` |
| L2591 | `@keyframes ds-sheet-in › to` |
| L2593 | `@media (min-width: 640px)` |
| L2594 | `@media (min-width: 640px) › .ds-bottom-sheet` |
| L2601 | `@media (min-width: 640px) › @keyframes ds-sheet-in-desktop` |
| L2602 | `@media (min-width: 640px) › @keyframes ds-sheet-in-desktop › from` |
| L2603 | `@media (min-width: 640px) › @keyframes ds-sheet-in-desktop › to` |
| L2608 | `.practice-q-card.ml-q-enter` |
| L2609 | `@keyframes ds-question-in` |
| L2610 | `@keyframes ds-question-in › from` |
| L2611 | `@keyframes ds-question-in › to` |
| L2614 | `.hero-line` |
| L2615 | `.hero-line-2` |
| L2616 | `.hero-line-3` |
| L2617 | `.hero-line-4` |
| L2618 | `.loading-tip` |
| L2620 | `@media (prefers-reduced-motion: reduce)` |
| L2621 | `@media (prefers-reduced-motion: reduce) › .ds-bottom-sheet, .practice-q-card.ml-q-enter, .hero-line, .loading-tip` |
| L2624 | `@media (prefers-reduced-motion: reduce) › .ds-bottom-sheet` |
| L2626 | `@media (min-width: 640px) and (prefers-reduced-motion: reduce)` |
| L2627 | `@media (min-width: 640px) and (prefers-reduced-motion: reduce) › .ds-bottom-sheet` |
| L2630 | `html.no-motion .ds-bottom-sheet, html.no-motion .practice-q-card.ml-q-enter` |
| L2638 | `main p a:not(.btn-primary):not(.btn-secondary):not(.btn-text)` |
| L2641 | `input, select, textarea` |
| L2642 | `button:not(:disabled), [role="button"]` |
| L2643 | `button:disabled` |
| L2646 | `@media (max-width: 767px)` |
| L2647 | `@media (max-width: 767px) › .btn-text` |
| L2648 | `@media (max-width: 767px) › input:not([type="checkbox"]):not([type="radio"]), select` |
| L2649 | `@media (max-width: 767px) › .bottom-tab` |
| L2654 | `.btn-primary` |
| L2655 | `.btn-secondary` |
| L2659 | `.btn-secondary:hover` |
| L2660 | `@media (hover: none)` |
| L2664 | `*` |
| L2666 | `.btn-primary:active, .btn-secondary:active, .btn-text:active, .pressable:active, .bottom-tab:active` |
| L2667 | `[aria-busy="true"]` |
| L2668 | `button[aria-busy="true"]:disabled` |
| L2671 | `.ux-steps` |
| L2675 | `.ux-steps li` |
| L2682 | `.ux-steps b` |
| L2689 | `.ds-progress-note-near` |
| L2692 | `h1, h2, h3` |
| L2693 | `p, li` |
| L2694 | `::selection` |
| L2697 | `.ux-peak-end` |
| L2706 | `:root[data-theme='cyber'] .question-media:has(.question-media-img[data-theme-mode='auto']) > button` |
| L2709 | `:root[data-theme='cyber'] .question-media-img[data-theme-mode='auto']` |
| L2712 | `@media print` |
| L2713 | `@media print › .question-media > button` |
| L2717 | `@media print › .question-media-img` |
| L2721 | `@media print › .question-media-dialog` |
| L2726 | `.question-media-dialog::backdrop` |
| L2728 | `input[type="search"]::-webkit-search-cancel-button` |
