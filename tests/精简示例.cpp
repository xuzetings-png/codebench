#include <algorithm>
#include <array>
#include <cstdlib>
#include <unordered_map>
#include <vector>
using namespace std;

// 一个编号只占一条哈希表记录。两面次数较大值是板数，较小值非零则另占一格封签。
long long sandSeals(const vector<int>& marks, int budget) {
    unordered_map<int, array<int, 2>> counts;
    int first=0, best=0;
    auto update = [&](int x, int delta) {
        auto& [a,b] = counts[abs(x)];
        auto space = [&]{return max(a,b) + (a && b);};
        budget += space();
        (x > 0 ? a : b) += delta;
        budget -= space();
    };
    for (int i=0; i<(int)marks.size(); ++i) {
        update(marks[i],1);
        while (budget<0) update(marks[first++],-1);
        best=max(best,i+1-first);
    }
    return best;
}
