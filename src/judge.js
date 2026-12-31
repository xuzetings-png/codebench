import { analyze } from './complexity.js'
import { score } from './score.js'
export { score }
import { QuickJS } from 'quickjs-wasi'
import { cases, refs } from './cases.js'
const referenceMetrics = analyze(
  typeof JS_REFERENCE === 'string' ? JS_REFERENCE : Object.values(refs).join('\n'),
  'js',
)
const median = (times) => [...times].sort((a, b) => a - b)[Math.floor(times.length / 2)]
const message = (e) => String(e?.message || e).slice(0, 180)

export async function run(wasm, source, args, limit = 800) {
  let deadline = Infinity,
    started,
    callStart
  const vm = await QuickJS.create({
    wasm,
    memoryLimit: 64 * 1024 ** 2,
    interruptHandler: () => performance.now() > deadline,
  })
  try {
    const inputs = args.map((a) => vm.evalCode(JSON.stringify(a)))
    started = performance.now()
    deadline = started + limit
    const func = vm.evalCode(source, 'answer.js')
    if (!func.isFunction) return { error: '未找到指定的作答函数', fatal: true }
    callStart = performance.now()
    const value = vm.callFunction(func, vm.undefined, ...inputs)
    const end = performance.now()
    if (end > deadline) return { error: '超时', ms: limit }
    if (!value.isNumber) return { error: '返回值必须是 Number', ms: end - callStart, cost: end - started }
    const actual = value.toNumber()
    return {
      actual: Number.isSafeInteger(actual) ? actual : String(actual),
      peakBytes: vm._getMemory().buffer.byteLength,
      ms: end - callStart,
      cost: end - started,
    }
  } catch (e) {
    const now = performance.now()
    const timeout = now >= deadline || message(e).includes('interrupted')
    return timeout
      ? { error: '超时', ms: limit }
      : {
          error: message(e),
          fatal: callStart === undefined,
          ms: callStart == null ? 0 : now - callStart,
          cost: now - (started ?? now),
        }
  } finally {
    vm.dispose()
  }
}
export async function judge(wasm, p, code, progress = () => {}) {
  const source = '"use strict";\n' + code + '\n;typeof ' + p.fn + '==="function" ? ' + p.fn + ' : null'
  const reference = '(' + refs[p.id].toString() + ')'
  const rows = []
  let stop = '',
    spent = 0
  for (const { args, expected, ...row } of cases(p.id)) {
    progress(row.label, rows.length)
    const times = [],
      baselines = []
    row.expected = expected
    row.error = stop
    for (let i = 0; !row.error && i < (row.group === 2 ? 3 : 1); i++) {
      const result = await run(wasm, source, args, Math.min(800, 4000 - spent))
      if (result.peakBytes) row.peakBytes = Math.max(row.peakBytes || 0, result.peakBytes)
      spent += result.cost ?? result.ms ?? 0
      if (result.ms != null) times.push(result.ms)
      if (result.fatal) stop = result.error
      if (spent >= 4000) stop = '已用完单题执行预算'
      row.actual = result.actual
      row.error = result.error || (expected !== result.actual ? '答案错误' : '')
      if (row.error) break
      if (row.group === 2) {
        const base = await run(wasm, reference, args)
        if (base.actual !== expected) throw Error('参考计时失败，请关闭高负载程序后重试')
        row.referenceBytes = Math.max(row.referenceBytes || 0, base.peakBytes)
        baselines.push(base.ms)
      }
      if (stop && i < 2 && row.group === 2) row.error = stop
    }
    row.ok = !row.error
    row.ms = median(times)
    row.baseline = median(baselines)
    rows.push(row)
  }
  const metrics = analyze(code, 'js')
  return score(p, rows, {
    measured: metrics[p.id],
    reference: referenceMetrics[p.id],
    reason: metrics.reason,
  })
}
