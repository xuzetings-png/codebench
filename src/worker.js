import { judge } from './judge.js'
import { problems } from './problems.js'
import bytes from 'quickjs-wasi/quickjs.wasm'
const ready = WebAssembly.compile(bytes)
self.onmessage = async ({ data: { code, id } }) => {
  try {
    const result = await judge(
      await ready,
      problems.find((p) => p.id === id),
      code,
      (label, index) => postMessage({ label, index }),
    )
    postMessage({ result })
  } catch (e) {
    postMessage({ error: String(e.message).slice(0, 200) })
  }
}
