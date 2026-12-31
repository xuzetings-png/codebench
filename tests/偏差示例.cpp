// Intentionally incomplete solutions for the scoring demo.
#include <algorithm>
#include <vector>
using namespace std;
long long tailLamps(const vector<int>& wind) {
    return count_if(wind.begin(), wind.end(), [](int v){return v != 0;});
}
long long rivetRoute(const vector<int>& tiles, int budget) {
    return min((int)tiles.size(), budget);
}
long long lunarRelay(const vector<vector<int>>& trips, int d) {
    int best = 0;
    for (const auto& row : trips) best = max(best, row[3]);
    return best;
}
