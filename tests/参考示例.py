from collections import deque


def valleyBells(heights):
    total = i = 0
    while i < len(heights):
        h = heights[i]
        j = i + 1
        while j < len(heights) and heights[j] == h:
            j += 1
        if i and j < len(heights):
            width = j - i
            left = min(width, heights[i - 1] - h)
            right = min(width, heights[j] - h)
            total += max(0, left + right - width)
        i = j
    return total


def sandSeals(marks, budget):
    count = {}
    used = left = best = 0

    def change(x, delta):
        nonlocal used
        a, b = count.get(x, 0), count.get(-x, 0)
        used += max(a + delta, b) - max(a, b)
        if b:
            used += (a == 0) - (a + delta == 0)
        count[x] = a + delta

    for i, mark in enumerate(marks):
        change(mark, 1)
        while used > budget:
            change(marks[left], -1)
            left += 1
        best = max(best, i - left + 1)
    return best


def starGlow(events, d):
    # Sort indices so identical observations have distinct identities.
    ends = sorted(range(len(events)), key=lambda i: events[i][1])
    queues = [deque() for _ in range(7)]
    dp = [0] * len(events)
    enter = leave = cold = 0
    for i in sorted(ends, key=lambda j: events[j][0]):
        start, _, color, value = events[i]
        while enter < len(ends) and events[ends[enter]][1] < start:
            j = ends[enter]
            q = queues[events[j][2]]
            key = dp[j] + events[j][1]
            while q and q[-1][0] <= key:
                q.pop()
            q.append((key, j))
            enter += 1
        while leave < enter and events[ends[leave]][1] < start - d:
            j = ends[leave]
            cold = max(cold, dp[j])
            q = queues[events[j][2]]
            if q and q[0][1] == j:
                q.popleft()
            leave += 1
        best = cold
        for c, q in enumerate(queues):
            if q and c != color:
                best = max(best, q[0][0] + d - start + 1)
        dp[i] = best + value
    return max(dp, default=0)


def auroraGates(pulses, k):
    n = len(pulses)
    minimum = [0] * (4 * n)
    lazy = [0] * (4 * n)
    count = [0] * (4 * n)
    starts = [0] * (4 * n)

    def build(v, lo, hi):
        count[v] = hi - lo
        starts[v] = (lo + hi - 1) * (hi - lo) // 2
        if hi - lo > 1:
            mid = (lo + hi) // 2
            build(2 * v, lo, mid)
            build(2 * v + 1, mid, hi)

    def add(v, lo, hi, a, b, delta):
        if a <= lo and hi <= b:
            lazy[v] += delta
            minimum[v] += delta
            return
        mid = (lo + hi) // 2
        x, y = 2 * v, 2 * v + 1
        if a < mid:
            add(x, lo, mid, a, b, delta)
        if b > mid:
            add(y, mid, hi, a, b, delta)
        low = min(minimum[x], minimum[y])
        minimum[v] = low + lazy[v]
        count[v] = starts[v] = 0
        for child in (x, y):
            if minimum[child] == low:
                count[v] += count[child]
                starts[v] += starts[child]

    build(1, 0, n)
    last, freq = {}, {}
    prev = [-1] * n
    left = triples = answer = 0
    for i, pulse in enumerate(pulses):
        x = abs(pulse)
        a = prev[i] = last.get(x, -1)
        last[x] = i
        # Each active start stores the number of singleton gates minus one.
        if a >= 0:
            add(1, 0, n, prev[a] + 1, a + 1, -1)
        if a + 1 < i:
            add(1, 0, n, a + 1, i, 1)
        freq[x] = freq.get(x, 0) + 1
        triples += freq[x] == 3
        old = left
        while freq[x] > 3 or triples > k or (left <= a and pulses[a] == pulse):
            y = abs(pulses[left])
            triples -= freq[y] == 3
            freq[y] -= 1
            left += 1
        if old < left:
            add(1, 0, n, old, left, 1)
        if minimum[1] == -1:
            answer += (i + 1) * count[1] - starts[1]
    return answer


def mistPhases(links, n):
    # A root stores a histogram per feasible assignment of its own phase.
    identity = (0, 1, 2)
    initial = [(1, 0, 0), (0, 1, 0), (0, 0, 1)]
    nodes = [(i, identity, 1, initial, 0) for i in range(n + 1)]
    history = []
    total = 0

    def find(i):
        phase = identity
        while nodes[i][0] != i:
            parent, perm = nodes[i][:2]
            phase = (phase[perm[0]], phase[perm[1]], phase[perm[2]])
            i = parent
        return i, phase

    def join(u, v):
        nonlocal total
        a, x = find(u)
        b, y = find(abs(v))
        sign = 1 if v > 0 else -1
        perm = [y.index((1 + sign * t) % 3) for t in x]
        if nodes[a][2] < nodes[b][2]:
            a, b = b, a
            perm = [perm.index(i) for i in identity]
        _, _, size, rows, score = nodes[a]
        merged = []
        value = 0
        for i, j in enumerate(perm):
            row, other = rows[i], nodes[b][3][j]
            if a == b:
                row = row if i == j else None
            elif row and other:
                row = (row[0] + other[0], row[1] + other[1], row[2] + other[2])
            else:
                row = None
            merged.append(row)
            if row:
                value += row[0] * row[1] * row[2]
        history.append((a, nodes[a], b, nodes[b]))
        total += value - score
        if a != b:
            size += nodes[b][2]
            total -= nodes[b][4]
            nodes[b] = (a, perm, 0, None, 0)
        nodes[a] = (a, identity, size, merged, value)

    times = sorted({t for edge in links for t in edge[:2]})

    def visit(lo, hi, edges):
        nonlocal total
        checkpoint, saved = len(history), total
        mid = (lo + hi) // 2
        left, right = [], []
        for edge in edges:
            start, stop, u, v = edge
            if start <= times[lo] and times[hi] <= stop:
                join(u, v)
            else:
                if start < times[mid]:
                    left.append(edge)
                if stop > times[mid]:
                    right.append(edge)
        if left or right:
            result = visit(lo, mid, left) + visit(mid, hi, right)
        else:
            result = total * (times[hi] - times[lo])
        while len(history) > checkpoint:
            a, old_a, b, old_b = history.pop()
            nodes[a], nodes[b] = old_a, old_b
        total = saved
        return result

    return visit(0, len(times) - 1, links) if links else 0


def tideMotifs(notes, k):
    n = len(notes)

    # In each subtree keep up to k largest j-L and -j-R, retaining ties.
    class Node:
        __slots__ = ('key', 'bit', 'left', 'right', 'early', 'late')

        def __init__(self, key, bit=0):
            self.key, self.bit = key, bit

    def meld(a, b):
        if not a or not b:
            return a or b
        if a.bit < b.bit:
            a, b = b, a
        diff = a.key ^ b.key
        root = a
        if diff and diff >= 2 * a.bit:
            root = Node(a.key, 1 << (diff.bit_length() - 1))
            root.left, root.right = (b, a) if a.key & root.bit else (a, b)
        elif a.bit > b.bit:
            if b.key & a.bit:
                a.right = meld(a.right, b)
            else:
                a.left = meld(a.left, b)
        elif a.bit:
            a.left = meld(a.left, b.left)
            a.right = meld(a.right, b.right)
        root.early = sorted(a.early + b.early, reverse=True)[:k]
        root.late = sorted(a.late + b.late, reverse=True)[:k]
        return root

    def limit(outer, node):
        # The two bounds on length cross at key = a + b + n.
        a, b = -outer.late[0], outer.early[0]
        cut = a + b + n
        lengths = []
        while node.bit:
            split = (node.key & -node.bit) | node.bit
            if split <= cut:
                for x in node.left.early:
                    lengths.append(x - a)
                node = node.right
            else:
                for x in node.right.late:
                    lengths.append(x + b)
                node = node.left
        if node.key <= cut:
            lengths.extend(x - a for x in node.early)
        else:
            lengths.extend(x + b for x in node.late)
        return sorted(lengths)[-k] if len(lengths) >= k else 0

    # Equal pitch differences represent the same melody up to transposition.
    go, length, link, roots = [], [], [], []

    def state(size):
        go.append({})
        length.append(size)
        link.append(0)
        roots.append([None, None])
        return len(go) - 1

    last = state(0)
    link[0] = -1
    for i, (h, sign, left, right) in enumerate(notes):
        if i:
            c = h - notes[i - 1][0]
            cur = state(length[last] + 1)
            p = last
            while p >= 0 and c not in go[p]:
                go[p][c] = cur
                p = link[p]
            if p >= 0:
                q = go[p][c]
                if length[q] == length[p] + 1:
                    link[cur] = q
                else:
                    clone = state(length[p] + 1)
                    go[clone] = go[q].copy()
                    link[clone] = link[q]
                    while p >= 0 and go[p].get(c) == q:
                        go[p][c] = clone
                        p = link[p]
                    link[cur] = link[q] = clone
            last = cur
        node = Node(2 * i + right - left + n)
        node.early = [i - left]
        node.late = [-i - right]
        roots[last][sign > 0] = node

    answer = 0
    for v in sorted(range(len(go)), key=length.__getitem__, reverse=True):
        p = link[v]
        a, b = roots[v]
        if a and b:
            lo, hi = length[p] + 1 if p >= 0 else 0, length[v] + 1
            x = max(lo, min(hi, limit(a, b)))
            y = max(lo, min(hi, limit(b, a)))
            answer += abs(x * (x + 1) - y * (y + 1)) // 2
        if p >= 0:
            roots[p][0] = meld(roots[p][0], a)
            roots[p][1] = meld(roots[p][1], b)
            roots[v] = None
    return answer
