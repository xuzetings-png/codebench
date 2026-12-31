import { createToolchain } from '@live-codes/clang-wasm/toolchain'
import { analyze } from './complexity.js'
import { compile } from './cpp.js'

// All compiler inputs are local. Resolve the toolchain's asset URLs in the worker only.
self.onmessage = async ({ data: { assets, code, ids } }) => {
  try {
    const files = JSON.parse(assets)
    const baseUrl = 'https://compiler.invalid/'
    self.fetch = async (url) => {
      const name = String(url.url ?? url).slice(baseUrl.length)
      if (!Object.hasOwn(files, name)) throw Error('编译器资源缺失 ' + name)
      const b64 = files[name]
      const data = Uint8Array.fromBase64
        ? Uint8Array.fromBase64(b64)
        : Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
      return new Response(data, { headers: { 'Content-Length': String(data.length) } })
    }
    const tool = await createToolchain({ baseUrl })
    const output = await compile(tool, code, ids)
    if (output.bytes) output.metrics = analyze(code, 'cpp')
    postMessage(output)
  } catch (e) {
    postMessage({ error: '无法启动 C++ 编译器 · ' + String(e.message).slice(0, 220) })
  }
}
