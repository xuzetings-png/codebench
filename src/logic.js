export const logicVersion = 'L01-v1'
export const logicTitle = '霜谷五座信标'
export const logicLimit =
  '限时 2 分钟，含思考与输出。到时必须停止思考，立即提交当前答案。只用题面信息，禁止使用代码、搜索或其他外部工具。'
export const logicRules = [
  '霜谷有五座信标，编号为 A、B、C、D、E。它们按某个未知顺序先后亮起，每座恰好亮一次，没有同时亮起的情况。第一个亮起的位次为 1，最后一个为 5。',
  '每座信标各留下左、右两句记录。第 3 个亮起的信标两句都为真，其余四座各有且仅有一句为真。记录所属的信标由行首字母标明，记录内容都描述这同一次亮灯过程。',
  '“早于”和“晚于”不要求紧邻。“相邻”指位次相差 1，“中间恰好隔一座”指位次相差 2。请还原每座信标的位次，并判断它的哪几句记录为真。',
]
export const beacons = ['A', 'B', 'C', 'D', 'E']
export const records = [
  ['B 早于 D', 'E 与 C 相邻'],
  ['A 第一个亮起', 'C 早于 D'],
  ['A 与 E 中间恰好隔一座', 'B 晚于 E'],
  ['A 早于 C', 'E 最后一个亮起'],
  ['D 第二个亮起', 'B 早于 C'],
]
export const logicFormat =
  '只提交一个 JSON 对象，用 A、B、C、D、E 作键。每项包含“位次”（1 至 5 的整数）和“真句”（字符串“左”“右”或“双”，分别表示仅左句真、仅右句真、两句都真）。未算出的字段可填 null。每座位次正确得 60 分，真句正确得 40 分，两项独立计分。无法解析为 JSON 对象计 0 分。'
export const logicPrompt = [
  '# CodeBench · ' + logicVersion + ' · ' + logicTitle + '（逻辑推理，500 分）',
  logicLimit,
  ...logicRules,
  '## 信标记录',
  ...records.map(([l, r], i) => beacons[i] + '　左句：' + l + '。右句：' + r + '。'),
  '## 作答要求',
  logicFormat,
].join('\n\n')

export function solveLogic() {
  const solutions = []
  function search(order) {
    if (order.length < 5) {
      for (const id of beacons) if (!order.includes(id)) search(order + id)
      return
    }
    const positions = beacons.map((id) => order.indexOf(id) + 1)
    const [a, b, c, d, e] = positions
    const pairs = [
      [b < d, Math.abs(e - c) === 1],
      [a === 1, c < d],
      [Math.abs(a - e) === 2, b > e],
      [a < c, e === 5],
      [d === 2, b < c],
    ]
    const result = {}
    for (const [i, [left, right]] of pairs.entries()) {
      const pos = positions[i]
      if (Number(left) + Number(right) !== (pos === 3 ? 2 : 1)) return
      result[beacons[i]] = { 位次: pos, 真句: left && right ? '双' : left ? '左' : '右' }
    }
    solutions.push(result)
  }
  search('')
  return solutions
}
export function evaluateLogic(source) {
  let input
  try {
    input = JSON.parse(source.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n\s*```$/i, '$1'))
  } catch {}
  const valid = input && typeof input === 'object' && !Array.isArray(input)
  const [expected] = solveLogic()
  let position = 0,
    truth = 0
  const rows = beacons.map((key) => {
    const answer = valid ? input[key] : null
    const pos = answer?.位次 === expected[key].位次 ? 60 : 0
    const side = answer?.真句 === expected[key].真句 ? 40 : 0
    position += pos
    truth += side
    return { key, actual: JSON.stringify(answer ?? null).slice(0, 120), pos, side, points: pos + side }
  })
  return {
    rows,
    position,
    truth,
    points: position + truth,
    correct: rows.filter((r) => r.points === 100).length,
    error: valid ? '' : '格式错误，请提交一个 JSON 对象。',
  }
}
