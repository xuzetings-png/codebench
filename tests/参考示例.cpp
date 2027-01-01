#include <cstdlib>
#include <algorithm>
#include <array>
#include <deque>
#include <numeric>
#include <unordered_map>
#include <vector>
using namespace std;

long long valleyBells(const vector<int>& heights) {
    int n = heights.size(), total = 0;
    for (int i = 0, j; i < n; i = j) {
        j = i + 1;
        while (j < n && heights[j] == heights[i]) ++j;
        if (i == 0 || j == n) continue;
        int len = j - i;
        int left = min(len, heights[i - 1] - heights[i]);
        int right = min(len, heights[j] - heights[i]);
        total += max(0, left + right - len);
    }
    return total;
}

long long sandSeals(const vector<int>& marks, int budget) {
    unordered_map<int, int> count;
    int used = 0, left = 0, best = 0;
    auto change = [&](int stamp, int delta) {
        int other = count[-stamp], old = count[stamp];
        used += max(old + delta, other) - max(old, other);
        if (other > 0) used += (old == 0) - (old + delta == 0);
        count[stamp] += delta;
    };
    for (int right = 0; right < (int)marks.size(); ++right) {
        change(marks[right], 1);
        while (used > budget) change(marks[left++], -1);
        best = max(best, right - left + 1);
    }
    return best;
}

long long starGlow(const vector<vector<int>>& events, int d) {
    int n = events.size(), enter = 0, leave = 0;
    vector<int> starts(n);
    iota(starts.begin(), starts.end(), 0);
    auto ends = starts;
    sort(starts.begin(), starts.end(), [&](int a,int b){return events[a][0]<events[b][0];});
    sort(ends.begin(), ends.end(), [&](int a,int b){return events[a][1]<events[b][1];});
    array<deque<int>, 7> q;
    vector<long long> score(n);
    auto key = [&](int i){return score[i]+events[i][1];};
    long long cold = 0, best = 0;
    for (int i : starts) {
        int s = events[i][0];
        while (enter < n && events[ends[enter]][1] < s) {
            int j = ends[enter++];
            auto &line = q[events[j][2]];
            while (!line.empty() && key(line.back()) <= key(j)) line.pop_back();
            line.push_back(j);
        }
        while (leave < enter && events[ends[leave]][1] < s-d) {
            int j = ends[leave++];
            auto &line = q[events[j][2]];
            cold = max(cold, score[j]);
            if (!line.empty() && line.front() == j) line.pop_front();
        }
        long long prev = cold;
        for (int c=1; c<=6; ++c)
            if (c!=events[i][2] && !q[c].empty())
                prev = max(prev, key(q[c].front()) + d - s + 1);
        score[i] = prev + events[i][3];
        best = max(best, score[i]);
    }
    return best;
}

long long auroraGates(const vector<int>& pulses, int k) {
    // A leaf tracks singleton gates plus one penalty for a forbidden start.
    struct Node {
        int low = 0;
        int lazy = 0;
        int count = 0;
        long long sum = 0;
    };
    int n = pulses.size();
    vector<Node> tree(4*n);
    auto build = [&](auto&& self, int v, int l, int r) -> void {
        tree[v].count = r-l;
        tree[v].sum = 1LL*(l+r-1)*(r-l)/2;
        if (r-l == 1) return;
        int m = (l+r)/2;
        self(self, v*2, l, m);
        self(self, v*2+1, m, r);
    };
    auto add = [&](auto&& self, int v, int l, int r, int a, int b, int d) -> void {
        Node& t = tree[v];
        if (a <= l && r <= b) {
            t.low += d;
            t.lazy += d;
            return;
        }
        int m = (l+r)/2;
        if (a < m) self(self, v*2, l, m, a, b, d);
        if (b > m) self(self, v*2+1, m, r, a, b, d);
        const Node &x = tree[v*2], &y = tree[v*2+1];
        int best = min(x.low, y.low);
        t.low = t.lazy + best;
        t.count = (x.low == best ? x.count : 0) + (y.low == best ? y.count : 0);
        t.sum = (x.low == best ? x.sum : 0) + (y.low == best ? y.sum : 0);
    };
    build(build, 1, 0, n);
    unordered_map<int,int> last, freq;
    vector<int> prev(n);
    int left = 0, triples = 0;
    long long total = 0;
    for (int i = 0; i < n; ++i) {
        int x = abs(pulses[i]);
        int a = prev[i] = last.count(x) ? last[x] : -1;
        last[x] = i;
        // Values are offset by -1 so unused leaves start at zero.
        if (a >= 0) add(add, 1, 0, n, prev[a]+1, a+1, -1);
        if (a+1 < i) add(add, 1, 0, n, a+1, i, 1);
        if (++freq[x] == 3) ++triples;
        int old = left;
        while (freq[x] > 3 || triples > k || (left <= a && pulses[a] == pulses[i])) {
            int y = abs(pulses[left++]);
            if (freq[y]-- == 3) --triples;
        }
        if (old < left) add(add, 1, 0, n, old, left, 1);
        if (tree[1].low == -1) total += 1LL*(i+1)*tree[1].count - tree[1].sum;
    }
    return total;
}

long long mistPhases(const vector<vector<int>>& links, int n) {
    if (links.empty()) return 0;
    using Perm = array<int,3>;
    struct Node {
        int parent, size = 1;
        Perm phase = {0,1,2}; // parent phase -> my phase
        int mask = 7;
        int count[3][3] = {{1,0,0},{0,1,0},{0,0,1}};
        long long score = 0;
    };
    vector<Node> nodes(n+1);
    for (int i=1; i<=n; ++i) nodes[i].parent = i;
    vector<pair<int,Node>> undo;
    long long total = 0;
    auto findRoot = [&](int x) {
        Perm p = {0,1,2};
        while (nodes[x].parent != x) {
            auto q = nodes[x].phase;
            p = {p[q[0]],p[q[1]],p[q[2]]};
            x = nodes[x].parent;
        }
        return make_pair(x,p);
    };
    auto join = [&](int u, int v) {
        auto [a,x] = findRoot(u);
        auto [b,y] = findRoot(abs(v));
        Perm inv, link;
        for (int i=0;i<3;++i) inv[y[i]]=i;
        for (int i=0;i<3;++i) link[i]=inv[(4+(v>0?x[i]:-x[i]))%3];
        if (nodes[a].size < nodes[b].size) {
            swap(a,b);
            for (int i=0;i<3;++i) inv[link[i]]=i;
            link=inv;
        }
        Node &A=nodes[a], &B=nodes[b];
        undo.emplace_back(a,A);
        total-=A.score;
        if (a==b) {
            for (int i=0;i<3;++i) if (link[i]!=i) A.mask &= ~(1<<i);
        } else {
            undo.emplace_back(b,B);
            total-=B.score;
            B.parent=a;
            B.phase=link;
            A.size+=B.size;
            for (int i=0;i<3;++i) {
                if (!(B.mask & (1<<link[i]))) A.mask &= ~(1<<i);
                for (int j=0;j<3;++j) A.count[i][j]+=B.count[link[i]][j];
            }
        }
        A.score=0;
        for (int i=0;i<3;++i) if (A.mask & (1<<i)) {
            auto c=A.count[i];
            A.score+=1LL*c[0]*c[1]*c[2];
        }
        total+=A.score;
    };
    vector<int> times, ids(links.size());
    iota(ids.begin(),ids.end(),0);
    for (auto &e:links) {
        times.push_back(e[0]);
        times.push_back(e[1]);
    }
    sort(times.begin(),times.end());
    times.erase(unique(times.begin(),times.end()),times.end());
    auto visit = [&](auto&& self,int l,int r,const vector<int>& edges)->long long {
        int m=(l+r)/2;
        auto checkpoint=undo.size();
        long long previous=total;
        vector<int> left,right;
        for (int id:edges) {
            const auto &e=links[id];
            if (e[0]<=times[l] && times[r]<=e[1]) join(e[2],e[3]);
            else {
                if (e[0]<times[m]) left.push_back(id);
                if (e[1]>times[m]) right.push_back(id);
            }
        }
        long long result;
        if (left.empty() && right.empty()) result=total*(times[r]-times[l]);
        else {
            result=self(self,l,m,left);
            result+=self(self,m,r,right);
        }
        while (undo.size()>checkpoint) {
            nodes[undo.back().first]=undo.back().second;
            undo.pop_back();
        }
        total=previous;
        return result;
    };
    return visit(visit,0,times.size()-1,ids);
}

long long tideMotifs(const vector<vector<int>>& notes, int k) {
    const int n = notes.size();
    struct Best {
        int first=-100000000;
        int second=-100000000;
        void add(int x) {
            if (x>first) { second=first; first=x; }
            else second=max(second,x);
        }
        void take(const Best& other,int shift=0) {
            add(other.first+shift);
            add(other.second+shift);
        }
    };
    struct Node {
        int left=0;
        int right=0;
        Best early, late;
    };
    vector<Node> tree;
    tree.reserve(19*n+1);
    tree.emplace_back();
    // At endpoint j, early=j-L, late=-j-R. The split key is early-late.
    auto singleton = [&](int early,int late) {
        int id=tree.size(), cur=id, lo=0, hi=4*n+1;
        int key=early-late+n;
        for (;;) {
            tree.emplace_back();
            tree[cur].early.add(early);
            tree[cur].late.add(late);
            if (hi-lo==1) return id;
            int mid=(lo+hi)/2;
            if (key<mid) { tree[cur].left=cur+1; hi=mid; }
            else { tree[cur].right=cur+1; lo=mid; }
            ++cur;
        }
    };
    auto meld = [&](auto&& self,int p,int q)->int {
        if (!p || !q) return p+q;
        Node &a=tree[p], &b=tree[q];
        a.early.take(b.early);
        a.late.take(b.late);
        a.left=self(self,a.left,b.left);
        a.right=self(self,a.right,b.right);
        return p;
    };
    auto limit = [&](int outer,int p) {
        int a=-tree[outer].late.first, b=tree[outer].early.first;
        int cut=a+b+n, lo=0, hi=4*n+1;
        Best result;
        while (p) {
            const Node &v=tree[p];
            if (hi-1<=cut) { result.take(v.early,-a); break; }
            if (lo>cut) { result.take(v.late,b); break; }
            int mid=(lo+hi)/2;
            if (mid<=cut) {
                result.take(tree[v.left].early,-a);
                p=v.right; lo=mid;
            } else {
                result.take(tree[v.right].late,b);
                p=v.left; hi=mid;
            }
        }
        return k==1 ? result.first : result.second;
    };
    struct State {
        int len=0;
        int link=-1;
        int children=0;
        int go[5]={};
        int roots[2]={};
    };
    vector<State> st(2*n);
    int used=1, last=0;
    for (int i=0;i<n;i++) {
        if (i) {
            int c=notes[i][0]-notes[i-1][0]+2;
            int p=last, cur=used++;
            st[cur].len=st[last].len+1;
            while (p>=0 && !st[p].go[c]) {
                st[p].go[c]=cur;
                p=st[p].link;
            }
            if (p<0) st[cur].link=0;
            else {
                int q=st[p].go[c];
                if (st[q].len==st[p].len+1) st[cur].link=q;
                else {
                    int clone=used++;
                    st[clone].len=st[p].len+1;
                    st[clone].link=st[q].link;
                    copy_n(st[q].go,5,st[clone].go);
                    while (p>=0 && st[p].go[c]==q) {
                        st[p].go[c]=clone;
                        p=st[p].link;
                    }
                    st[q].link=st[cur].link=clone;
                }
            }
            last=cur;
        }
        st[last].roots[notes[i][1]>0]=singleton(i-notes[i][2],-i-notes[i][3]);
    }
    vector<int> pending;
    for (int i=1;i<used;i++) ++st[st[i].link].children;
    for (int i=0;i<used;i++) if (!st[i].children) pending.push_back(i);
    long long answer=0;
    auto sum=[](long long x){ return x*(x+1)/2; };
    while (!pending.empty()) {
        int v=pending.back();
        pending.pop_back();
        int p=st[v].link, a=st[v].roots[0], b=st[v].roots[1];
        if (a && b) {
            int low=p<0 ? 0 : st[p].len+1, high=st[v].len+1;
            int x=clamp(limit(a,b),low,high);
            int y=clamp(limit(b,a),low,high);
            answer+=abs(sum(x)-sum(y));
        }
        if (p>=0) {
            for (int c=0;c<2;c++)
                st[p].roots[c]=meld(meld,st[p].roots[c],st[v].roots[c]);
            if (!--st[p].children) pending.push_back(p);
        }
    }
    return answer;
}
