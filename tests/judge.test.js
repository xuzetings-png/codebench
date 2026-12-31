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
  assert.equal(score(p, rows).points, 950)
  for (const row of rows) row.ms = 5
  assert.equal(score(p, rows).points, 900)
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
  for (let mask = 1; mask < 8; mask++) {
    const list = problems.filter((p, i) => mask & (1 << i)),
      text = promptFor(list)
    assert.ok(text.includes('C++17'))
    for (const prompt of [text, promptFor(list, 'js')]) {
      const goal = prompt.split('## 作答要求')[0]
      assert.match(goal, /解法耗时越短，得分越高/)
      assert.match(goal, /全部用例通过后才计速度分/)
      assert.match(goal, /速度分不设上限/)
      assert.match(goal, /内存奖励为基准分 × 10%/)
      assert.match(goal, /简洁度奖励为基准分 × 5%/)
      assert.match(goal, /110 分.*120 分/)
      assert.match(goal, /线性递减.*5 倍/)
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
    [10, 90],
    [5, 90],
    [3, 95],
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
    assert.equal(result.bonus, Math.max(0, points - 100))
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
  assert.equal(grade().points, 1110)
  codeStats.measured.units = 200
  assert.equal(grade().points, 1100)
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
