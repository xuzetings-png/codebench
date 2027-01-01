import { test } from 'node:test'
import assert from 'node:assert/strict'
import { audit, dataPrompt, evaluateData } from '../src/analysis.js'

const expected = {
  rejected: ['T11', 'T17', 'T22', 'T31'],
  midStock: 3 * 17 + 5 * 19 + 4 * 14 + 5 * 16,
  midTransit: 2 * 9 + 2 * 13 + 8 + 2 * 14 + 19,
  expired: 2 + 1 + 2 + 5 + 2 + 3,
  refund: 40 + 29 + 37 + 38 + 81 + 26 + 47 + 24 + 34,
  east: 61 - 40 + 81 - 81 + 68 - 34 + 87,
  south: 55 - 29 + 83 - 38 - 26 + 77 - 24 + 57,
  west: 36 + 70 - 37 + 89 - 47 + 51,
  finalStock: 3 * 16 + 19,
}
test('D01 固定结算结果与人工逐单核算一致', () => {
  assert.deepEqual(audit(), expected)
  assert.equal(evaluateData(JSON.stringify(expected)).points, 1000)
  assert.ok(dataPrompt.includes('限时 3 分钟'))
  assert.ok(!dataPrompt.includes('356'))
})
test('D01 缺项、类型、顺序、格式和部分分', () => {
  assert.equal(evaluateData('{"midStock":282}').points, 100)
  assert.equal(
    evaluateData(JSON.stringify({ ...expected, rejected: [...expected.rejected].reverse(), west: '162' }))
      .points,
    700,
  )
  assert.equal(evaluateData('```json\n{"refund":356}\n```').points, 100)
  for (const text of ['[]', 'null', '分析过程', '{"refund":null}']) assert.equal(evaluateData(text).points, 0)
})
