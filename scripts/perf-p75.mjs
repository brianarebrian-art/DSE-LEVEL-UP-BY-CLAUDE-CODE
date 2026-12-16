// D14 效能公開 p75 量度（實驗室數據，唔係真實用戶 field data）。
// 用法：node scripts/perf-p75.mjs [url] [runs]
// 方法寫死喺度同 lib/perfPublic.ts，公開頁照抄，唔好改方法唔改講法：
//   手機視口 390x844、冷快取、網絡節流 4Mbps/40ms、CPU 4 倍節流、
//   每 run 重新載入，量 LCP/FCP/TTFB/CLS/傳輸量，取 p75（75 百分位）。
// 需要本機 Chrome（CHROME 環境變數）。結果人手寫入 lib/perfPublic.ts，
// 連日期一齊更新；唔好只改數字唔改日期。
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'

const url = process.argv[2] || 'https://www.dselevelup.com/'
const runs = Number(process.argv[3] || 8)
const chromeBin = process.env.CHROME
  || `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell`
if (!existsSync(chromeBin)) {
  console.error(`Chrome not found at ${chromeBin}. Set CHROME=/path/to/chrome.`)
  process.exit(2)
}

const PORT = 9335
const proxyArgs = process.env.https_proxy ? [`--proxy-server=${process.env.https_proxy}`] : []
const chrome = spawn(chromeBin, ['--headless', '--disable-gpu', '--no-sandbox', ...proxyArgs,
  `--remote-debugging-port=${PORT}`, '--window-size=390,844', 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let ws
for (let i = 0; i < 50 && !ws; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
    const page = list.find((t) => t.type === 'page')
    if (page) ws = new WebSocket(page.webSocketDebuggerUrl)
  } catch { /* not up yet */ }
  if (!ws) await sleep(200)
}
if (!ws) { chrome.kill(); console.error('Chrome did not start'); process.exit(2) }
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let id = 0
const pending = new Map()
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data)
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id) }
})
const send = (method, params = {}) => new Promise((resolve) => {
  const i = ++id; pending.set(i, resolve)
  ws.send(JSON.stringify({ id: i, method, params }))
})
async function evaluate(expression) {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  return r.result?.result?.value
}

await send('Page.enable')
await send('Network.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `window.__lcp=0;window.__cls=0;try{
    new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});
  }catch(e){}`,
})

const samples = []
try {
  for (let i = 0; i < runs; i++) {
    await send('Network.emulateNetworkConditions', {
      offline: false, latency: 40,
      downloadThroughput: (4 * 1024 * 1024) / 8, uploadThroughput: (1 * 1024 * 1024) / 8,
    })
    await send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await send('Network.clearBrowserCache')
    await send('Page.navigate', { url })
    await sleep(5500)
    const m = await evaluate(`({lcp:Math.round(window.__lcp||0),cls:+(window.__cls||0).toFixed(3),
      fcp:Math.round((performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||0),
      ttfb:Math.round((performance.getEntriesByType('navigation')[0]||{}).responseStart||0),
      bytes:performance.getEntriesByType('resource').reduce((s,r)=>s+(r.transferSize||0),0),
      reqs:performance.getEntriesByType('resource').length})`)
    samples.push(m)
    console.log('run', i + 1, JSON.stringify(m))
  }
} finally {
  ws.close(); chrome.kill()
}
const p75 = (key) => {
  const a = samples.map((s) => s[key]).sort((x, y) => x - y)
  return a[Math.min(a.length - 1, Math.ceil(0.75 * a.length) - 1)]
}
console.log('P75', JSON.stringify({
  url, runs, lcpMs: p75('lcp'), fcpMs: p75('fcp'), ttfbMs: p75('ttfb'),
  cls: p75('cls'), transferBytes: p75('bytes'), requests: p75('reqs'),
}))
