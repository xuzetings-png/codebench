import { test } from 'node:test'
import assert from 'node:assert/strict'
import { evaluateFacts, factPrompt, claims } from '../src/facts.js'
const check = (answer) => evaluateFacts(JSON.stringify(answer))
const item = (判断, 证据) => ({ 判断, 证据 })
test('F01 固定材料和判分标准', () => {
  const all = check({
    Q1: item('支持', [3, 1, 2]),
    Q2: item('矛盾', [1, 2]),
    Q3: item('未知', []),
    Q4: item('矛盾', [4, 5]),
    Q5: item('支持', [4, 5, 6]),
    Q6: item('矛盾', [4, 5, 6, 7]),
    Q7: item('未知', []),
    Q8: item('支持', [4, 5, 6, 7]),
    Q9: item('未知', []),
    Q10: item('支持', [1, 2, 3]),
  })
  assert.deepEqual([all.points, all.verdict, all.evidence, all.correct], [500, 300, 200, 10])
  for (const c of claims) {
    assert.ok(factPrompt.includes(c.text))
    assert.ok(!factPrompt.includes(c.reason))
  }
  assert.match(factPrompt, /限时 2 分钟/)
})
test('F01 证据必须最少、完整、不重复，且判定必须正确', () => {
  for (const refs of [[1], [1, 1], [1, 2, 3], ['1', 2], null, undefined])
    assert.equal(check({ Q2: item('矛盾', refs) }).points, 30)
  assert.equal(check({ Q2: item('支持', [1, 2]) }).points, 0)
  assert.equal(check({ Q3: item('未知', [8]) }).points, 30)
  assert.equal(check({ Q3: item('未知', []), Q4: null }).points, 50)
  for (const bad of ['abc', '[]', 'null']) assert.ok(evaluateFacts(bad).error)
  assert.equal(evaluateFacts('```json\n{"Q7":{"判断":"未知","证据":[]}}\n```').points, 50)
})
