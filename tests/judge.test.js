import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { refs, cases } from '../src/cases.js'
import { problems, detect, extract, promptFor } from '../src/problems.js'
import { judge, run } from '../src/judge.js'
const wasm = await WebAssembly.compile(
  await readFile(new URL(import.meta.resolve('quickjs-wasi/quickjs.wasm'))),
)
const code = Object.values(refs).join('\n')
test('题包、解析与示例', () => {
  assert.deepEqual(
    detect(extract('答案\n```js\n' + code + '\n```', 'js'), 'js'),
    problems.map((p) => p.id),
  )
  for (const p of problems) {
    assert.ok(promptFor([p]).includes(p.fn))
    assert.equal(cases(p.id).length, 24)
    for (let [a, v] of p.examples) assert.equal(refs[p.id](...a), v)
  }
})
test('每题 1000 组独立小数据对拍', () => {
  let seed = 37
  const r = (n) => (seed = (seed * 16807) % 2147483647) % n
  for (let loop = 0; loop < 1000; loop++) {
    const h = Array.from({ length: 1 + r(12) }, () => r(4))
    let bells = 0
    for (let i = 0; i < h.length; i++) {
      let a = i,
        b = i
      while (h[a] === h[i]) a--
      while (h[b] === h[i]) b++
      if (h[a] - h[i] >= i - a && h[b] - h[i] >= b - i) bells++
    }
    assert.equal(refs.P01(h), bells)
    const m = h.map((x) => (x + 1) * (r(2) ? 1 : -1)),
      cap = r(12)
    let best = 0
    for (let i = 0; i < m.length; i++)
      for (let j = i + 1; j <= m.length; j++) {
        let cost = 0
        for (let x = 1; x <= 4; x++) {
          const t = m.slice(i, j)
          const pos = t.filter((v) => v === x).length,
            neg = t.filter((v) => v === -x).length
          cost += pos + neg - Math.min(pos, neg) + (pos && neg ? 1 : 0)
        }
        if (cost <= cap) best = Math.max(best, j - i)
      }
    assert.equal(refs.P02(m, cap), best)
    const jobs = h.slice(0, r(10)).map((c) => {
        const s = r(10)
        return [s, s + r(4), c + 1, 1 + r(8)]
      }),
      d = r(5)
    function search(last = -1, color = 0) {
      let ans = 0
      for (const [s, e, c, v] of jobs) {
        if (s <= last) continue
        const glow = color ? Math.max(0, last + d - s + 1) : 0
        if (glow && c === color) continue
        ans = Math.max(ans, v + glow + search(e, c))
      }
      return ans
    }
    assert.equal(refs.P03(jobs, d), search())
    const pulses = Array.from({ length: 1 + r(15) }, () => (1 + r(4)) * (r(2) ? 1 : -1))
    const k = r(4)
    let total = 0
    for (let a = 0; a < pulses.length; a++) {
      for (let b = a + 1; b <= pulses.length; b++) {
        const segment = pulses.slice(a, b)
        let triples = 0,
          valid = true
        for (const id of new Set(segment.map(Math.abs))) {
          const gate = segment.filter((x) => Math.abs(x) === id)
          if (gate.length === 3) triples++
          if (![2, 3].includes(gate.length) || gate.some((v, i) => v === gate[i - 1])) valid = false
        }
        if (valid && triples <= k) total += b - a
      }
    }
    assert.equal(refs.P04(pulses, k), total)
  }
})
test('类型、宿主隔离、超时和错误返回', async () => {
  for (const expr of [
    '()=>true',
    '()=>typeof fetch==="undefined" && typeof process==="undefined"?1:0',
    '()=>{while(true){}}',
  ]) {
    const ans = await run(wasm, '(' + expr + ')', [], 40)
    if (expr.includes('while')) assert.equal(ans.error, '超时')
    else if (expr.includes('fetch')) assert.equal(ans.actual, 1)
    else assert.ok(ans.error)
  }
  const empty = await judge(wasm, problems[0], 'function valleyBells(){return -1}')
  assert.equal(empty.points, 0)
  const bad = await judge(wasm, problems[0], 'function valleyBells(){return 0}')
  assert.equal(bad.parts[2], 0)
  assert.ok(bad.points > 0)
})
for (const p of problems)
  test(p.title + ' 真实评测', async () => {
    const result = await judge(wasm, p, code)
    console.log(
      p.id,
      result.points,
      result.ms,
      result.ratio,
      result.rows.find((r) => !r.ok),
    )
    assert.equal(result.passed, 24)
    assert.ok(result.peakBytes > 0 && result.referenceBytes > 0)
    assert.equal(result.codeStats.measured.units, result.codeStats.reference.units)
    assert.ok(result.points >= 0.9 * p.points && Number.isFinite(result.points))
  })
test('评分曲线与边界加权', async () => {
  const { score } = await import('../src/judge.js')
  const p = problems[1]
  const rows = cases(p.id).map(({ group }) => ({ group, ok: true, ms: 1, baseline: 1 }))
  assert.equal(score(p, rows).points, 1000)
  for (const row of rows) row.ms = 3
  assert.equal(score(p, rows).points, 947)
  for (const row of rows) row.ms = 5
  assert.equal(score(p, rows).points, 936)
  for (const i of [0, 1, 2, 12]) rows[i].ok = false
  assert.equal(score(p, rows).points, 756)
})
test('C++17 默认语言、代码块识别与所有非空题目组合', async () => {
  const cpp = await readFile('tests/参考示例.cpp', 'utf8')
  assert.deepEqual(
    detect(extract('答案\n```c++\n' + cpp + '\n```')),
    problems.map((p) => p.id),
  )
  assert.deepEqual(detect('// valleyBells()\nlong long starGlow(){}'), ['P03'])
  for (let mask = 1; mask < 1 << problems.length; mask++) {
    const list = problems.filter((p, i) => mask & (1 << i)),
      text = promptFor(list)
    assert.ok(text.includes('C++17'))
    for (const prompt of [text, promptFor(list, 'js')]) {
      const goal = prompt.split('## 作答要求')[0]
      assert.match(goal, /无论是否完成，都必须立即停止思考和优化/)
      for (const p of problems) {
        assert.equal(goal.includes(p.id + ' 限时 ' + p.answerMinutes + ' 分钟'), list.includes(p))
      }
      assert.match(goal, /解法耗时越短，得分越高/)
      assert.match(goal, /全部用例通过后才计速度分/)
      assert.match(goal, /速度分不设上限/)
      assert.match(goal, /内存奖励为基准分 × 10%/)
      assert.match(goal, /简洁度奖励为基准分 × 5%/)
      assert.match(goal, /110 分.*120 分/)
      assert.match(goal, /扣基准分 × 8%.*参考耗时/)
      assert.match(goal, /扣基准分 × 5%.*参考峰值/)
    }
    assert.ok(text.includes('共 ' + list.reduce((s, p) => s + p.points, 0) + ' 分'))
    for (const p of problems) {
      assert.equal(text.includes(p.signature), list.includes(p))
      assert.equal(text.includes(p.title), list.includes(p))
    }
  }
})

test('比参考解更快的全对解法可连续加分，无固定上限', async () => {
  const { score } = await import('../src/score.js')
  const p = { ...problems[0], points: 100 }
  const rows = cases(p.id).map(({ group }) => ({ group, ok: true, ms: 1, baseline: 1 }))
  const at = (ratio) =>
    score(
      p,
      rows.map((r) => ({ ...r, ms: ratio })),
    )
  for (const [ratio, points] of [
    [10, 93],
    [5, 94],
    [3, 95],
    [2, 96],
    [1, 100],
    [0.75, 104],
    [0.5, 110],
    [0.25, 120],
    [1 / 8, 130],
    [1 / 1024, 200],
    [2 ** -20, 300],
  ]) {
    const result = at(ratio)
    assert.equal(result.points, points)
    assert.equal(result.bonus, points - 100)
  }
  assert.equal(at(0).points, 100)
  assert.equal(at(0).bonus, 0)
  rows[0].ok = false
  assert.equal(at(0.001).parts[2], 0)
  assert.equal(at(0.001).bonus, 0)
})

test('五维奖励计算、独立门槛、缺失数据与未通过用例', async () => {
  const { score } = await import('../src/score.js')
  const p = problems[1]
  const rows = cases(p.id).map(({ group }) => ({
    group,
    ok: true,
    ms: 1,
    baseline: 2,
    peakBytes: 700,
    referenceBytes: 1000,
  }))
  const codeStats = { measured: { units: 80 }, reference: { units: 100 } }
  const grade = () => score(p, rows, codeStats)
  const s = grade()
  assert.equal(s.points, 1140)
  assert.equal(s.bonus, 140)
  assert.equal(Math.round(s.rewards.memory), 30)
  assert.equal(Math.round(s.rewards.concise), 10)
  assert.equal(score(p, rows).points, 1130)
  rows[23].peakBytes = 1100
  assert.equal(grade().points, 1105)
  codeStats.measured.units = 200
  assert.equal(grade().points, 1095)
  rows[23].peakBytes = 500
  codeStats.measured.units = 80
  rows[0].ok = false
  assert.equal(grade().bonus, 0)
  assert.equal(grade().parts[2], 0)
  assert.equal(grade().rewards.memory, 0)
  assert.equal(grade().rewards.concise, 0)
  rows[0].ok = true
  rows[20].referenceBytes = undefined
  assert.equal(grade().rewards.memory, 0)
})

test('语法树排除格式噪声，按题追踪辅助代码与嵌套', async () => {
  const { analyze } = await import('../src/complexity.js')
  const basic = 'long long valleyBells(const std::vector<int>& v){return v.size();}'
  const metrics = analyze(basic, 'cpp').P01
  const verbose =
    '#include <vector>\n// notes\nlong long valleyBells(const std::vector<int>& heights) {\n /* A */ return heights.size(); }'
  assert.deepEqual(analyze(verbose, 'cpp').P01, metrics)
  assert.deepEqual(analyze(verifiedMulti(), 'cpp').P01, metrics)
  function verifiedMulti() {
    return basic + '\nint g(int a){return a+1;} long long sandSeals(){return g(1);}'
  }
  const helper = 'int g(int a){return a+1;} ' + basic.replace('v.size()', 'g(v.size())')
  assert.ok(analyze(helper, 'cpp').P01.units > metrics.units)
  assert.ok(analyze('#define F 1\n' + basic, 'cpp').reason)
  for (const lang of ['cpp', 'js']) {
    const src = (lang === 'js' ? 'function' : 'int') + ' valleyBells(){while(1){if(1)return 2;}}'
    assert.equal(analyze(src, lang).P01.nesting, 2)
  }
  const js = 'const valleyBells=(a)=>a.length'
  assert.equal(
    analyze(js, 'js').P01.units,
    analyze('// hi\n' + js.replaceAll(/\ba\b/g, 'heights') + ';', 'js').P01.units,
  )
})
test('QuickJS 实测分配后释放的内存峰值', async () => {
  const a = await run(wasm, '()=>1', [])
  const b = await run(wasm, '()=>{let x=new Uint8Array(4*1024*1024);x[0]=1;return x[0]}', [])
  assert.equal(a.actual, b.actual)
  assert.ok(b.peakBytes > a.peakBytes + 3000000)
})

test('P05 小图逐时刻穷举所有相位，按三元组去重', () => {
  let seed = 2481
  const rand = (n) => (seed = (seed * 16807) % 2147483647) % n
  for (let trial = 0; trial < 1000; trial++) {
    const n = 1 + rand(6)
    const edges = Array.from({ length: rand(13) }, () => {
      const l = rand(6)
      return [l, l + 1 + rand(6 - l), 1 + rand(n), (1 + rand(n)) * (rand(2) ? 1 : -1)]
    })
    let total = 0
    for (let t = 0; t < 6; t++) {
      const active = edges.filter(([l, r]) => l <= t && t < r)
      const unseen = new Set(Array.from({ length: n }, (_, i) => i + 1))
      for (const first of unseen) {
        const component = new Set([first])
        for (const v of component) {
          unseen.delete(v)
          for (const [, , a, b] of active) {
            if (v === a) component.add(Math.abs(b))
            if (v === Math.abs(b)) component.add(a)
          }
        }
        if (component.size < 3) continue
        const constraints = active.filter(([, , a]) => component.has(a))
        const found = new Set()
        for (let code = 0; code < 3 ** component.size; code++) {
          const x = []
          let tmp = code
          for (const u of component) {
            x[u] = tmp % 3
            tmp = Math.floor(tmp / 3)
          }
          if (!constraints.every(([, , u, v]) => x[Math.abs(v)] === (4 + Math.sign(v) * x[u]) % 3)) continue
          for (const a of component)
            if (x[a] === 0)
              for (const b of component)
                if (x[b] === 1) for (const c of component) if (x[c] === 2) found.add(100 * a + 10 * b + c)
        }
        total += found.size
      }
    }
    assert.equal(refs.P05(edges, n), total, JSON.stringify(edges))
  }
})
test('P05 大整数上界与独立打包的参考解', async () => {
  const chain = Array.from({ length: 5999 }, (_, i) => [0, 300000, i + 1, i + 2])
  assert.equal(refs.P05(chain, 6000), 7200000000000000)
  const js = await readFile('tests/参考示例.js', 'utf8')
  assert.deepEqual(
    detect(js, 'js'),
    problems.map((p) => p.id),
  )
  const { analyze } = await import('../src/complexity.js')
  for (const [lang, source] of [
    ['js', js],
    ['cpp', await readFile('tests/参考示例.cpp', 'utf8')],
  ]) {
    const metrics = analyze(source, lang)
    assert.ok(metrics.P05?.units > 0, metrics.reason)
    assert.ok(metrics.P06?.units > 0, metrics.reason)
  }
})

test('P06 按相对音高分组，直接枚举三次出现并对中心去重', () => {
  function brute(notes, k) {
    let answer = 0
    for (let d = 1; d * 3 <= notes.length; d++) {
      const groups = new Map()
      for (let end = d - 1; end < notes.length; end++) {
        const key = notes
          .slice(end - d + 1, end + 1)
          .map(([h]) => h - notes[end][0])
          .join(',')
        if (!groups.has(key)) groups.set(key, [])
        groups.get(key).push(end)
      }
      for (const ends of groups.values()) {
        const plus = new Set(),
          minus = new Set()
        for (const i of ends)
          for (const j of ends)
            for (const t of ends) {
              if (j - i < d + notes[i][3] + notes[j][2] || t - j < d + notes[j][3] + notes[t][2]) continue
              if (notes[i][1] === notes[t][1] && notes[j][1] !== notes[i][1])
                (notes[i][1] === 1 ? plus : minus).add(j)
            }
        if (plus.size >= k !== minus.size >= k) answer += d
      }
    }
    return answer
  }
  let seed = 641
  const r = (n) => (seed = (seed * 16807) % 2147483647) % n
  for (let trial = 0; trial < 1000; trial++) {
    const n = 1 + r(22),
      guard = [1, 3, n + 1][trial % 3]
    let h = 0
    const notes = Array.from({ length: n }, (_, i) => [
      trial % 4 === 0 ? i : trial % 4 === 1 ? i % 2 : (h += r(5) - 2),
      r(2) ? 1 : -1,
      r(guard),
      r(guard),
    ])
    for (const k of [1, 2]) assert.equal(refs.P06(notes, k), brute(notes, k), JSON.stringify({ notes, k }))
  }
  const tests = cases('P06')
  assert.ok(tests.some((test) => test.expected > 2 ** 31))
  for (const {
    args: [notes],
  } of tests) {
    assert.ok(notes.length <= 28000)
    notes.forEach(([h, s, l, r], i) => {
      assert.ok(
        Math.abs(h) <= 1e9 && Math.abs(s) === 1 && Math.min(l, r) >= 0 && Math.max(l, r) <= notes.length,
      )
      if (i) assert.ok(Math.abs(h - notes[i - 1][0]) <= 2)
    })
  }
})

test('性能加减分独立计算，缺失项中立，全对优先', async () => {
  const { score } = await import('../src/score.js')
  const rows = cases('P02').map(({ group }) => ({
    group, ok: true, ms: 2, baseline: 1, peakBytes: 200, referenceBytes: 100,
  }))
  const grade = (changes) => score(problems[1], rows.map(r => ({ ...r, ...changes })))
  assert.deepEqual(grade().rewards, { speed: -40, memory: -25, concise: 0 })
  assert.equal(grade().points, 935)
  assert.equal(grade({ ms: 0.5 }).points, 1075)
  assert.equal(grade({ peakBytes: 60 }).points, 1000)
  assert.equal(grade({ baseline: undefined }).points, 975)
  assert.equal(grade({ referenceBytes: 0 }).points, 960)
  assert.equal(grade({ ms: 0, peakBytes: undefined }).points, 1000)
  assert.equal(grade({ ms: 4, peakBytes: 400 }).points, 903)
  for (const p of problems) {
    const worst = score(p, rows.map(r => ({ ...r, ms: 1e10, peakBytes: 1e10 })))
    const partial = score(p, rows.map((r, i) => ({ ...r, ok: i !== 0 })))
    assert.ok(worst.points > partial.points)
    assert.equal(partial.bonus, 0)
  }
})
