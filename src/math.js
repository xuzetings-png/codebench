export const mathTitle = '月湾三盏浮灯'
export const mathVersion = 'M01-v1'
export const mathLimit =
  '限时 2 分钟，含思考与输出。到时必须停止思考，立即提交当前答案。仅凭题面独立计算，禁止使用代码、计算器、搜索或其他外部工具。'
export const mathRules = [
  '月湾的圆形水道上有 12 个等距灯位，顺时针编号 1 至 12，相邻灯位之间的水道长度为 1。12 号与 1 号也相邻。',
  '每晚恰好点亮 3 个不同灯位，任意两个亮灯位不能相邻。符合要求的无序三元素集合称为一种布灯方案。只要亮灯编号集合不同就算不同方案，旋转或镜像后也按此规则区分。所有合法方案等可能。',
  '沿顺时针方向，从每盏亮灯到下一盏亮灯的水道各算一段，三段长度之和为 12。三段中最长的一段长度严格小于 6 时，称为“内湾夜”。',
  '巡灯船每晚只走一段。若最长段唯一，就走最长段；若最长段并列，就走最短段。三段等长时任选一段。',
]
export const mathQuestions = [
  ['Q1', '共有多少种合法布灯方案？', 80],
  ['Q2', '合法方案中，三段长度两两不同的有多少种？', 100],
  ['Q3', '合法方案中，属于内湾夜的有多少种？', 100],
  ['Q4', '已知今晚是内湾夜，三段长度两两不同的条件概率是多少？', 100],
  ['Q5', '从全部合法方案中等概率抽取一种，巡灯船行程长度的期望是多少？此问不限定内湾夜。', 120],
]
export const mathFormat =
  '只输出一个 JSON 对象，用 Q1 至 Q5 作键。前三问填 JSON 整数，后两问填形如 "a/b" 的分数字符串，a、b 为正整数，等值分数均可，不接受小数。未答可填 null。各问独立计分，无法解析为 JSON 对象计 0 分。'
function fraction(a, b) {
  let x = a,
    y = b
  while (y) [x, y] = [y, x % y]
  return a / x + '/' + b / x
}
// Enumerate numbered lamp sets so each outcome has equal weight.
export function solveMath() {
  let total = 0,
    distinct = 0,
    inner = 0,
    both = 0,
    distance = 0
  for (let a = 1; a <= 10; a++)
    for (let b = a + 1; b <= 11; b++)
      for (let c = b + 1; c <= 12; c++) {
        const [x, y, z] = [b - a, c - b, 12 + a - c].sort((m, n) => m - n)
        if (x < 2) continue
        total++
        const different = x < y && y < z
        if (different) distinct++
        if (z < 6) {
          inner++
          if (different) both++
        }
        distance += z === y ? x : z
      }
  return { Q1: total, Q2: distinct, Q3: inner, Q4: fraction(both, inner), Q5: fraction(distance, total) }
}
function equivalent(value, target) {
  if (typeof target === 'number') return value === target
  if (typeof value !== 'string' || !/^\s*\d+\s*\/\s*\d+\s*$/.test(value)) return false
  const [a, b] = value.split('/').map(BigInt)
  const [p, q] = target.split('/').map(BigInt)
  return b > 0n && a * q === b * p
}
function gradeMath(source, questions, expected) {
  let input
  try {
    input = JSON.parse(source.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n\s*```$/i, '$1'))
  } catch {}
  const valid = input && typeof input === 'object' && !Array.isArray(input)
  const rows = questions.map(([key, , max]) => {
    const answer = valid ? input[key] : null
    return {
      key,
      actual: JSON.stringify(answer ?? null).slice(0, 120),
      expected: expected[key],
      points: equivalent(answer, expected[key]) ? max : 0,
    }
  })
  const count = rows[0].points + rows[1].points + rows[2].points
  const probability = rows[3].points + rows[4].points
  return {
    rows,
    count,
    probability,
    points: count + probability,
    correct: rows.filter((r) => r.points).length,
    error: valid ? '' : '格式错误，请提交一个 JSON 对象。',
  }
}
// Independent, unordered gap classification for the post-submission explanation.
export const mathCases = [
  ['2, 2, 8', 12, 8],
  ['2, 3, 7', 24, 7],
  ['2, 4, 6', 24, 6],
  ['2, 5, 5', 12, 2],
  ['3, 3, 6', 12, 6],
  ['3, 4, 5', 24, 5],
  ['4, 4, 4', 4, 4],
]

const peakRules = [
  '云阶采峰仪从高度 0 出发，连续走 12 步，每步高度恰好增加 1 或减少 1。高度始终在 0 至 3 之间（含端点），第 12 步结束时回到 0。不同的升降序列算不同的合法轨迹。',
  '若第 i 步上升、第 i+1 步下降，则第 i 步结束时形成一个峰（1 ≤ i ≤ 11）。峰高为这时的高度。高度为 2 或 3 的峰称为高峰。同一高度在不同时刻形成的峰分别计数。',
  '只统计第 1 至第 11 步结束时高度为 0 的次数，称为中途回零次数。起点和终点不计。',
  '一次采样先从全部合法轨迹中等概率选一条，再从该轨迹的所有峰中等概率选一个。第 4、5 问都使用这一采样方式。',
]
const peakQuestions = [
  ['Q1', '共有多少条合法轨迹？', 120],
  ['Q2', '恰好中途回零一次的合法轨迹有多少条？', 160],
  ['Q3', '把每条合法轨迹的高峰个数相加，总数是多少？', 180],
  ['Q4', '一次采样选中高峰的概率是多少？', 240],
  ['Q5', '已知采样选中了高峰，所选轨迹恰好中途回零一次的条件概率是多少？', 300],
]

// Group by peak count so the second draw is weighted within each path.
function peakGroups() {
  const groups = new Map()
  function walk(step, height, up, k, high, returns) {
    if (step === 12) {
      if (height !== 0) return
      if (!groups.has(k)) groups.set(k, [k, 0, 0, 0, 0])
      const row = groups.get(k)
      row[1]++
      row[2] += high
      if (returns === 1) {
        row[3]++
        row[4] += high
      }
      return
    }
    if (height < 3) walk(step + 1, height + 1, true, k, high, returns)
    if (height > 0)
      walk(
        step + 1,
        height - 1,
        false,
        k + Number(up),
        high + Number(up && height >= 2),
        returns + Number(height === 1 && step < 11),
      )
  }
  walk(0, 0, false, 0, 0, 0)
  return [...groups.values()].sort((a, b) => a[0] - b[0])
}
const peakCases = peakGroups()
export function solvePeaks() {
  let paths = 0,
    once = 0,
    high = 0,
    weight = 0,
    joint = 0
  // A 12-step path has at most six peaks. 60 is divisible by every possible count.
  for (const [k, n, h, m, g] of peakCases) {
    paths += n
    once += m
    high += h
    weight += h * (60 / k)
    joint += g * (60 / k)
  }
  return { Q1: paths, Q2: once, Q3: high, Q4: fraction(weight, 60 * paths), Q5: fraction(joint, weight) }
}
// A design is the lexicographically first of its rotations and reflected rotations.
function design(s) {
  let best = s
  for (const word of [s, [...s].reverse().join('')]) {
    const doubled = word + word
    for (let i = 0; i < s.length; i++) {
      const candidate = doubled.slice(i, i + s.length)
      if (candidate < best) best = candidate
    }
  }
  return best
}

function ringStats() {
  const designs = new Map()
  function place(s, remaining) {
    if (s.length === 12) {
      if (s[0] === s[11]) return
      const id = design(s)
      designs.set(id, (designs.get(id) ?? 0) + 1)
      return
    }
    for (let i = 0; i < 3; i++) {
      const color = 'ABC'[i]
      if (!remaining[i] || s.endsWith(color)) continue
      remaining[i]--
      place(s + color, remaining)
      remaining[i]++
    }
  }
  place('', [4, 4, 4])
  let numbered = 0,
    full = 0,
    success = 0,
    pairs = 0,
    same = 0
  const groups = new Map()
  for (const [s, size] of designs) {
    numbered += size
    if (size === 24) full++
    const targets = new Map()
    let k = 0
    for (let i = 0; i < 12; i++) {
      const j = (i + 1) % 12
      if (s[(i + 11) % 12] === s[j] || s[(j + 1) % 12] === s[i]) continue
      const swapped = [...s]
      swapped[i] = s[j]
      swapped[j] = s[i]
      const dest = design(swapped.join(''))
      if (dest === s) continue
      k++
      targets.set(dest, (targets.get(dest) ?? 0) + 1)
    }
    const multiplicities = [...targets.values()].sort((a, b) => b - a)
    const collisions = multiplicities.reduce((total, n) => total + n * (n - 1), 0)
    success += k
    pairs += k * (k - 1)
    same += collisions
    const pattern = multiplicities.join('+')
    const key = size + ':' + pattern
    if (!groups.has(key)) groups.set(key, [size, k, pattern, collisions, 0])
    groups.get(key)[4]++
  }
  return {
    answers: {
      Q1: numbered,
      Q2: designs.size,
      Q3: full,
      Q4: fraction(success, 12 * designs.size),
      Q5: fraction(same, pairs),
    },
    cases: [...groups.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
  }
}
const ring = ringStats()
function makePaper(paper) {
  const countMax = paper.questions.slice(0, 3).reduce((s, q) => s + q[2], 0)
  const probMax = paper.questions.slice(3).reduce((s, q) => s + q[2], 0)
  const max = countMax + probMax
  const limit = mathLimit.replace('2 分钟', paper.minutes + ' 分钟')
  const prompt = [
    '# CodeBench · ' + paper.version + ' · ' + paper.title + '（数学能力，' + max + ' 分）',
    limit,
    ...paper.rules,
    '## 问题',
    ...paper.questions.map(([id, text, n]) => id + '（' + n + ' 分）　' + text),
    '## 作答要求',
    mathFormat,
  ].join('\n\n')
  return {
    countLabel: '组合计数',
    ...paper,
    max,
    countMax,
    probMax,
    limit,
    prompt,
    grade: (source) => gradeMath(source, paper.questions, paper.solve()),
  }
}
export const mathPapers = {
  math: makePaper({
    version: mathVersion,
    title: mathTitle,
    minutes: 2,
    scene: 8,
    rules: mathRules,
    questions: mathQuestions,
    solve: solveMath,
    probLabel: '概率与期望',
    cases: mathCases,
    headers: ['三段长度', '方案数', '单次行程'],
    description:
      '在环形水道的 12 个灯位中点亮 3 盏互不相邻的浮灯。计算布灯方案数、条件概率和巡灯船的平均行程。',
    notes: [
      '把三段按长度排序。每种长度组合的方案数等于不同排列数乘以 12，再除以 3，因为每组亮灯都可以从三盏灯中的任一盏开始记录。七种组合的方案数依次为 12、24、24、12、12、24、4。',
      '两两不同的长度组合为 (2,3,7)、(2,4,6)、(3,4,5)，各有 24 种。',
      '最长段严格小于 6 的组合为 (2,5,5)、(3,4,5)、(4,4,4)，分别有 12、24、4 种。',
      '只在内湾夜的 40 种方案中考虑，满足两两不同的有 24 种。',
      '按下表加权，行程总和为 640。注意 (2,5,5) 的最长段并列，船只走 2 个单位。',
    ],
  }),
  math2: makePaper({
    version: 'M02-v1',
    title: '云阶采峰仪',
    minutes: 3,
    scene: 9,
    rules: peakRules,
    questions: peakQuestions,
    solve: solvePeaks,
    probLabel: '两阶段采样',
    cases: peakCases,
    headers: ['峰数 k', '轨迹数', '高峰数', '回零一次轨迹数', '其中高峰数'],
    description:
      '从 12 步升降轨迹中抽取一条，再从中抽取一个峰。统计回零次数与高峰数量，计算两阶段采样下的概率和条件概率。',
    notes: [
      '从高度 0 开始逐步分支，越界即舍去，走满 12 步仅保留终点为 0 的轨迹。按总峰数 k 分类，轨迹数相加为 89。',
      '只在第 1 至第 11 步统计回零，符合条件的轨迹数为 1 + 10 + 15 + 2 = 28。',
      '每次由升转降时检查转折高度。按下表汇总高峰数，2 + 58 + 140 + 35 = 235。',
      '同组内的高峰总数除以该组每条轨迹的峰数 k，再对所有组求和。选中高峰的概率为 (2/2 + 58/3 + 140/4 + 35/5) ÷ 89。',
      '只取回零一次的轨迹，按同样方式加权。条件概率为 (2/2 + 28/3 + 48/4 + 8/5) ÷ (2/2 + 58/3 + 140/4 + 35/5)。',
    ],
  }),
  math3: makePaper({
    version: 'M03-v2',
    title: '霞港双拨灯环',
    minutes: 5,
    scene: 10,
    description:
      '把 12 盏三色灯排成环，识别旋转与镜像下的同款图案。再比较两次不同位置的交换，计算两次都成功时得到同款图案的概率。',
    rules: [
      '霞港有一圈 12 个灯位，沿顺时针编号 1 至 12。红、金、蓝三色各占 4 个灯位，同色灯不可相邻，12 号与 1 号也相邻。同色灯之间不作区分。每个符合条件的编号配色称为一个合法排法。',
      '两个合法排法能通过整圈旋转、镜像翻转或二者组合互相得到，就属于同一款。颜色名称不能互换。一款的大小是它包含的不同编号排法数。',
      '灯环共有 12 条边，每条边连接两个相邻灯位。拨动一条边，就是交换这两个灯位的颜色。当且仅当交换后仍合法，且不属于原款时，这次拨动才算成功。即使两条边在对称变换下等价，它们仍是两条不同的边。',
      '第 4、5 问都先从所有款中等概率抽取一款，再从该款的所有编号排法中等概率选一个作原排法。选边时不预先排除会失败的边。',
    ],
    questions: [
      ['Q1', '共有多少个合法的编号排法？', 200],
      ['Q2', '共有多少款？', 250],
      ['Q3', '大小恰好为 24 的款有多少款？', 300],
      ['Q4', '从 12 条边中等概率选一条拨动，成功的概率是多少？', 350],
      [
        'Q5',
        '从 12 条边中不放回地依次等概率抽取两条。分别在原排法的两份相同副本上各拨动其中一条，两条边可以共用端点。已知两次都成功，两个结果属于同一款的条件概率是多少？条件只在整个抽样结束后施加。',
        400,
      ],
    ],
    solve: () => ({ ...ring.answers }),
    countLabel: '对称计数',
    probLabel: '交换与条件概率',
    headers: ['款大小', '成功边数 k', '按目标款分组', '同款有序对', '款数'],
    cases: ring.cases,
    notes: [
      '按编号依次放灯，记录三色余量并排除与前一盏相同的颜色，最后检查首尾。也可按下表用款大小乘以对应款数再求和。',
      '对每个排法取顺读、逆读各 12 个起点的最小字典序串作为代表。相同代表只计一次。下表最后一列之和即为款数。',
      '大小为 24 要求 24 个变换结果两两不同。仅排除有旋转周期的款还不够，还要排除镜像对称的款。',
      '每款取一个代表即可，旋转与镜像只会重新编号边。逐边交换，排除相邻同色及回到原款的结果。按款数加权，共 168 条成功边，分母为 41 × 12。',
      '同一款有 k 条成功边时，可抽出 k(k−1) 个双成功有序对。若其中 n 条边到达同一目标款，该目标贡献 n(n−1) 对。按表中款数分别汇总，分子为 138，分母为 768。不能直接平均每款的条件概率。',
    ],
  }),
}
export const mathPrompt = mathPapers.math.prompt
export const evaluateMath = mathPapers.math.grade
