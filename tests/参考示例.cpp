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
