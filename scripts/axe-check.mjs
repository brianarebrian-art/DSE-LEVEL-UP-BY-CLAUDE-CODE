// D13 無障礙自動檢查：axe-core（WCAG 2.0/2.1 A+AA）掃指定頁面。
// 用法：node scripts/axe-check.mjs [baseUrl] [path...]
//   例：node scripts/axe-check.mjs http://localhost:3100 / /subjects /guardians
// 需要：本機有 Chrome/Chromium（CHROME 環境變數指定路徑）同 node_modules 入面嘅
// axe-core（現時係傳遞依賴；唔喺度就清楚報錯，唔扮跑過）。
// 有違規 exit 1。結果要人手寫返入 app/accessibility/AccessibilityClient.tsx 嘅
// AXE_CHECK，唔自動改頁面扮新檢查。
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const base = (process.argv[2] || 'http://localhost:3100').replace(/\/$/, '')
const paths = process.argv.slice(3).length
  ? process.argv.slice(3)
  : ['/', '/subjects', '/guardians', '/transparency', '/accessibility', '/guardians/report']

const axePath = 'node_modules/axe-core/axe.min.js'
if (!existsSync(axePath)) {
  console.error(`axe-core not found at ${axePath}. Install it as a devDependency to run this check.`)
  process.exit(2)
}
const chromeBin = process.env.CHROME
  || `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell`
if (!existsSync(chromeBin)) {
  console.error(`Chrome not found at ${chromeBin}. Set CHROME=/path/to/chrome.`)
  process.exit(2)
}

const PORT = 9334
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
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400))
  return r.result?.result?.value
}

await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
const axeSrc = readFileSync(axePath, 'utf8')
let totalViolations = 0
try {
  for (const path of paths) {
    await send('Page.navigate', { url: base + path })
    await sleep(3500)
    await evaluate(axeSrc)
    const res = await evaluate(`axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}).then(r=>({violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length,sample:v.nodes.slice(0,3).map(n=>n.target.join(' '))})),passes:r.passes.length}))`)
    totalViolations += res.violations.reduce((s, v) => s + v.nodes, 0)
    console.log(path, 'passes', res.passes, 'violations', JSON.stringify(res.violations))
  }
} finally {
  ws.close(); chrome.kill()
}
console.log(totalViolations === 0 ? 'AXE OK: 0 violation nodes' : `AXE FAIL: ${totalViolations} violation nodes`)
process.exit(totalViolations === 0 ? 0 : 1)
