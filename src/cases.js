export function valleyBells(heights) {
  let total = 0
  for (let i = 0, j; i < heights.length; i = j) {
    j = i + 1
    while (heights[j] === heights[i]) j++
    const h = heights[i],
      w = j - i
    if (heights[i - 1] > h && heights[j] > h)
      total += Math.max(0, Math.min(w, heights[i - 1] - h) + Math.min(w, heights[j] - h) - w)
  }
  return total
}
export function sandSeals(marks, budget) {
  let used = 0,
    left = 0,
    best = 0
  const counts = new Map()
  function change(x, delta) {
    const a = counts.get(x) || 0,
      b = counts.get(-x) || 0
    used += Math.max(a + delta, b) - Math.max(a, b)
    if (b && !a) used++
    if (b && !(a + delta)) used--
    counts.set(x, a + delta)
  }
  for (let i = 0; i < marks.length; i++) {
    change(marks[i], 1)
    while (used > budget) change(marks[left++], -1)
    best = Math.max(best, i - left + 1)
  }
  return best
}
export function starGlow(events, d) {
  // Sweep by start time. For each color, keep a decreasing queue of dp + end.
  const byStart = events.map(([s, e, c, v]) => ({ s, e, c, v })).sort((a, b) => a.s - b.s)
  const byEnd = byStart.slice().sort((a, b) => a.e - b.e)
  const q = Array.from({ length: 7 }, () => []),
    head = Array(7).fill(0)
  let enter = 0,
    leave = 0,
    cold = 0,
    best = 0
  for (const t of byStart) {
    while (enter < byEnd.length && byEnd[enter].e < t.s) {
      const a = byEnd[enter++],
        line = q[a.c]
      while (line.length > head[a.c] && line[line.length - 1].key <= a.key) line.pop()
      line.push(a)
    }
    while (leave < enter && byEnd[leave].e < t.s - d) {
      const a = byEnd[leave++]
      cold = Math.max(cold, a.dp)
      if (q[a.c][head[a.c]] === a) head[a.c]++
    }
    let prev = cold
    for (let c = 1; c <= 6; c++) {
      const a = q[c][head[c]]
      if (c !== t.c && a) prev = Math.max(prev, a.key + d - t.s + 1)
    }
    t.dp = prev + t.v
    t.key = t.dp + t.e
    best = Math.max(best, t.dp)
  }
  return best
}
export const refs = { P01: valleyBells, P02: sandSeals, P03: starGlow }
export function cases(id) {
  let state = 429
  const rand = (n) => (((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32) * n) | 0
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i))
  const hills = (n) => seq(n, () => rand(6))
  const stamps = (n, m) => seq(n, () => (rand(m) + 1) * (rand(2) ? 1 : -1))
  const events = (n, t, w) =>
    seq(n, () => {
      const s = rand(t)
      return [s, s + rand(w), rand(6) + 1, rand(100) + 1]
    })
  let normal, edge, large
  if (id === 'P01') {
    normal = [
      [7, 5, 5, 5, 9],
      [3, 1, 1, 1, 1, 1, 3],
      [1, 0, 2, 0, 2, 0, 3],
      [6, 2, 2, 2, 2, 4],
      [8, 4, 4, 4, 4, 4, 7],
      [2, 1, 1, 1, 9, 9, 5, 6],
      ...[9, 20, 54, 199, 804, 2351].map(hills),
    ]
    edge = [
      [999],
      [5, 5, 5],
      [9, 6, 3, 0],
      [0, 0, 1, 1, 0],
      [1, 0, 1],
      [1e9, 0, 0, 1e9],
      [2, 1, 1, 2],
      [9, 8, 8, 8, 8, 8, 8, 8, 10],
    ]
    large = [
      hills(32000),
      seq(50000, (i) => (i % 2 ? 1e9 : 0)),
      [1e9, ...Array(49998).fill(1), 20000],
      hills(50000),
    ]
    ;[normal, edge, large] = [normal, edge, large].map((g) => g.map((a) => [a]))
  } else if (id === 'P02') {
    normal = [
      [[2, -2, 1, 2, -1], 4],
      [[1, 2, 3, 4, 5], 2],
      [[4, -2, 2, 2, 4, 2], 4],
      [[1, 1, 1, -1, -1, 2], 4],
      [[-4, 1, -4, 4, 1], 3],
      [[8, 1, 1, 8, -1, 2, 3], 4],
      ...[13, 49, 120, 281, 965, 2000].map((n) => [stamps(n, 16), rand(n) + 3]),
    ]
    edge = [
      [[8], 0],
      [[1, 1, 1], 1],
      [[-1e9, 1e9], 1],
      [[1, -1, -1, 1], 2],
      [[1, -1, 2, -2], 4],
      [[-4, -4, -2, -1], 2],
      [[4, -4, 4, -4, 4, -4], 4],
      [[1, -1, 1, 1, 1, 1], 3],
    ]
    large = [
      [stamps(25000, 700), 3200],
      [seq(30000, (i) => i + 1), 17000],
      [seq(30000, (i) => (i % 2 ? 1 : -1)), 15000],
      [stamps(30000, 70), 2079],
    ]
  } else {
    normal = [
      [
        [
          [1, 2, 2, 4],
          [2, 3, 1, 7],
          [4, 5, 5, 2],
        ],
        2,
      ],
      [
        [
          [2, 5, 1, 10],
          [2, 2, 2, 6],
          [3, 4, 2, 7],
        ],
        2,
      ],
      [
        [
          [5, 6, 1, 8],
          [1, 2, 1, 2],
          [3, 3, 4, 4],
        ],
        2,
      ],
      [
        [
          [1, 4, 3, 5],
          [2, 2, 5, 2],
          [3, 4, 6, 5],
          [5, 6, 1, 7],
        ],
        3,
      ],
      ...[6, 9, 20, 35, 60, 101, 201, 505].map((n, i) => [events(n, n * 3, 18), i + 2]),
    ]
    edge = [
      [[], 4],
      [
        [
          [1, 1, 4, 8],
          [2, 2, 4, 1],
        ],
        0,
      ],
      [[[0, 0, 1, 1]], 1e9],
      [
        [
          [1, 2, 4, 7],
          [2, 3, 1, 9],
        ],
        2,
      ],
      [
        [
          [2, 2, 1, 7],
          [2, 2, 1, 7],
        ],
        2,
      ],
      [
        [
          [1e9, 1e9, 4, 8],
          [0, 0, 4, 9],
        ],
        1e9,
      ],
      [seq(7, (i) => [i, i, (i % 2) + 1, 1e9]), 1e9],
      [
        [
          [3, 3, 2, 8],
          [0, 0, 2, 9],
          [1, 2, 2, 1],
        ],
        2,
      ],
    ]
    large = [
      [events(4000, 9600, 500), 30],
      [seq(6000, (i) => [6000 - i, 6000 - i, (i % 5) + 1, 1e9 - i]), 12],
      [events(6000, 100, 6000), 12],
      [events(6000, 90000, 8000), 320],
    ]
  }
  return [normal, edge, large].flatMap((g, i) =>
    g.map((args, j) => ({
      args,
      group: i,
      label: ['常规', '边界', '压力'][i] + ' ' + (j + 1),
      expected: refs[id](...args),
    })),
  )
}
