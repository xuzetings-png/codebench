import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { detectivePrompt, detectivePapers } from '../src/detective.js'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 1420, height: 930 } })
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => (window.copied = t) } }),
  )
  await page.goto(new URL('../dist/index.html#detective', import.meta.url).href)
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
  assert.equal(await page.evaluate(() => window.copied), detectivePrompt)
  assert.equal(await download('exportPlan'), detectivePrompt)
  await click('brief')
  assert.match(await page.locator('dialog').innerText(), /纸袋过秤/)
  await click('upload')
  await page.fill('#name', '测试模型')
  await page.fill('#pasted', JSON.stringify({失窃时间:'20:13',在场者:'BC',藏匿袋:'红',作案人:'C',口供矛盾者:'B'}))
  await click('judge')
  assert.match(await page.locator('.summary').innerText(), /500\s*\/ 500/)
  assert.equal(await page.locator('.factItem').count(), 5)
  await page.keyboard.press('Escape')
  await click('upload')
  await click('files')
  await page.locator('#pick').setInputFiles(
    ['甲', '乙'].map((name, i) => ({
      name: name + '.json',
      mimeType: 'application/json',
      buffer: Buffer.from(i ? '[]' : '{"作案人":"C"}'),
    })),
  )
  await page.waitForSelector('.file')
  await click('judge')
  assert.equal(await page.locator('tbody tr').count(), 3)
  assert.match(await download('csv'), /"甲","140"/)
  await click('paper:detective2')
  await page.setViewportSize({ width: 390, height: 844 })
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 390)
  await page.setViewportSize({ width: 1420, height: 930 })
  const k2 = detectivePapers.detective2
  assert.equal(await page.locator('tbody tr').count(), 0)
  await click('copyPlan')
  assert.equal(await page.evaluate(() => window.copied), k2.prompt)
  assert.equal(await download('exportPlan'), k2.prompt)
  await click('brief')
  assert.match(await page.locator('dialog').innerText(), /三条证词/)
  await click('upload')
  await page.fill('#name', '测试模型')
  await page.fill('#pasted', JSON.stringify(Object.fromEntries(k2.questions.map(q => [q[0], q[3]]))))
  await page.locator('#pasted').press('Enter')
  assert.match(await page.locator('.summary').innerText(), /1000\s*\/ 1000/)
  await page.keyboard.press('Escape')
  assert.match(await download('csv'), /"K02-v1","测试模型","1000","360","640"/)
  await click('page:2')
  assert.match(await page.locator('.rules').innerText(), /前两问共 360 分/)
  await click('page:1')
  assert.equal(await page.locator('tbody tr').count(), 1)
  await click('paper:detective')
  assert.equal(await page.locator('tbody tr').count(), 3)
  await click('planning')
  assert.equal(await page.locator('tbody tr').count(), 0)
  await click('analysis')
  assert.equal(await page.locator('tbody tr').count(), 0)
  await click('facts')
  assert.equal(await page.locator('tbody tr').count(), 0)
  await click('detective')
  await click('page:1')
  assert.equal(await page.locator('tbody tr').count(), 3)
  await click('page:2')
  assert.match(await page.locator('.rules').innerText(), /时间线与物证核查/)
  await page.reload()
  assert.equal(await page.locator('tbody tr').count(), 3)
  await click('removeScores')
  await click('confirmScores')
  assert.equal(await page.locator('tbody tr').count(), 0)
  assert.deepEqual(errors, [])
  console.log('侦探破案浏览器测试通过')
} finally {
  await browser.close()
}
