import java.util.*;

class Solution {
    public static long valleyBells(int[] heights) {
        int total = 0;
        for (int i = 0, j; i < heights.length; i = j) {
            j = i + 1;
            while (j < heights.length && heights[j] == heights[i]) j++;
            if (i == 0 || j == heights.length) continue;
            int length = j - i;
            int left = Math.min(length, heights[i - 1] - heights[i]);
            int right = Math.min(length, heights[j] - heights[i]);
            total += Math.max(0, left + right - length);
        }
        return total;
    }

    public static long sandSeals(int[] marks, int budget) {
        class Window {
            Map<Integer, Integer> count = new HashMap<>();
            int used;

            void change(int mark, int delta) {
                int a = count.getOrDefault(mark, 0), b = count.getOrDefault(-mark, 0);
                used += Math.max(a + delta, b) - Math.max(a, b);
                if (b > 0 && a == 0) used++;
                if (b > 0 && a + delta == 0) used--;
                count.put(mark, a + delta);
            }
        }
        Window w = new Window();
        int left = 0, best = 0;
        for (int i = 0; i < marks.length; i++) {
            w.change(marks[i], 1);
            while (w.used > budget) w.change(marks[left++], -1);
            best = Math.max(best, i - left + 1);
        }
        return best;
    }

    public static long starGlow(int[][] events, int d) {
        int n = events.length;
        Integer[] starts = new Integer[n];
        for (int i = 0; i < n; i++) starts[i] = i;
        Integer[] ends = starts.clone();
        Arrays.sort(starts, Comparator.comparingInt(i -> events[i][0]));
        Arrays.sort(ends, Comparator.comparingInt(i -> events[i][1]));
        List<Deque<Integer>> queues = new ArrayList<>();
        for (int c = 0; c <= 6; c++) queues.add(new ArrayDeque<>());
        long[] score = new long[n];
        long cold = 0, best = 0;
        int enter = 0, leave = 0;
        for (int i : starts) {
            int s = events[i][0];
            while (enter < n && events[ends[enter]][1] < s) {
                int j = ends[enter++];
                Deque<Integer> q = queues.get(events[j][2]);
                while (!q.isEmpty()) {
                    int prev = q.getLast();
                    if (score[prev] + events[prev][1] > score[j] + events[j][1]) break;
                    q.removeLast();
                }
                q.addLast(j);
            }
            while (leave < enter && events[ends[leave]][1] < s - d) {
                int j = ends[leave++];
                cold = Math.max(cold, score[j]);
                Deque<Integer> q = queues.get(events[j][2]);
                if (!q.isEmpty() && q.getFirst() == j) q.removeFirst();
            }
            long prev = cold;
            for (int c = 1; c <= 6; c++) {
                if (events[i][2] == c || queues.get(c).isEmpty()) continue;
                int j = queues.get(c).getFirst();
                prev = Math.max(prev, score[j] + events[j][1] + d - s + 1);
            }
            score[i] = prev + events[i][3];
            best = Math.max(best, score[i]);
        }
        return best;
    }

    public static long auroraGates(int[] pulses, int k) {
        // Range additions maintain the minimum penalty and the sum of its start indices.
        class Range {
            int lo, hi, low, lazy, count;
            long sum;
            Range left, right;

            Range(int l, int r) {
                lo = l;
                hi = r;
                count = r - l;
                sum = (long) (l + r - 1) * count / 2;
                if (count > 1) {
                    int m = (l + r) / 2;
                    left = new Range(l, m);
                    right = new Range(m, r);
                }
            }

            void add(int l, int r, int delta) {
                if (lo >= r || hi <= l) return;
                if (l <= lo && hi <= r) {
                    lazy += delta;
                    low += delta;
                    return;
                }
                left.add(l, r, delta);
                right.add(l, r, delta);
                int best = Math.min(left.low, right.low);
                low = lazy + best;
                count = (left.low == best ? left.count : 0) + (right.low == best ? right.count : 0);
                sum = (left.low == best ? left.sum : 0) + (right.low == best ? right.sum : 0);
            }
        }
        Range tree = new Range(0, pulses.length);
        Map<Integer, Integer> last = new HashMap<>(), freq = new HashMap<>();
        int[] prev = new int[pulses.length];
        int left = 0, triples = 0;
        long total = 0;
        for (int i = 0; i < pulses.length; i++) {
            int x = Math.abs(pulses[i]);
            int a = prev[i] = last.getOrDefault(x, -1);
            last.put(x, i);
            if (a >= 0) tree.add(prev[a] + 1, a + 1, -1);
            if (a + 1 < i) tree.add(a + 1, i, 1);
            if (freq.merge(x, 1, Integer::sum) == 3) triples++;
            int old = left;
            while (freq.get(x) > 3 || triples > k || (left <= a && pulses[a] == pulses[i])) {
                int y = Math.abs(pulses[left++]);
                if (freq.merge(y, -1, Integer::sum) == 2) triples--;
            }
            if (old < left) tree.add(old, left, 1);
            if (tree.low == -1) total += (long) (i + 1) * tree.count - tree.sum;
        }
        return total;
    }

    public static long mistPhases(int[][] links, int n) {
        if (links.length == 0) return 0;
        int[] times = Arrays.stream(links).flatMapToInt(e -> Arrays.stream(e, 0, 2))
                            .distinct().sorted().toArray();

        // A root stores a phase histogram for each choice of its own phase.
        class Node {
            int parent, size = 1, mask = 7;
            int[] phase = {0, 1, 2};
            int[] count = {1,0,0, 0,1,0, 0,0,1};
            long score;

            Node(int id) { parent = id; }
            Node(Node root) {
                parent = root.parent;
                size = root.size;
                mask = root.mask;
                count = root.count.clone();
            }
        }
        Node[] nodes = new Node[n + 1];
        for (int i = 1; i <= n; i++) nodes[i] = new Node(i);

        class Network {
            Deque<Node> undo = new ArrayDeque<>();
            long total;

            int root(int x, int[] phase) {
                while (nodes[x].parent != x) {
                    int[] q = nodes[x].phase;
                    int a = phase[q[0]], b = phase[q[1]], c = phase[q[2]];
                    phase[0] = a;
                    phase[1] = b;
                    phase[2] = c;
                    x = nodes[x].parent;
                }
                return x;
            }

            int[] inverse(int[] p) {
                int[] q = new int[3];
                for (int i = 0; i < 3; i++) q[p[i]] = i;
                return q;
            }

            void join(int u, int v) {
                int[] x = {0, 1, 2}, y = {0, 1, 2};
                int a = root(u, x), b = root(Math.abs(v), y);
                int[] inv = inverse(y), link = new int[3];
                for (int i = 0; i < 3; i++) link[i] = inv[(4 + (v > 0 ? x[i] : -x[i])) % 3];
                if (nodes[a].size < nodes[b].size) {
                    int tmp = a;
                    a = b;
                    b = tmp;
                    link = inverse(link);
                }
                undo.push(nodes[a]);
                total -= nodes[a].score;
                Node merged = nodes[a] = new Node(nodes[a]);
                if (a == b) {
                    for (int i = 0; i < 3; i++)
                        if (link[i] != i) merged.mask &= ~(1 << i);
                } else {
                    Node child = nodes[b];
                    undo.push(child);
                    total -= child.score;
                    nodes[b] = new Node(a);
                    nodes[b].phase = link;
                    merged.size += child.size;
                    for (int i = 0; i < 3; i++) {
                        if ((child.mask & (1 << link[i])) == 0) merged.mask &= ~(1 << i);
                        for (int j = 0; j < 3; j++)
                            merged.count[3*i+j] += child.count[3*link[i]+j];
                    }
                }
                int[] c = merged.count;
                for (int i = 0; i < 3; i++)
                    if ((merged.mask & (1 << i)) != 0)
                        merged.score += (long) c[3*i] * c[3*i+1] * c[3*i+2];
                total += merged.score;
            }

            long visit(int l, int r, List<int[]> edges) {
                int mid = (l + r) / 2, checkpoint = undo.size();
                long previous = total;
                List<int[]> left = new ArrayList<>(), right = new ArrayList<>();
                for (int[] e : edges) {
                    if (e[0] <= times[l] && e[1] >= times[r]) join(e[2], e[3]);
                    else {
                        if (e[0] < times[mid]) left.add(e);
                        if (e[1] > times[mid]) right.add(e);
                    }
                }
                long answer = left.isEmpty() && right.isEmpty()
                    ? total * (times[r] - times[l])
                    : visit(l, mid, left) + visit(mid, r, right);
                while (undo.size() > checkpoint) {
                    Node old = undo.pop();
                    nodes[old.parent] = old;
                }
                total = previous;
                return answer;
            }
        }
        return new Network().visit(0, times.length - 1, Arrays.asList(links));
    }

    public static long tideMotifs(int[][] notes, int k) {
        int n = notes.length;
        class Best {
            int first = -100000000, second = -100000000;

            void add(int x) {
                if (x > first) {
                    second = first;
                    first = x;
                } else second = Math.max(x, second);
            }
            void take(Best other, int shift) {
                add(other.first + shift);
                add(other.second + shift);
            }
        }
        // Split candidates on (j-L) - (-j-R); each side needs only its top two.
        class Tree {
            int used;
            int capacity = n * (33 - Integer.numberOfLeadingZeros(4 * n)) + 1;
            int[] left = new int[capacity], right = new int[capacity];
            Best[] early = new Best[capacity], late = new Best[capacity];

            int singleton(int x, int y, int lo, int hi) {
                int id = ++used;
                early[id] = new Best();
                late[id] = new Best();
                early[id].add(x);
                late[id].add(y);
                if (hi - lo > 1) {
                    int mid = (lo + hi) / 2;
                    if (x - y + n < mid) left[id] = singleton(x, y, lo, mid);
                    else right[id] = singleton(x, y, mid, hi);
                }
                return id;
            }

            int meld(int p, int q) {
                if (p == 0 || q == 0) return p + q;
                early[p].take(early[q], 0);
                late[p].take(late[q], 0);
                left[p] = meld(left[p], left[q]);
                right[p] = meld(right[p], right[q]);
                return p;
            }

            int limit(int outer, int center) {
                int a = -late[outer].first, b = early[outer].first;
                int cut = a + b + n, lo = 0, hi = 4 * n + 1;
                Best result = new Best();
                while (center != 0) {
                    if (hi - 1 <= cut) {
                        result.take(early[center], -a);
                        break;
                    }
                    if (lo > cut) {
                        result.take(late[center], b);
                        break;
                    }
                    int mid = (lo + hi) / 2;
                    if (mid <= cut) {
                        if (left[center] != 0) result.take(early[left[center]], -a);
                        center = right[center];
                        lo = mid;
                    } else {
                        if (right[center] != 0) result.take(late[right[center]], b);
                        center = left[center];
                        hi = mid;
                    }
                }
                return k == 1 ? result.first : result.second;
            }
        }
        // The automaton reads pitch differences. Its root represents single notes.
        Tree tree = new Tree();
        int[] len = new int[2*n], link = new int[2*n], children = new int[2*n];
        int[][] next = new int[2*n][5], roots = new int[2*n][2];
        int size = 1, last = 0;
        link[0] = -1;
        for (int i = 0; i < n; i++) {
            if (i > 0) {
                int c = notes[i][0] - notes[i-1][0] + 2;
                int p = last, cur = size++;
                len[cur] = len[last] + 1;
                while (p >= 0 && next[p][c] == 0) {
                    next[p][c] = cur;
                    p = link[p];
                }
                if (p >= 0) {
                    int q = next[p][c];
                    if (len[p] + 1 == len[q]) link[cur] = q;
                    else {
                        int clone = size++;
                        len[clone] = len[p] + 1;
                        link[clone] = link[q];
                        next[clone] = next[q].clone();
                        while (p >= 0 && next[p][c] == q) {
                            next[p][c] = clone;
                            p = link[p];
                        }
                        link[q] = link[cur] = clone;
                    }
                }
                last = cur;
            }
            int sign = notes[i][1] > 0 ? 1 : 0;
            roots[last][sign] = tree.singleton(i - notes[i][2], -i - notes[i][3], 0, 4*n + 1);
        }
        Deque<Integer> pending = new ArrayDeque<>();
        for (int i = 1; i < size; i++) children[link[i]]++;
        for (int i = 0; i < size; i++) if (children[i] == 0) pending.push(i);
        long answer = 0;
        while (!pending.isEmpty()) {
            int v = pending.pop(), p = link[v], a = roots[v][0], b = roots[v][1];
            if (a != 0 && b != 0) {
                int low = p < 0 ? 0 : len[p] + 1, high = len[v] + 1;
                long x = Math.max(low, Math.min(high, tree.limit(a, b)));
                long y = Math.max(low, Math.min(high, tree.limit(b, a)));
                answer += Math.abs(x*(x+1) - y*(y+1)) / 2;
            }
            if (p >= 0) {
                for (int c = 0; c < 2; c++) roots[p][c] = tree.meld(roots[p][c], roots[v][c]);
                if (--children[p] == 0) pending.push(p);
            }
        }
        return answer;
    }
}
