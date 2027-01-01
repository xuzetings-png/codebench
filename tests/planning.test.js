import { test } from 'node:test'
import assert from 'node:assert/strict'
import { baseline, evaluatePlan, referencePlan, planPrompt, tasks } from '../src/planning.js'
const grade = (...pairs) =>
  evaluatePlan(JSON.stringify(Array.from({ length: 8 }, (_, i) => [...(pairs[i] ?? '--')])))

test('固定任务、参考分和超额奖励', () => {
  assert.equal(tasks.length, 14)
  assert.equal(baseline, 440)
  const r = evaluatePlan(JSON.stringify(referencePlan))
  assert.deepEqual([r.points, r.rescued, r.links, r.left, r.faults], [1000, 416, 2, 0, 0])
  assert.equal(grade('A-', 'EB', 'DC', 'FG', 'JI', 'HM', '-N', 'K-').points, 1166)
  assert.equal(grade().points, 0)
  assert.ok(planPrompt.includes('3 分钟'))
  assert.ok(!planPrompt.includes(JSON.stringify(referencePlan)))
})
test('冲突整轮回滚，禁止同轮解锁、重复任务与超支', () => {
  const r = grade('AB', 'BD', 'DC')
  assert.equal(r.rows[1].people, 0)
  assert.equal(r.rows[1].left, 22)
  assert.equal(r.rows[2].handoffs, 0)
  assert.equal(r.faults, 1)
  assert.equal(grade('--', 'AE').faults, 1)
  assert.equal(grade('DC').faults, 1)
  assert.equal(grade('A-', 'A-').faults, 1)
  assert.equal(grade('ZZ').faults, 1)
  const over = grade('AB', 'DC', 'E-', 'FG', 'JH', '-I', 'KM', 'NL')
  assert.equal(over.rows[7].left, 2)
  assert.match(over.rows[7].issues.join(''), /电量/)
  assert.equal(over.points, Math.round(((1000 * over.value) / 440) * 0.9))
})
test('接力逐航道判定，支持 JSON 围栏，拒绝非法结构', () => {
  assert.equal(grade('A-', 'EB', 'DC', 'FG', 'JI').rows[4].handoffs, 2)
  assert.equal(evaluatePlan('```json\n' + JSON.stringify(referencePlan) + '\n```').points, 1000)
  for (const bad of ['[]', '{}', 'null', 'bad', JSON.stringify(Array(8).fill([1, 2]))]) {
    assert.ok(evaluatePlan(bad).error)
  }
})
