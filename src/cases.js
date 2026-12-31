export function tailLamps(wind) {
  let total = 0
  for (let i = 0; i < wind.length; ) {
    if (wind[i] === 0) {
      i++
      continue
    }
    const start = i++
    while (i < wind.length && Math.sign(wind[i]) === Math.sign(wind[start])) i++
    total += Math.min(i - start, Math.abs(wind[i - 1])) * (wind[i] === 0 ? 2 : 1)
  }
  return total
}

export function rivetRoute(tiles, budget) {
  const count = new Int32Array(60001)
  let best = 0,
    left = 0
  for (let i = 0; i < tiles.length; i++) {
    const n = count[tiles[i]]++
    if (n % 3 === 0 || n === 1) budget--
    while (budget < 0) {
      const k = --count[tiles[left++]]
      if (k % 3 === 0 || k === 1) budget++
    }
    best = Math.max(best, i - left + 1)
  }
  return best
}

export function lunarRelay(trips, d) {
  const queue = Array.from({ length: 9 }, () => [])
  const head = Array(9).fill(0)
  const sorted = trips.slice().sort((a, b) => a[0] - b[0])
  let best = 0
  for (let i = 0; i < sorted.length; ) {
    const t = sorted[i][0],
      pending = []
    // Finalize every arrival at t before inserting it, so a same-time trip cannot be reused.
    while (i < sorted.length && sorted[i][0] === t) {
      const [, a, b, v] = sorted[i++],
        q = queue[a]
      while (head[a] < q.length && q[head[a]][0] < t - d) head[a]++
      const value = v + (head[a] < q.length ? q[head[a]][1] + t - 1 : 0)
      best = Math.max(best, value)
      pending.push([b, value - t])
    }
    for (const [b, key] of pending) {
      const q = queue[b]
      while (q.length > head[b] && q[q.length - 1][1] <= key) q.pop()
      q.push([t, key])
    }
  }
  return best
}

export const refs = { P01: tailLamps, P02: rivetRoute, P03: lunarRelay }
export function cases(id) {
  let seed = 13579
  const rand = (n) => (seed = (seed * 48271) % 2147483647) % n
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i))
  const winds = (n) => seq(n, () => rand(11) - 5)
  const route = (n, k) => seq(n, () => 1 + rand(k))
  const trips = (n) => seq(n, () => [rand(n * 3), 1 + rand(8), 1 + rand(8), rand(1000) + 1])
  const sizes = [5, 7, 10, 12, 18, 29, 31, 63, 100, 128, 250, 400]
  let groups
  if (id === 'P01')
    groups = [
      sizes.map((n) => [winds(n)]),
      [[], [0], [1], [-2, 0, 0], [1, -2, 3, -4], [2, 2, 1, 0], [-1e9, 1e9, 0], [0, -1, 0, -2, 0]].map((w) => [
        w,
      ]),
      [
        winds(40000),
        seq(50000, () => 1e9),
        seq(50000, (i) => (i % 2 ? 5 : -1)),
        seq(50000, (i) => (i % 10 ? -3 : 0)),
      ].map((w) => [w]),
    ]
  if (id === 'P02')
    groups = [
      sizes.map((n, i) => [route(n, i + 2), Math.ceil(n / 3)]),
      [
        [[], 9],
        [[2], 0],
        [[60000], 1],
        [[1, 1], 1],
        [[4, 4, 4], 2],
        [[3, 3, 3, 3], 2],
        [[1, 1, 3, 1, 1, 1], 3],
        [[3, 4, 5], 60000],
      ],
      [
        [route(30000, 60000), 9000],
        [route(30000, 40), 123],
        [seq(30000, () => 7), 2000],
        [seq(30000, (i) => i + 1), 19000],
      ],
    ]
  if (id === 'P03')
    groups = [
      sizes.map((n, i) => [trips(n), 5 + 3 * i]),
      [
        [[], 1],
        [[[0, 1, 1, 1]], 0],
        [
          [
            [0, 1, 2, 2],
            [0, 2, 3, 9],
          ],
          4,
        ],
        [
          [
            [1, 1, 2, 8],
            [2, 3, 4, 8],
          ],
          4,
        ],
        [
          [
            [1, 1, 2, 8],
            [4, 2, 3, 9],
          ],
          3,
        ],
        [
          [
            [1, 1, 2, 8],
            [5, 2, 3, 9],
          ],
          3,
        ],
        [
          [
            [1, 2, 2, 3],
            [1, 2, 2, 3],
          ],
          0,
        ],
        [seq(9, (i) => [i, 1, 1, 1e9]), 1],
      ],
      [
        [trips(6000), 80],
        [seq(6000, (i) => [6000 - i, 2, 2, 1e9]), 1],
        [seq(6000, (i) => [1, (i % 8) + 1, 2, i + 1]), 1e9],
        [trips(6000), 1e9],
      ],
    ]
  if (!groups) throw Error('未知题号')
  return groups.flatMap((items, group) =>
    items.map((args, i) => ({
      args,
      group,
      label: ['常规', '边界', '压力'][group] + ' ' + (i + 1),
      expected: refs[id](...args),
    })),
  )
}
