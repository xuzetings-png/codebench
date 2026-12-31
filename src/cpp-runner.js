import { execute } from './cpp-run.js'
self.onmessage = ({ data: { module, id, input, param, stress } }) => {
  try {
    postMessage(execute(module, id, input, param, stress))
  } catch (e) {
    postMessage({ error: '运行错误 · ' + String(e.message).slice(0, 110) })
  }
}
