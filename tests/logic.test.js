import { test } from 'node:test'
import assert from 'node:assert/strict'
import { solveLogic, logicPrompt, evaluateLogic } from '../src/logic.js'
const answer = {
  A: { 位次: 1, 真句: '左' },
  B: { 位次: 3, 真句: '双' },
  C: { 位次: 4, 真句: '右' },
  D: { 位次: 5, 真句: '左' },
  E: { 位次: 2, 真句: '右' },
}
test('L01 仅有一个符合全部条件的排列', () => {
  assert.deepEqual(solveLogic(), [answer])
  assert.equal(evaluateLogic(JSON.stringify(answer)).points, 500)
  assert.match(logicPrompt, /限时 2 分钟/)
  assert.ok(!logicPrompt.includes('AEBCD'))
})
test('L01 位次和真句独立得分，错误格式、漏答和类型错误', () => {
  const r = evaluateLogic('{"A":{"位次":"1","真句":"左"},"C":{"位次":4,"真句":"双"},"D":null}')
  assert.deepEqual([r.position, r.truth, r.correct, r.points], [60, 40, 0, 100])
  for (const v of ['[]', 'null', 'abc']) assert.ok(evaluateLogic(v).error)
  assert.equal(evaluateLogic('```json\n{"B":{"位次":3,"真句":"双"}}\n```').points, 100)
})
