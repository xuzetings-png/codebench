import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const port = Number(process.env.PORT || 4180)
createServer(async (req, res) => {
  if (!['/', '/index.html'].includes(req.url)) {
    res.writeHead(404)
    return res.end()
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(await readFile(new URL('dist/index.html', import.meta.url)))
}).listen(port, '127.0.0.1', () => console.log('CodeBench http://127.0.0.1:' + port))
