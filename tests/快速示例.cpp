#include <algorithm>
#include <vector>

// 每个编号只查一次表，离开窗口时直接使用记录的槽位。
long long sandSeals(const std::vector<int>& marks, int budget) {
    struct Seal { int id, counts[2]; };
    unsigned size = 1;
    while (size < 2 * marks.size()) size <<= 1;
    std::vector<Seal> table(size);
    std::vector<unsigned> slots(marks.size());
    int cost = 0, left = 0, longest = 0;
    for (int i = 0; i < static_cast<int>(marks.size()); i++) {
        int side = marks[i] < 0;
        int x = side ? -marks[i] : marks[i];
        unsigned hash = x * 2654435761u;
        unsigned j = (hash ^ (hash >> 16)) & (size - 1);
        while (table[j].id && table[j].id != x) j = (j+1) & (size-1);
        slots[i] = j;
        table[j].id = x;
        auto& count = table[j].counts;
        cost += (count[side] >= count[1-side]) + (!count[side] && count[1-side]);
        ++count[side];
        while (cost > budget) {
            int s = marks[left] < 0;
            auto& c = table[slots[left++]].counts;
            --c[s];
            cost -= (c[s] >= c[1-s]) + (!c[s] && c[1-s]);
        }
        longest = std::max(longest, i-left+1);
    }
    return longest;
}
