// Frozen input and marking scheme. Version both together.
export const dataVersion = 'D01-v2'
export const dataTitle = '潮汐票仓·双时点清算'
export const orderHeaders = ['批次', '初始站', '张数', '面值', '最后有效轮']
export const orders = [
  ['A', '东', 5, 7, 2],
  ['D', '东', 6, 13, 4],
  ['G', '东', 7, 17, 7],
  ['B', '南', 4, 11, 2],
  ['E', '南', 8, 8, 5],
  ['H', '南', 6, 19, 7],
  ['C', '西', 6, 9, 3],
  ['F', '西', 7, 14, 5],
  ['I', '西', 5, 16, 7],
]
export const slipHeaders = ['单号', '轮次', '站点', '操作', '目标站或原单', '张数']
export const slips = [
  ['T01', 1, '东', '售', '—', 7],
  ['T02', 1, '南', '调', '西', 6],
  ['T03', 1, '西', '售', '—', 4],
  ['T04', 1, '东', '调', '南', 3],
  ['T05', 2, '西', '售', '—', 7],
  ['T06', 2, '南', '售', '—', 5],
  ['T07', 2, '东', '退', 'T01', 4],
  ['T08', 2, '东', '调', '西', 4],
  ['T09', 2, '南', '退', 'T06', 3],
  ['T10', 2, '西', '调', '南', 3],
  ['T11', 3, '西', '售', '—', 13],
  ['T12', 3, '东', '售', '—', 5],
  ['T13', 3, '南', '售', '—', 9],
  ['T14', 3, '西', '退', 'T05', 4],
  ['T15', 3, '西', '调', '东', 6],
  ['T16', 3, '南', '调', '西', 2],
  ['T17', 4, '东', '售', '—', 8],
  ['T18', 4, '南', '退', 'T13', 4],
  ['T19', 4, '西', '售', '—', 6],
  ['T20', 4, '东', '退', 'T12', 5],
  ['T21', 4, '东', '调', '南', 6],
  ['T22', 4, '西', '退', 'T05', 4],
  ['T23', 4, '南', '退', 'T06', 2],
  ['T24', 5, '南', '售', '—', 7],
  ['T25', 5, '东', '售', '—', 4],
  ['T26', 5, '西', '退', 'T19', 3],
  ['T27', 5, '西', '调', '东', 4],
  ['T28', 5, '南', '退', 'T13', 3],
  ['T29', 5, '南', '调', '西', 4],
  ['T30', 6, '西', '售', '—', 3],
  ['T31', 6, '东', '售', '—', 5],
  ['T32', 6, '东', '退', 'T25', 2],
  ['T33', 6, '东', '售', '—', 5],
  ['T34', 6, '南', '售', '—', 3],
]
export const dataRules = [
  '三座渡站共用一套潮汐票。请复核第 3 轮和第 6 轮的期末账，核算各站六轮净收入。每张票始终保留原批次、面值和有效期，初始没有在途票。',
  '1. 每轮开始，先接收上一轮调出的全部票，再将各站所有过期票报废，随后按表二顺序执行本轮各单。最后有效轮当天仍可使用。在途过期票于到站时计入报废。每轮最后一单处理完即为期末，此时当轮调出的票仍在途。',
  '2. 售和调都从本站现货中优先取最后有效轮最早的票，同轮到期按批次字母升序，可以跨批。现货不足则整单驳回，不改变任何账目。售按面值收款，调立即出库、下轮到达目标站，不计收入。',
  '3. 退只针对本站指定的成功售单，按原单实际取票顺序从后往前退，跳过已退的票。超过该单剩余可退张数则整单驳回，不改变任何账目。成功时按原面值全额退款，即使已过期也退款。未过期的票立即回到本站，可用于后续单据，已过期的立即计入报废。',
  '4. 货值为票的面值之和。站点净收入为该站累计售票款减累计退款。现货不含在途票、已售票或报废票。所有金额用整数元表示。',
]
export const dataFields = [
  ['rejected', '全部驳回单号，按执行顺序组成字符串数组', 200],
  ['midStock', '第 3 轮期末三站现货总值', 100],
  ['midTransit', '第 3 轮期末在途总值', 100],
  ['expired', '六轮累计报废张数', 100],
  ['refund', '六轮累计退款金额', 100],
  ['east', '东站六轮净收入', 100],
  ['south', '南站六轮净收入', 100],
  ['west', '西站六轮净收入', 100],
  ['finalStock', '第 6 轮期末三站现货总值', 100],
]
const table = (columns, rows) =>
  [columns, columns.map(() => '---'), ...rows].map((row) => '| ' + row.join(' | ') + ' |').join('\n')
export const dataPrompt = [
  '# CodeBench · ' + dataVersion + ' · ' + dataTitle + '（数据分析，1000 分）',
  '**限时 3 分钟，含思考与输出。时间一到必须停止思考，立即提交当前答案。** 只用题面数据独立计算，禁止使用代码、计算器、搜索或其他外部工具。',
  ...dataRules,
  '## 表一 · 初始票仓',
  table(orderHeaders, orders),
  '## 表二 · 六轮流水',
  table(slipHeaders, slips),
  '## 交卷格式',
  '只输出一个 JSON 对象，不要输出分析、代码或额外字段。按以下英文键名作答。除 rejected 外，值均为 JSON 整数。未算出的字段可以填 null。每项独立判分，完全正确才得该项分数，无法解析为 JSON 对象计 0 分。',
  dataFields.map(([key, label, n]) => '- ' + key + '（' + n + ' 分）：' + label).join('\n'),
].join('\n\n')

export function audit() {
  const stock = { 东: [], 南: [], 西: [] }
  const net = { 东: 0, 南: 0, 西: 0 }
  for (const [lot, site, n, price, last] of orders) stock[site].push(...Array(n).fill({ lot, price, last }))
  const sales = new Map()
  const rejected = []
  const value = (tickets) => tickets.reduce((sum, t) => sum + t.price, 0)
  const inventory = () => value(Object.values(stock).flat())
  let transit = [],
    expired = 0,
    refund = 0,
    midStock,
    midTransit
  for (let round = 1; round <= 6; round++) {
    for (const [dest, tickets] of transit) stock[dest].push(...tickets)
    transit = []
    for (const site of Object.keys(stock)) {
      const valid = stock[site].filter((t) => t.last >= round)
      expired += stock[site].length - valid.length
      stock[site] = valid
    }
    for (const [id, r, site, op, target, n] of slips) {
      if (r !== round) continue
      const local = stock[site]
      if (op === '退') {
        const sale = sales.get(target)
        if (sale?.site !== site || sale.tickets.length < n) {
          rejected.push(id)
          continue
        }
        const returned = sale.tickets.splice(-n)
        refund += value(returned)
        net[site] -= value(returned)
        for (const t of returned) {
          if (t.last < round) expired++
          else local.push(t)
        }
      } else {
        if (local.length < n) {
          rejected.push(id)
          continue
        }
        local.sort((a, b) => a.last - b.last || a.lot.localeCompare(b.lot))
        const tickets = local.splice(0, n)
        if (op === '调') transit.push([target, tickets])
        else {
          sales.set(id, { site, tickets })
          net[site] += value(tickets)
        }
      }
    }
    if (round === 3) {
      midStock = inventory()
      midTransit = value(transit.flatMap(([, tickets]) => tickets))
    }
  }
  return {
    rejected,
    midStock,
    midTransit,
    expired,
    refund,
    east: net.东,
    south: net.南,
    west: net.西,
    finalStock: inventory(),
  }
}
export function evaluateData(source) {
  let input
  try {
    input = JSON.parse(source.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n\s*```$/i, '$1'))
  } catch {}
  const valid = input && typeof input === 'object' && !Array.isArray(input)
  const expected = audit()
  const rows = dataFields.map(([key, label, max]) => {
    const value = valid && Object.hasOwn(input, key) ? input[key] : null
    const ok = Array.isArray(expected[key])
      ? Array.isArray(value) &&
        value.length === expected[key].length &&
        value.every((v, i) => v === expected[key][i])
      : value === expected[key]
    const actual =
      typeof value === 'object' &&
      value !== null &&
      !(Array.isArray(value) && value.length <= 9 && value.every((x) => typeof x === 'string'))
        ? '类型错误'
        : JSON.stringify(value).slice(0, 120)
    return { key, label, max, actual, expected: JSON.stringify(expected[key]), points: ok ? max : 0 }
  })
  const points = rows.reduce((n, r) => n + r.points, 0)
  return {
    points,
    rows,
    correct: rows.filter((r) => r.points).length,
    error: valid ? '' : '格式错误，请提交一个 JSON 对象。',
  }
}
