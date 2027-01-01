import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { planPrompt, referencePlan } from '../src/planning.js'
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 1420, height: 930 } })
  page.setDefaultTimeout(4500)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => (window.copied = t) } }),
  )
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  const click = async (a) =>
    ((await page.locator('dialog').isVisible()) ? page.locator('dialog') : page)
      .locator('[data-act="' + a + '"]')
      .first()
      .click()
  const download = async (a) => {
    const [f] = await Promise.all([page.waitForEvent('download'), click(a)])
    return readFile(await f.path(), 'utf8')
  }
  await click('planning')
  await click('copyPlan')
  assert.equal(await page.evaluate(() => window.copied), planPrompt)
  assert.equal(await download('exportPlan'), planPrompt)
  await click('brief')
  assert.equal(await page.locator('.missions tbody tr').count(), 14)
  await click('upload')
  await page.fill('#name', '测试模型')
  await page.fill('#pasted', JSON.stringify(referencePlan))
  await click('judge')
  assert.match(await page.locator('.summary').innerText(), /1000/)
  assert.equal(await page.locator('.planStep').count(), 8)
  await page.keyboard.press('Escape')
  await click('upload')
  await click('files')
  await page
    .locator('#pick')
    .setInputFiles(
      ['甲', '乙'].map((name, i) => ({
        name: name + '.json',
        mimeType: 'application/json',
        buffer: Buffer.from(i ? '[]' : JSON.stringify(referencePlan)),
      })),
    )
  await page.waitForSelector('.file')
  await click('judge')
  assert.equal(await page.locator('tbody tr').count(), 3)
  assert.match(await download('csv'), /格式错误/)
  await click('rename:0')
  await page.fill('#newName', '已改名')
  await page.press('#newName', 'Enter')
  await click('page:1')
  assert.match(await page.locator('tbody').innerText(), /已改名/)
  await click('planRun:0')
  await page.keyboard.press('Escape')
  await click('page:2')
  assert.match(await page.locator('.rules').innerText(), /440/)
  await page.reload()
  await click('planning')
  assert.equal(await page.locator('tbody tr').count(), 3)
  await click('page:0')
  await click('upload')
  await page.click('#name')
  const options = page.locator('.recentList:visible [role=option]')
  assert.equal(await options.first().evaluate((el) => el.lastChild.textContent), '已改名')
  await page.fill('#name', '改名')
  await page.press('#name', 'ArrowDown')
  await page.press('#name', 'Enter')
  assert.equal(await page.inputValue('#name'), '已改名')
  await page.keyboard.press('Escape')
  await click('planning')
  await click('removeScores')
  await click('confirmScores')
  assert.equal(await page.locator('tbody tr').count(), 0)
  await click('page:0')
  assert.equal(await page.evaluate(() => localStorage.getItem('codebench-cpp-v1-runs')), null)
  assert.deepEqual(errors, [])
  console.log('规划浏览器测试通过')
} finally {
  await browser.close()
}
