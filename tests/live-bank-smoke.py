"""Local smoke test: python tests/live-bank-smoke.py http://127.0.0.1:3001

Requires Python playwright and Chromium (CHROMIUM_PATH may override its location).
Start a local Next server without Supabase credentials: this test replaces only
/api/bank-counts with synthetic counts and never edits a real database.
"""
import os
import sys
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip('/')
assert urlsplit(base).hostname in ('127.0.0.1', 'localhost', '::1')


def snapshot(n):
    split = dict(total=n, mc=n, text=0, long=0, written=0, easy=0, medium=n, hard=0)
    return {**split, 'subjects': {'math': {**split, 'topics': {'quadratic_equations': split}}} if n else {}}


def run(page, ctx, path, check):
    state = {'n': 7}
    def respond(route):
        n = state['n']
        route.fulfill(status=503 if n is None else 200,
                      json={'error': 'unavailable'} if n is None else snapshot(n),
                      headers={'Cache-Control': 'no-store'})
    page.route('**/api/bank-counts', respond)
    response = page.goto(base + path, wait_until='domcontentloaded', timeout=120000)
    assert response.status == 200
    page.evaluate('window.__bankSmokeDocument = 1')
    def expect(n):
        page.wait_for_function(check, arg=n, timeout=25000)
        assert page.evaluate('window.__bankSmokeDocument === 1'), 'unexpected full page navigation'
    expect(7)
    for n in [13, 0, None, 9]:
        state['n'] = n
        page.evaluate("window.dispatchEvent(new Event('focus'))")
        expect(n)
    ctx.set_offline(True)
    expect(None)
    ctx.set_offline(False)
    expect(9)
    print('PASS:', path, 'initial, increase, zero, error, recovery, offline, reconnect', flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH', '/usr/bin/chromium'),
                                 args=['--no-sandbox', '--disable-dev-shm-usage'])
    cases = {
        '/subjects/math': "n => document.body.innerText.includes(n === null ? '題數未知' : `即時公開題庫：${n} 題 · MC ${n} · 書寫 0`)",
        '/notes/math/quadratic_equations': "n => document.body.innerText.includes(n === null ? '題數未知' : `本課題即時題庫：${n} 題`)",
        '/trust': "n => (document.body.innerText.replace(/\\s+/g, ' ')).includes(`${n ?? '—'} 條已上線改寫題目`)",
    }
    for path, check in cases.items():
        ctx = browser.new_context(locale='zh-HK', service_workers='block')
        run(ctx.new_page(), ctx, path, check)
        ctx.close()
    browser.close()
