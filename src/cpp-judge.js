import { score } from './score.js'
import { cases } from './cases.js'
const median = (arr) => arr.sort((a, b) => a - b)[arr.length >> 1]
function spawn(source) {
  const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
  const worker = new Worker(url)
  URL.revokeObjectURL(url)
  return worker
}
function request(worker, message, signal, timeout) {
  return new Promise((resolve, reject) => {
    const done = (result, error) => {
      clearTimeout(timer)
      signal.removeEventListener('abort', cancel)
      if (error) reject(Error(error))
      else resolve(result)
    }
    const cancel = () => done(null, '已取消评测')
    const timer = setTimeout(() => done({ timeout: true }), timeout)
    signal.addEventListener('abort', cancel, { once: true })
    worker.onmessage = (e) => done(e.data)
    worker.onerror = (e) => done(null, e.message || '评测环境启动失败')
    worker.postMessage(message)
  })
}
export async function compileCpp(job, signal) {
  const compiler = spawn(COMPILER)
  try {
    const { error, timeout, diagnostic, bytes, metrics } = await request(
      compiler,
      {
        code: job.code,
        ids: job.list.map((p) => p.id),
        assets: document.getElementById('clang').textContent,
      },
      signal,
      60000,
    )
    if (timeout || error) throw Error(error || 'C++ 编译超时，请检查代码后重试')
    if (diagnostic) return { diagnostic }
    const [module, reference] = await Promise.all([
      WebAssembly.compile(bytes),
      WebAssembly.compile(Uint8Array.from(atob(REFERENCE), (c) => c.charCodeAt(0))),
    ])
    return { module, reference, metrics }
  } finally {
    compiler.terminate()
  }
}

export async function judgeCpp({ module, reference, diagnostic, metrics }, p, signal, progress) {
  let worker,
    spent = 0
  const rows = []
  const id = Number(p.id.slice(1))
  try {
    for (const { args, expected, ...row } of cases(p.id)) {
      progress(row.label, rows.length)
      row.expected = expected
      row.error = diagnostic ? '编译失败' : spent >= 4000 ? '已用完单题执行预算' : ''
      const input = Int32Array.from(id === 3 || id === 5 || id === 6 ? args[0].flat() : args[0])
      const times = [],
        bases = []
      const run = async (target, limit) => {
        worker ??= spawn(RUNNER)
        const r = await request(
          worker,
          { module: target, id, input, param: args[1] ?? 0, stress: row.group === 2 },
          signal,
          limit + 50,
        )
        if (r.timeout || r.cost > limit) {
          worker.terminate()
          worker = null
          return { error: '超时', ms: limit, cost: limit }
        }
        return r
      }
      for (let i = 0; !row.error && i < (row.group === 2 ? 3 : 1); i++) {
        if (spent >= 4000) {
          row.error = '已用完单题执行预算'
          break
        }
        const r = await run(module, Math.min(800, 4000 - spent))
        if (r.peakBytes) row.peakBytes = Math.max(row.peakBytes || 0, r.peakBytes)
        spent += r.cost || 0
        if (r.ms != null) times.push(r.ms)
        row.actual = r.actual
        row.error = r.error || (r.actual === expected ? '' : '答案错误')
        if (!row.error && row.group === 2) {
          const ref = await run(reference, 800)
          if (ref.actual !== expected) throw Error('C++ 参考计时失败，请稍后重试')
          row.referenceBytes = Math.max(row.referenceBytes || 0, ref.peakBytes)
          bases.push(ref.ms)
        }
      }
      row.ok = !row.error
      row.ms = median(times)
      row.baseline = median(bases)
      rows.push(row)
    }
    return {
      ...score(p, rows, { measured: metrics?.[p.id], reference: CPP_METRICS[p.id], reason: metrics?.reason }),
      diagnostic,
    }
  } finally {
    worker?.terminate()
  }
}
