#include <vector>
#include <algorithm>
using namespace std;
long long valleyBells(const vector<int>& h) {
    int n = 0;
    for (int i = 1; i + 1 < (int)h.size(); i++)
        if (h[i-1] > h[i] && h[i+1] > h[i]) n++;
    return n;
}
long long sandSeals(const vector<int>& m, int b) {
    return min((int)m.size(), b);
}
long long starGlow(const vector<vector<int>>& events, int d) {
    int best = 0;
    for (const auto &e: events) best = max(best, e[3]);
    return best;
}

long long auroraGates(const vector<int>& pulses, int k) {
    long long total = 0;
    for (int i = 1; i < (int)pulses.size(); ++i)
        if (pulses[i] == -pulses[i-1]) total += 2;
    return total;
}

long long mistPhases(const vector<vector<int>>& links, int n) {
    // Incorrectly treats the entire network as invalid if any tower is isolated.
    if (links.size() < n-1) return 0;
    return links.size();
}

long long tideMotifs(const vector<vector<int>>& notes, int k) {
    return notes.size();
}
