import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { factPrompt, claims } from '../src/facts.js'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 1420, height: 930 } })
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => (window.copied = t) } }),
  )
  await page.goto(new URL('../dist/index.html#facts', import.meta.url).href)
  const click = async (a) =>
    ((await page.locator('dialog').isVisible()) ? page.locator('dialog') : page)
      .locator('[data-act="' + a + '"]')
      .first()
      .click()
  const download = async (a) => {
    const [f] = await Promise.all([page.waitForEvent('download'), click(a)])
    return readFile(await f.path(), 'utf8')
  }
  await click('copyPlan')
  assert.equal(await page.evaluate(() => window.copied), factPrompt)
  assert.equal(await download('exportPlan'), factPrompt)
  await click('brief')
  assert.match(await page.locator('dialog').innerText(), /Q10/)
  await click('upload')
  await page.fill('#name', '测试模型')
  await page.fill(
    '#pasted',
    JSON.stringify(Object.fromEntries(claims.map((c) => [c.id, { 判断: c.label, 证据: c.refs }]))),
  )
  await click('judge')
  assert.match(await page.locator('.summary').innerText(), /500\s*\/ 500/)
  assert.equal(await page.locator('.factItem').count(), 10)
  await page.keyboard.press('Escape')
  await click('upload')
  await click('files')
  await page.locator('#pick').setInputFiles(
    ['甲', '乙'].map((name, i) => ({
      name: name + '.json',
      mimeType: 'application/json',
      buffer: Buffer.from(i ? '[]' : '{"Q3":{"判断":"未知","证据":[]}}'),
    })),
  )
  await page.waitForSelector('.file')
  await click('judge')
  assert.equal(await page.locator('tbody tr').count(), 3)
  assert.match(await download('csv'), /"甲","50"/)
  await click('planning')
  assert.equal(await page.locator('tbody tr').count(), 0)
  await click('analysis')
  assert.equal(await page.locator('tbody tr').count(), 0)
  await click('facts')
  await click('page:1')
  assert.equal(await page.locator('tbody tr').count(), 3)
  await click('page:2')
  assert.match(await page.locator('.rules').innerText(), /证据标准/)
  await page.reload()
  assert.equal(await page.locator('tbody tr').count(), 3)
  await click('removeScores')
  await click('confirmScores')
  assert.equal(await page.locator('tbody tr').count(), 0)
  assert.deepEqual(errors, [])
  console.log('事实一致性浏览器测试通过')
} finally {
  await browser.close()
}
