// Every invocation uses its own initialized instance, including timed batches.
export function execute(module, id, input, param, stress = false) {
  const denied = () => {
    throw Error('不支持系统调用或标准输入输出')
  }
  const stub = Object.create(null)
  for (const item of WebAssembly.Module.imports(module)) {
    if (item.module !== 'wasi_snapshot_preview1' || item.kind !== 'function') throw Error('不支持外部依赖')
    stub[item.name] = denied
  }
  function prepare() {
    const { exports: api } = new WebAssembly.Instance(module, { wasi_snapshot_preview1: stub })
    const offset = api.buffer(input.length)
    new Int32Array(api.memory.buffer, offset, input.length).set(input)
    api.init(id, input.length)
    return api
  }
  const started = performance.now()
  const first = prepare()
  const before = performance.now()
  const actual = first.solve(id, param)
  let ms = performance.now() - before
  // WebAssembly linear memory only grows. The final capacity is its high-water mark.
  let peakBytes = first.memory.buffer.byteLength
  if (stress && ms < 1) {
    // Isolate setup from timing. Accumulate enough work for a coarse browser clock.
    const count = Math.max(1, Math.min(8, Math.floor((16 * 1024 ** 2) / first.memory.buffer.byteLength)))
    let total = 0,
      repeats = 0
    do {
      const batch = Array.from({ length: count }, prepare)
      const begin = performance.now()
      for (const api of batch) {
        if (api.solve(id, param) !== actual) throw Error('多次运行结果不一致')
      }
      total += performance.now() - begin
      for (const api of batch) peakBytes = Math.max(peakBytes, api.memory.buffer.byteLength)
      repeats += count
    } while (total < 1 && repeats < 64 && performance.now() - started < 80)
    ms = total / repeats
  }
  return { actual: Number(actual), ms, peakBytes, cost: performance.now() - started }
}
