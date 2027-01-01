import { strict as assert } from 'node:assert'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { promptFor, problems } from '../src/problems.js'

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' })
try {
  const page = await browser.newPage()
  const url = 'http://127.0.0.1:' + (process.env.PORT || 4179)
  await page.goto(url)
  const click = (name) =>
    page
      .locator('[data-act="' + name + '"]:visible')
      .last()
      .click()
  const select = (lang) => page.locator('#language').selectOption(lang)
  assert.equal(await page.locator('#language').inputValue(), 'cpp')
  assert.equal((await fetch(url + '/judge', { method: 'POST' })).status, 403)
  for (const [lang, ext] of [
    ['python', 'py'],
    ['java', 'java'],
  ]) {
    await select(lang)
    const download = page.waitForEvent('download')
    await click('export:5')
    assert.equal(await readFile(await (await download).path(), 'utf8'), promptFor([problems[5]], lang))
    await click('upload')
    const file = 'tests/参考示例.' + ext
    if (lang === 'java') {
      await click('files')
      await page.locator('#pick').setInputFiles(file)
      await page.waitForSelector('.file')
    } else {
      await page.fill('#name', 'Python 验证')
      await page.fill('#pasted', '```python\n' + (await readFile(file, 'utf8')) + '\n```')
    }
    await click('judge')
    await page.waitForSelector('.summary,.error:not(:empty)', { timeout: 90000 })
    console.log(lang, (await page.locator('dialog').innerText()).slice(0, 260))
    assert.match(await page.locator('.summary').innerText(), /144\s*\/\s*144/)
    await page.keyboard.press('Escape')
    const stored = await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)),
      'codebench-' + lang + '-v1-runs',
    )
    assert.equal(stored.length, 1)
    for (const p of problems) {
      const t = stored[0].items[p.id]
      assert.ok(
        t.peakBytes &&
          t.referenceBytes &&
          t.ratio > 0 &&
          t.codeStats.measured.units === t.codeStats.reference.units,
      )
    }
  }
  await select('python')
  assert.match(await page.locator('tbody').innerText(), /Python 验证/)
  await select('cpp')
  assert.equal(await page.evaluate(() => localStorage.getItem('codebench-cpp-v1-runs')), null)
} finally {
  await browser.close()
}
