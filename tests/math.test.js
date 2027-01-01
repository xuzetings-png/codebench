import { test } from 'node:test'
import assert from 'node:assert/strict'
import { solveMath, mathPrompt, evaluateMath, mathCases } from '../src/math.js'
test('M01 枚举编号与按三段长度分类的结果一致', () => {
  const answer = solveMath()
  assert.deepEqual(answer, { Q1: 112, Q2: 72, Q3: 40, Q4: '3/5', Q5: '40/7' })
  const cases = []
  for (let a = 2; a <= 4; a++)
    for (let b = a; b <= (12 - a) / 2; b++) {
      const c = 12 - a - b
      const count = a === c ? 4 : a === b || b === c ? 12 : 24
      cases.push([[a, b, c].join(', '), count, b === c ? a : c])
    }
  assert.deepEqual(cases, mathCases)
  assert.equal(cases.reduce((sum, [, n, d]) => sum + n * d, 0) * 7, answer.Q1 * 40)
  assert.match(mathPrompt, /限时 2 分钟/)
  assert.ok(!mathPrompt.includes(answer.Q5))
  assert.equal(evaluateMath(JSON.stringify(answer)).points, 500)
})
test('M01 分数等值与类型、缺答、零分母、精度和格式', () => {
  const grade = (o) => evaluateMath(JSON.stringify(o))
  assert.equal(grade({ Q1: 112, Q2: '72', Q4: '6/10', Q5: '80 / 14' }).points, 300)
  for (const q of ['0/0', '3/0', '-3/-5', '3//5', 0.6, '60000000000000001/100000000000000000', null, []])
    assert.equal(grade({ Q4: q }).points, 0)
  for (const v of ['[]', 'null', 'abc']) assert.ok(evaluateMath(v).error)
  assert.equal(evaluateMath('```json\n{"Q3":40}\n```').points, 100)
})

import { mathPapers, solvePeaks } from '../src/math.js'
test('M02 全部二进制升降序列独立核对轨迹和采样权重', () => {
  const cases = {}
  for (let mask = 0; mask < 4096; mask++) {
    const h = [0]
    for (let i = 0; i < 12; i++) h.push(h[i] + ((mask >> i) & 1 ? 1 : -1))
    if (h[12] || Math.max(...h) > 3 || Math.min(...h) < 0) continue
    const peaks = h.filter((v, i) => v > h[i - 1] && v > h[i + 1])
    const k = peaks.length,
      high = peaks.filter((v) => v >= 2).length
    const row = (cases[k] ??= [k, 0, 0, 0, 0])
    row[1]++
    row[2] += high
    if (h.filter((v) => v === 0).length === 3) {
      row[3]++
      row[4] += high
    }
  }
  const paper = mathPapers.math2
  assert.deepEqual(Object.values(cases), paper.cases)
  const expected = { Q1: 89, Q2: 28, Q3: 235, Q4: '187/267', Q5: '359/935' }
  assert.deepEqual(solvePeaks(), expected)
  assert.equal(paper.grade(JSON.stringify(expected)).points, 1000)
  assert.equal(paper.grade('{"Q4":"374/534","Q5":"28/89"}').points, 240)
  assert.equal(paper.grade(JSON.stringify(solveMath())).points, 0)
  assert.match(paper.prompt, /限时 3 分钟/)
  assert.ok(!paper.prompt.includes(expected.Q5))
})

test('M03-v2 通过独立色位集合和无序边对验证五问', () => {
  // Pick two disjoint independent sets of four positions, then fill the remainder.
  const masks = []
  for (let i = 0; i < 4096; i++) {
    if (i & ((i << 1) | (i >> 11))) continue
    if (i.toString(2).split('1').length === 5) masks.push(i)
  }
  const ids = new Map()
  const reps = []
  for (const a of masks)
    for (const b of masks) {
      if (a & b || !masks.includes(4095 - a - b)) continue
      const word = Array.from({ length: 12 }, (_, i) => (a & (1 << i) ? 'R' : b & (1 << i) ? 'G' : 'B'))
      if (ids.has(word.join(''))) continue
      const id = reps.length
      reps.push(word)
      for (let start = 0; start < 12; start++)
        for (const dir of [1, -1]) {
          ids.set(word.map((_, i) => word[(start + dir * i + 12) % 12]).join(''), id)
        }
    }
  let full = 0,
    ok = 0,
    both = 0,
    same = 0
  for (const [id, word] of reps.entries()) {
    if ([...ids.values()].filter((n) => n === id).length === 24) full++
    const seen = []
    for (let i = 0; i < 12; i++) {
      const j = (i + 1) % 12,
        copy = [...word]
      copy.splice(i, 1, word[j])
      copy.splice(j, 1, word[i])
      const dest = ids.get(copy.join(''))
      if (dest === undefined || dest === id) continue
      ok++
      for (const other of seen) {
        both++
        if (other === dest) same++
      }
      seen.push(dest)
    }
  }
  assert.deepEqual([ids.size, reps.length, full, ok, both, same], [804, 41, 28, 168, 384, 69])
  const paper = mathPapers.math3
  assert.deepEqual(paper.solve(), { Q1: 804, Q2: 41, Q3: 28, Q4: '14/41', Q5: '23/128' })
  const r = paper.grade(
    JSON.stringify({
      Q1: ids.size,
      Q2: reps.length,
      Q3: full,
      Q4: ok + '/' + 12 * reps.length,
      Q5: same + '/' + both,
    }),
  )
  assert.deepEqual([r.count, r.probability, r.points], [750, 750, 1500])
  assert.equal(paper.grade('{"Q1":1620,"Q2":720,"Q3":270,"Q4":"293/2160","Q5":"20043/586"}').points, 0)
  assert.match(paper.prompt, /限时 5 分钟/)
  assert.ok(!paper.prompt.includes('23/128'))
})
