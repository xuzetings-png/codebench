#include <algorithm>
#include <vector>
using namespace std;

// 只有第 1、2、4、7、10… 块同型号石板会增加消耗。
// 单个型号至多出现 30 000 次，16 位计数足够。
long long rivetRoute(const vector<int>& tiles, int budget) {
    vector<unsigned short> count(60001);
    auto extra = [](int n){ return n == 1 || n % 3 == 0; };
    int start = 0, best = 0;
    for (int i = 0; i < (int)tiles.size(); ++i) {
        budget -= extra(count[tiles[i]]++);
        while (budget < 0) budget += extra(--count[tiles[start++]]);
        best = max(best, i - start + 1);
    }
    return best;
}
