import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { dataPrompt, audit } from '../src/analysis.js'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 1420, height: 930 } })
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => (window.copied = t) } }),
  )
  await page.goto(new URL('../dist/index.html#analysis', import.meta.url).href)
  const click = async (a) =>
    ((await page.locator('dialog').isVisible()) ? page.locator('dialog') : page)
      .locator('[data-act="' + a + '"]')
      .first()
      .click()
  const download = async (a) => {
    const [f] = await Promise.all([page.waitForEvent('download'), click(a)])
    return readFile(await f.path(), 'utf8')
  }
  const oldKey = 'codebench-D01-v1-runs'
  const legacy = JSON.stringify([{ name: '旧模型', points: 1000, time: Date.now() }])
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [oldKey, legacy])
  await click('copyPlan')
  assert.equal(await page.evaluate(() => window.copied), dataPrompt)
  assert.equal(await download('exportPlan'), dataPrompt)
  await click('brief')
  assert.equal(await page.locator('.missions tbody tr').count(), 43)
  await click('upload')
  await page.fill('#name', '测试模型')
  await page.fill('#pasted', JSON.stringify(audit()))
  await click('judge')
  assert.match(await page.locator('.summary').innerText(), /9\s*\/ 9/)
  assert.equal(await page.locator('.audit tbody tr').count(), 9)
  await page.keyboard.press('Escape')
  await click('upload')
  await click('files')
  await page.locator('#pick').setInputFiles(
    ['甲', '乙'].map((name, i) => ({
      name: name + '.json',
      mimeType: 'application/json',
      buffer: Buffer.from(i ? '[]' : '{"refund":356}'),
    })),
  )
  await page.waitForSelector('.file')
  await click('judge')
  assert.equal(await page.locator('tbody tr').count(), 3)
  assert.match(await download('csv'), /"甲","100"/)
  await click('planning')
  assert.equal(await page.locator('tbody tr').count(), 0)
  await click('analysis')
  await click('page:1')
  assert.equal(await page.locator('tbody tr').count(), 3)
  assert.match(await page.locator('details').textContent(), /旧模型/)
  await click('page:2')
  assert.match(await page.locator('.rules').innerText(), /难度/)
  await page.reload()
  assert.equal(await page.locator('tbody tr').count(), 3)
  await click('removeScores')
  await click('confirmScores')
  assert.equal(await page.locator('tbody tr').count(), 0)
  assert.equal(await page.evaluate((k) => localStorage.getItem(k), oldKey), legacy)
  assert.deepEqual(errors, [])
  console.log('数据分析浏览器测试通过')
} finally {
  await browser.close()
}
