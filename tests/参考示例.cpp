#include <algorithm>
#include <array>
#include <deque>
#include <cstdlib>
#include <vector>
using namespace std;

long long tailLamps(const vector<int>& wind) {
    int result = 0, n = wind.size();
    for (int i = 0; i < n;) {
        if (!wind[i]) {
            ++i;
            continue;
        }
        int first = i++;
        while (i < n && wind[i] != 0 && (wind[i] > 0) == (wind[first] > 0))
            ++i;
        int lamps = min(i - first, abs(wind[i - 1]));
        result += (i < n && wind[i] == 0) ? 2 * lamps : lamps;
    }
    return result;
}

long long rivetRoute(const vector<int>& tiles, int budget) {
    vector<int> frequency(60001);
    int first = 0, best = 0;
    auto cost = [](int n) { return (n + 2) / 3 + (n >= 2); };
    for (int i = 0; i < (int)tiles.size(); i++) {
        int& count = frequency[tiles[i]];
        budget -= cost(count + 1) - cost(count);
        ++count;
        while (budget < 0) {
            int& old = frequency[tiles[first++]];
            budget += cost(old) - cost(old - 1);
            --old;
        }
        best = max(best, i - first + 1);
    }
    return best;
}

long long lunarRelay(const vector<vector<int>>& trips, int d) {
    auto order = trips;
    sort(order.begin(), order.end());
    using Entry = pair<int, long long>;
    array<deque<Entry>, 9> queues;
    long long answer = 0;
    int i = 0, n = order.size();
    while (i < n) {
        int t = order[i][0];
        vector<Entry> pending;
        while (i < n && order[i][0] == t) {
            auto& trip = order[i++];
            auto& q = queues[trip[1]];
            while (!q.empty() && q.front().first < t - d) q.pop_front();
            long long value = trip[3];
            if (!q.empty()) value += q.front().second + t - 1;
            answer = max(answer, value);
            pending.emplace_back(trip[2], value - t);
        }
        for (auto [color, key] : pending) {
            auto& q = queues[color];
            while (!q.empty() && q.back().second <= key) q.pop_back();
            q.emplace_back(t, key);
        }
    }
    return answer;
}
