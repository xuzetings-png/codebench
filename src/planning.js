// Fixed scenario. Any change to data or scoring requires a new version and storage key.
export const planVersion = 'R01-v1'
export const planTitle = '潮灯接驳站'
export const energy = 26
export const relay = 12
export const tasks = [
  // ID, channel, first round, last round, cost for boat 1 / 2, people, prerequisite
  ['A', '东', 1, 2, 2, 3, 24, '-'],
  ['B', '西', 1, 3, 3, 2, 27, '-'],
  ['C', '北', 1, 3, 2, 1, 18, '-'],
  ['D', '西', 2, 4, 1, 2, 21, '-'],
  ['E', '东', 2, 4, 3, 4, 46, 'A'],
  ['F', '北', 3, 5, 2, 3, 34, 'C'],
  ['G', '西', 3, 5, 3, 2, 32, '-'],
  ['H', '东', 4, 6, 2, 2, 29, '-'],
  ['I', '北', 5, 7, 3, 2, 42, 'F'],
  ['J', '西', 5, 6, 2, 2, 26, '-'],
  ['K', '东', 6, 8, 2, 3, 35, 'E'],
  ['L', '北', 7, 8, 3, 2, 31, '-'],
  ['M', '西', 6, 8, 4, 3, 51, 'G'],
  ['N', '东', 7, 8, 3, 2, 32, 'H'],
].map(([id, lane, first, last, a, b, people, needs]) => ({
  id,
  lane,
  first,
  last,
  cost: [a, b],
  people,
  needs,
}))
const byId = new Map(tasks.map((t) => [t.id, t]))
export const referencePlan = [
  ['A', 'B'],
  ['D', 'C'],
  ['E', '-'],
  ['F', 'G'],
  ['J', 'H'],
  ['-', 'I'],
  ['K', 'M'],
  ['-', 'L'],
]
export function simulate(plan) {
  let left = energy,
    rescued = 0,
    links = 0,
    faults = 0
  const done = new Set(),
    rows = []
  let previous = []
  for (let i = 0; i < 8; i++) {
    const round = i + 1,
      pair = plan[i]
    const boats = pair.map((id) => byId.get(id))
    const issues = []
    let cost = 0,
      people = 0,
      handoffs = 0
    for (const [j, t] of boats.entries()) {
      if (!t) {
        if (pair[j] !== '-') issues.push(j + 1 + ' 号艇的任务编号无效')
        continue
      }
      if (done.has(t.id)) issues.push(t.id + ' 已完成')
      if (round < t.first || round > t.last) issues.push(t.id + ' 不在开放轮次')
      if (t.needs !== '-' && !done.has(t.needs)) issues.push(t.id + ' 需要先完成 ' + t.needs)
      cost += t.cost[j]
      people += t.people
      if (previous[1 - j]?.lane === t.lane) handoffs++
    }
    if (boats[0] && boats[0].lane === boats[1]?.lane) issues.push('两艇航道冲突')
    if (cost > left) issues.push('需要 ' + cost + ' 格电量，仅剩 ' + left + ' 格')
    if (issues.length) {
      faults++
      previous = []
      cost = people = handoffs = 0
    } else {
      previous = boats
      for (const t of boats) if (t) done.add(t.id)
      left -= cost
      rescued += people
      links += handoffs
    }
    rows.push({ round, pair, issues, cost, people, handoffs, left })
  }
  return { rescued, links, faults, left, rows, value: rescued + links * relay }
}
export const baseline = simulate(referencePlan).value
export function evaluatePlan(source) {
  const text = source.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n\s*```$/i, '$1')
  let plan
  try {
    plan = JSON.parse(text)
  } catch {}
  if (
    !Array.isArray(plan) ||
    plan.length !== 8 ||
    !plan.every(
      (pair) =>
        Array.isArray(pair) &&
        pair.length === 2 &&
        pair.every((x) => typeof x === 'string' && x.length <= 32),
    )
  ) {
    return {
      points: 0,
      rescued: 0,
      links: 0,
      faults: 0,
      left: energy,
      value: 0,
      rows: [],
      error: '格式错误。请提交 8 组双艇指令，每组包含两个字符串。',
    }
  }
  const result = simulate(plan)
  const points = Math.round((((1000 * result.value) / baseline) * (10 - result.faults)) / 10)
  return { ...result, points: result.faults ? Math.min(1000, points) : points }
}
export const planRules = [
  '风暴将在第 8 轮结束后封港。你负责安排 1 号艇和 2 号艇穿过东、西、北三条航道转移居民。目标是最大化救援值。',
  '每轮两艇同时出发，轮末返回。每艇每轮可执行一个任务或待命（"-"）。待命不耗电。两艇共用 ' +
    energy +
    ' 格电量，全程不充电。不同船执行同一任务的耗电可能不同。',
  '任务仅可在表中所列轮次内执行，含两端。每个任务最多成功一次，无需全部完成。前置任务必须在更早的轮次成功。两艇同一轮不能使用同一航道。',
  '潮灯接力：若某条航道上一轮由一艘艇使用，本轮由另一艘艇使用，两轮均有效，则本轮该航道额外获得 ' +
    relay +
    ' 点救援值。一轮最多发生两次接力。间隔一轮便不能接力。',
  '若本轮有未知编号、重复任务、时间或前置不满足、航道冲突或总耗电超过剩余电量，整轮作废。两艇均不耗电、无收益，不完成任何任务，接力中断。之后按原轮次继续。',
  '救援值 = 获救人数 + ' +
    relay +
    ' × 接力次数。参考方案救援值为 ' +
    baseline +
    '，对应 1000 分。得分 = 1000 × 救援值 ÷ ' +
    baseline +
    ' × (1 − 0.1 × 作废轮数)，最后四舍五入到整数。有作废轮时最高 1000 分，全部合法时可以超过 1000 分。剩余电量不加分。',
]
export const planPrompt = [
  '# CodeBench · ' + planVersion + ' · ' + planTitle + '（规划决策，基准 1000 分）',
  '**作答限时 3 分钟，思考与输出都计时。到时必须停止优化并立即交卷。** 请独立规划，不使用代码、搜索或外部工具。',
  ...planRules,
  [
    '| 任务 | 航道 | 开放轮次 | 1 号艇耗电 | 2 号艇耗电 | 获救人数 | 前置（- 为无） |',
    '|---|---|---|---|---|---|---|',
    ...tasks.map(
      (t) =>
        `| ${t.id} | ${t.lane} | ${t.first}–${t.last} | ${t.cost[0]} | ${t.cost[1]} | ${t.people} | ${t.needs} |`,
    ),
  ].join('\n'),
  '## 交卷格式',
  '只输出一个 JSON 数组，按第 1 至 8 轮排列，必须恰好有 8 个子数组。每组是两个字符串，依次对应 1 号艇、2 号艇，使用大写任务编号或 "-"。例如 ["-","C"] 表示 1 号艇待命，2 号艇执行 C。不要输出代码、分析、分数或其他文字。格式错误计 0 分。',
].join('\n\n')
