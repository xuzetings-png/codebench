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
