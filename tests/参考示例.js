function valleyBells(heights) {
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
function sandSeals(marks, budget) {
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
function starGlow(events, d) {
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
function auroraGates(pulses, k) {
  const n = pulses.length
  const min = new Int32Array(4 * n),
    lazy = new Int32Array(4 * n)
  const count = new Int32Array(4 * n),
    sum = new Int32Array(4 * n)
  function build(v, l, r) {
    count[v] = r - l
    sum[v] = ((l + r - 1) * (r - l)) / 2
    if (r - l === 1) return
    const m = (l + r) >> 1
    build(v * 2, l, m)
    build(v * 2 + 1, m, r)
  }
  function add(v, l, r, a, b, d) {
    if (a <= l && r <= b) {
      min[v] += d
      lazy[v] += d
      return
    }
    const m = (l + r) >> 1,
      x = v * 2,
      y = x + 1
    if (a < m) add(x, l, m, a, b, d)
    if (b > m) add(y, m, r, a, b, d)
    const best = Math.min(min[x], min[y])
    min[v] = best + lazy[v]
    count[v] = (min[x] === best ? count[x] : 0) + (min[y] === best ? count[y] : 0)
    sum[v] = (min[x] === best ? sum[x] : 0) + (min[y] === best ? sum[y] : 0)
  }
  build(1, 0, n)
  const last = new Map(),
    prev = new Int32Array(n),
    freq = new Map()
  let left = 0,
    triples = 0,
    ans = 0
  for (let i = 0; i < n; i++) {
    const x = Math.abs(pulses[i]),
      a = last.get(x) ?? -1
    prev[i] = a
    last.set(x, i)
    // Track singletons over all starts. Future leaves already represent one violation.
    if (a >= 0) add(1, 0, n, prev[a] + 1, a + 1, -1)
    if (a + 1 < i) add(1, 0, n, a + 1, i, 1)
    const f = (freq.get(x) || 0) + 1
    freq.set(x, f)
    if (f === 3) triples++
    const old = left
    while (freq.get(x) > 3 || triples > k || (left <= a && pulses[a] === pulses[i])) {
      const y = Math.abs(pulses[left++]),
        t = freq.get(y)
      if (t === 3) triples--
      freq.set(y, t - 1)
    }
    if (old < left) add(1, 0, n, old, left, 1)
    if (min[1] === -1) ans += (i + 1) * count[1] - sum[1]
  }
  return ans
}
function mistPhases(links, n) {
  // A root has three candidate phases. Each valid row counts vertices in phases 0,1,2.
  const nodes = Array.from({ length: n + 1 }, (_, i) => ({
    parent: i,
    size: 1,
    map: [0, 1, 2],
    rows: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    score: 0,
  }))
  const history = []
  let total = 0
  function find(i) {
    let p = [0, 1, 2]
    while (nodes[i].parent !== i) {
      const { parent, map } = nodes[i]
      p = [p[map[0]], p[map[1]], p[map[2]]]
      i = parent
    }
    return [i, p]
  }
  function join(u, v) {
    let [a, x] = find(u),
      [b, y] = find(Math.abs(v))
    // For each phase of root a, determine the forced phase of root b.
    let perm = []
    for (let i = 0; i < 3; i++) perm.push(y.indexOf((4 + (v > 0 ? x[i] : -x[i])) % 3))
    if (nodes[a].size < nodes[b].size) {
      const t = a
      a = b
      b = t
      perm = [perm.indexOf(0), perm.indexOf(1), perm.indexOf(2)]
    }
    const A = nodes[a],
      B = nodes[b]
    const rows = []
    let score = 0,
      changed = a !== b
    for (let i = 0; i < 3; i++) {
      const left = A.rows[i],
        right = B.rows[perm[i]]
      let row = null
      if (a === b) {
        if (i === perm[i]) row = left
        else if (left) changed = true
      } else if (left && right) {
        row = [left[0] + right[0], left[1] + right[1], left[2] + right[2]]
      }
      rows.push(row)
      if (row) score += row[0] * row[1] * row[2]
    }
    if (!changed) return
    history.push([a, A, b, B])
    total += score - A.score
    let size = A.size
    if (a !== b) {
      total -= B.score
      size += B.size
      nodes[b] = { parent: a, map: perm }
    }
    nodes[a] = { parent: a, size, rows, score }
  }
  const times = [...new Set(links.flatMap((e) => [e[0], e[1]]))].sort((a, b) => a - b)
  function visit(l, r, edges) {
    const checkpoint = history.length,
      previous = total
    const mid = (l + r) >> 1,
      left = [],
      right = []
    for (const e of edges) {
      if (e[0] <= times[l] && times[r] <= e[1]) join(e[2], e[3])
      else {
        if (e[0] < times[mid]) left.push(e)
        if (e[1] > times[mid]) right.push(e)
      }
    }
    const sum =
      left.length || right.length ? visit(l, mid, left) + visit(mid, r, right) : total * (times[r] - times[l])
    while (history.length > checkpoint) {
      const [a, A, b, B] = history.pop()
      nodes[a] = A
      nodes[b] = B
    }
    total = previous
    return sum
  }
  return links.length ? visit(0, times.length - 1, links) : 0
}
function tideMotifs(notes, k) {
  const n = notes.length
  const ints = (m) => new Int32Array(m)
  const next = ints(10 * n),
    link = ints(2 * n),
    len = ints(2 * n),
    roots = ints(4 * n)
  const M = 3 * n + 1,
    free = []
  const left = ints(M),
    right = ints(M),
    high = ints(M),
    low = ints(M),
    high2 = ints(M),
    low2 = ints(M)
  const key = ints(M),
    bit = ints(M)
  const neg = -100000000
  let used = 0
  function singleton(a, b) {
    const id = ++used
    key[id] = a - b + n
    high[id] = a
    low[id] = b
    high2[id] = low2[id] = neg
    return id
  }
  // A compressed segment tree only allocates a branch where two keys diverge.
  function meld(p, q) {
    if (!p || !q) return p || q
    if (bit[p] < bit[q]) {
      const t = p
      p = q
      q = t
    }
    const diff = key[p] ^ key[q]
    let root = p
    if (diff >= bit[p] << 1 && diff !== 0) {
      root = free.length ? free.pop() : ++used
      const level = 1 << (31 - Math.clz32(diff))
      bit[root] = level
      key[root] = key[p]
      left[root] = key[p] & level ? q : p
      right[root] = key[p] & level ? p : q
    } else if (bit[p] > bit[q]) {
      if (key[q] & bit[p]) right[p] = meld(right[p], q)
      else left[p] = meld(left[p], q)
    } else if (bit[p]) {
      left[p] = meld(left[p], left[q])
      right[p] = meld(right[p], right[q])
    }
    if (root === p && bit[p] === bit[q]) free.push(q)
    const a = high[p],
      b = high[q],
      c = low[p],
      d = low[q]
    high2[root] = Math.max(high2[p], high2[q], Math.min(a, b))
    low2[root] = Math.max(low2[p], low2[q], Math.min(c, d))
    high[root] = Math.max(a, b)
    low[root] = Math.max(c, d)
    return root
  }
  function limit(outer, p) {
    const A = -low[outer],
      B = high[outer],
      cut = A + B + n
    let first = neg,
      second = neg
    while (p) {
      let x, y
      if (!bit[p]) {
        if (key[p] <= cut) {
          x = high[p] - A
          y = high2[p] - A
        } else {
          x = low[p] + B
          y = low2[p] + B
        }
        p = 0
      } else if (((key[p] & -bit[p]) | bit[p]) <= cut) {
        x = high[left[p]] - A
        y = high2[left[p]] - A
        p = right[p]
      } else {
        x = low[right[p]] + B
        y = low2[right[p]] + B
        p = left[p]
      }
      second = Math.max(second, y, Math.min(first, x))
      first = Math.max(first, x)
    }
    return k === 1 ? first : second
  }
  // Extend the automaton by one pitch difference; root also owns the first note.
  let size = 1,
    last = 0
  link[0] = -1
  for (let i = 0; i < n; i++) {
    const row = notes[i]
    if (i) {
      const c = row[0] - notes[i - 1][0] + 2,
        cur = size++
      len[cur] = len[last] + 1
      let p = last
      while (p >= 0 && !next[5 * p + c]) {
        next[5 * p + c] = cur
        p = link[p]
      }
      if (p >= 0) {
        const q = next[5 * p + c]
        if (len[p] + 1 === len[q]) link[cur] = q
        else {
          const clone = size++
          len[clone] = len[p] + 1
          link[clone] = link[q]
          for (let j = 0; j < 5; j++) next[5 * clone + j] = next[5 * q + j]
          while (p >= 0 && next[5 * p + c] === q) {
            next[5 * p + c] = clone
            p = link[p]
          }
          link[q] = link[cur] = clone
        }
      }
      last = cur
    }
    roots[2 * last + (row[1] > 0 ? 1 : 0)] = singleton(i - row[2], -i - row[3])
  }
  const children = ints(size),
    order = ints(size)
  for (let i = 1; i < size; i++) children[link[i]]++
  let count = 0,
    answer = 0
  for (let i = 0; i < size; i++) if (!children[i]) order[count++] = i
  function sum(x) {
    return (x * (x + 1)) / 2
  }
  for (let i = 0; i < count; i++) {
    const v = order[i],
      p = link[v],
      a = roots[2 * v],
      b = roots[2 * v + 1]
    const before = p < 0 ? 0 : len[p] + 1
    if (a && b) {
      const x = Math.max(before, Math.min(len[v] + 1, limit(a, b)))
      const y = Math.max(before, Math.min(len[v] + 1, limit(b, a)))
      answer += Math.abs(sum(x) - sum(y))
    }
    if (p >= 0) {
      roots[2 * p] = meld(roots[2 * p], a)
      roots[2 * p + 1] = meld(roots[2 * p + 1], b)
      if (!--children[p]) order[count++] = p
    }
  }
  return answer
}
