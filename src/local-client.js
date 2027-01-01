export async function judgeLocal(language, code, p, signal, progress) {
  if (location.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(location.hostname))
    throw Error('请运行 npm start 并打开 http://127.0.0.1:4179 评测 Python 和 Java。')
  progress('本机运行并校验参考解', 0)
  const res = await fetch('/judge', {
    method: 'POST',
    signal,
    redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'X-CodeBench': '1' },
    body: JSON.stringify({ language, code, id: p.id }),
  })
  if (!res.headers.get('content-type')?.includes('application/json'))
    throw Error('请通过 npm start 启动新版本地服务。')
  const data = await res.json()
  if (!res.ok) throw Error(data.error || '本机评测失败')
  progress('已完成', 24)
  return data
}
