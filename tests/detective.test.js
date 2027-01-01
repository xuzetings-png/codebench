import { test } from 'node:test'
import assert from 'node:assert/strict'
import { detectivePapers, detectivePrompt, evaluateDetective, questions, template } from '../src/detective.js'

test('K01 逐个枚举发袋、失窃和口供，案卷只有一种解', () => {
  const times = [[2, 9], [8, 15], [11, 18], [16, 22]]
  const minute = 17 - 4
  const present = [...'ABCD'].filter((_, i) => times[i][0] < minute && minute < times[i][1]).join('')
  const statements = [times[1][0] < times[0][1], times[3][0] < times[1][1],
    times[0][1] < times[2][0], times[3][0] < times[2][1]]
  const falseIds = [...'ABCD'].filter((_, i) => !statements[i]).join('')
  const bags = { 红: [82, 88, 0], 蓝: [94, 94, 0], 白: [73, 79, 6], 黄: [86, 90, 4] }
  const solutions = []
  for (const colors of ['白红蓝黄', '白蓝红黄']) {
    if (bags[colors[1]][0] <= bags[colors[2]][0]) continue
    for (const id of present) {
      const color = colors['ABCD'.indexOf(id)]
      if (Object.entries(bags).every(([c, [a,b,n]]) => b - a === n + (color === c ? 6 : 0)))
        solutions.push(['20:' + minute, present, color, id, falseIds])
    }
  }
  assert.deepEqual(solutions, [questions.map(q => q[3])])
  assert.ok(detectivePrompt.endsWith(template))
  assert.equal(evaluateDetective(template).points, 0)
  assert.equal(evaluateDetective(JSON.stringify(Object.fromEntries(questions.map(q => [q[0], q[3]])))).points, 500)
})
test('K01 部分得分、类型和非法输入', () => {
  const r = evaluateDetective('```json\n{"失窃时间":"20:13","作案人":"C","在场者":["BC"]}\n```')
  assert.deepEqual([r.timeline, r.deduction, r.points, r.correct], [80, 140, 220, 2])
  for (const v of ['[]', 'null', 'abc']) assert.ok(evaluateDetective(v).error)
})

test('K02 全部 24 条路线中恰有两条符合铃声，证词与换岗确定唯一作案组合', () => {
  const paper = detectivePapers.detective2
  const routes = {}
  const solutions = []
  const delay = { 北: 2, 东: 5, 南: 8, 西: 11 }
  const sent = [1, 4, 7, 10]
  let checked = 0
  function search(route) {
    if (route.length < 4) {
      for (const station of Object.keys(delay)) if (!route.includes(station)) search(route + station)
      return
    }
    checked++
    const arrivals = sent.map((t, i) => t + delay[route[i]])
    if ([...arrivals].sort((a, b) => a - b).join() !== '6,9,15,18') return
    const key = arrivals[0] < arrivals[1] ? '一筒先到路线' : '二筒先到路线'
    assert.ok(!routes[key])
    routes[key] = route
    const bell = (station) => arrivals[route.indexOf(station)]
    const claims = [bell('东') < bell('南'), bell('西') === 18, arrivals[2] < arrivals[3]]
    if (claims.filter(Boolean).length !== 2) return
    arrivals.forEach((at, i) => {
      if (sent[i] <= 2 || sent[i] >= 8 || at < 12 || at >= 19) return
      const staff = { 北: 'E', 东: 'F', 南: 'G', 西: 'H' }
      if (at >= 11) [staff.东, staff.南] = [staff.南, staff.东]
      if (at >= 14) [staff.南, staff.西] = [staff.西, staff.南]
      solutions.push({ 错证人: '甲乙丙'[claims.indexOf(false)], 送出者: 'ABCD'[i], 接应者: staff[route[i]] })
    })
  }
  search('')
  assert.equal(checked, 24)
  assert.equal(Object.keys(routes).length, 2)
  assert.equal(solutions.length, 1)
  const answer = { ...routes, ...solutions[0] }
  assert.deepEqual(answer, Object.fromEntries(paper.questions.map(q => [q[0], q[3]])))
  assert.equal(paper.grade(JSON.stringify(answer)).points, 1000)
  assert.equal(paper.grade(JSON.stringify(routes)).points, 360)
  assert.equal(paper.grade(paper.template).points, 0)
  assert.ok(paper.grade('[]').error)
  assert.ok(paper.prompt.endsWith(paper.template))
  for (const [, , , , note] of paper.questions) assert.ok(!paper.prompt.includes(note))
})
