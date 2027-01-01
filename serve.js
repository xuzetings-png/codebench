import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { problems } from './src/problems.js'
import { judgeNative } from './runner/local.js'

const port = Number(process.env.PORT || 4179)
let running = false
createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  const send = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(data))
  }
  const host = req.headers.host
  if (!['127.0.0.1:' + port, 'localhost:' + port].includes(host))
    return send(403, { error: '仅允许本机访问' })
  if (req.method === 'POST' && req.url === '/judge') {
    if (
      req.headers.origin !== 'http://' + host ||
      req.headers['x-codebench'] !== '1' ||
      req.headers['content-type'] !== 'application/json'
    )
      return send(403, { error: '请从本地评测台提交' })
    let body = ''
    try {
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 1600000) return send(413, { error: '文件过大' })
      }
      const { language, id, code } = JSON.parse(body)
      const problem = problems.find((p) => p.id === id)
      if (
        !problem ||
        !['java', 'python'].includes(language) ||
        typeof code !== 'string' ||
        !code.trim() ||
        Buffer.byteLength(code) > 262144
      )
        return send(400, { error: '请检查语言、题号和代码大小' })
      if (running) return send(409, { error: '已有本机评测在运行，请稍后重试' })
      const controller = new AbortController()
      res.on('close', () => controller.abort())
      running = true
      try {
        send(200, await judgeNative(language, code, problem, controller.signal))
      } finally {
        running = false
      }
    } catch (e) {
      if (!res.destroyed) send(400, { error: e.message })
    }
    return
  }
  if (!['GET', 'HEAD'].includes(req.method) || !['/', '/index.html'].includes(req.url))
    return send(404, { error: '页面不存在' })
  try {
    const html = await readFile(new URL('dist/index.html', import.meta.url))
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(html)
  } catch {
    send(503, { error: '请先运行 npm run build' })
  }
}).listen(port, '127.0.0.1', () => console.log('CodeBench http://127.0.0.1:' + port))
