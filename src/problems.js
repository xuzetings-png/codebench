// Public fixtures only. Keep private contest materials out of this tree and the compiled HTML.
export const problems = [
  {
    id: 'P01',
    title: '风标尾灯',
    level: '简单',
    points: 500,
    fn: 'tailLamps',
    params: 'wind',
    signature: 'long long tailLamps(const std::vector<int>& wind)',
    description:
      '按秒记录的正数和负数分别表示两种风向，绝对值表示风力，0 表示静风。每段连续同向的非零记录都尽量向两边延伸，形成一阵风。每阵风点亮的灯数为持续秒数与最后一秒风力的较小值。若紧随其后的第一条记录为 0，则这阵风的灯数翻倍。返回总灯数。记录结束不算静风。',
    limit: '0 ≤ wind.length ≤ 50 000，−10⁹ ≤ wind[i] ≤ 10⁹，输入均为整数。',
    examples: [
      [[[3, 1, 0, -4, -5, 2]], 5, '先后得到 2、2、1 盏。'],
      [[[0, -3, -1, 0, 0]], 2, '末秒风力为 1，静风仅触发一次翻倍。'],
    ],
  },
  {
    id: 'P02',
    title: '沙舟铆钉',
    level: '中等',
    points: 1000,
    fn: 'rivetRoute',
    params: 'tiles, budget',
    signature: 'long long rivetRoute(const std::vector<int>& tiles, int budget)',
    description:
      '沙舟沿路线连续经过一段石板，每块石板有一个型号。对选中路段内每个出现 c 次的型号，每三次需要一枚铆钉，不足三次按三次计。若 c 至少为 2，该型号还需要一枚防松铆钉，总共只追加一次。各型号独立计费。给定铆钉总数 budget，返回可连续经过的最大石板数。不能经过任何石板时返回 0。',
    limit: '0 ≤ tiles.length ≤ 30 000，1 ≤ tiles[i] ≤ 60 000，0 ≤ budget ≤ 60 000，输入均为整数。',
    examples: [
      [[[8, 8, 8, 8, 1], 2], 3, '前三块用两枚，四块同型号需三枚。'],
      [[[1, 2, 1, 2, 2], 3], 4, '后四块中，型号 1 用一枚，型号 2 用两枚。'],
    ],
  },
  {
    id: 'P03',
    title: '月台换色',
    level: '困难',
    points: 1500,
    fn: 'lunarRelay',
    params: 'trips, d',
    signature: 'long long lunarRelay(const std::vector<std::vector<int>>& trips, int d)',
    description:
      '每班月车记为 [t, a, b, v]。在时刻 t 用 a 色车票换到 b 色车票并获得 v 分。首班车可任选，之后只能用手中的票乘车。两次相邻乘车的时间差 g 必须满足 1 ≤ g ≤ d，并额外获得 g − 1 分。每次乘车都会用新票替换旧票。返回能获得的最高总分，可以不乘车。',
    limit:
      '0 ≤ trips.length ≤ 6 000。各班次无序，可重复。0 ≤ t, d ≤ 10⁹，1 ≤ a, b ≤ 8，1 ≤ v ≤ 10⁹，均为整数。首班车没有等待奖励，同一时刻最多乘一次。',
    examples: [
      [
        [
          [
            [5, 2, 3, 4],
            [1, 1, 2, 8],
            [6, 3, 4, 3],
          ],
          4,
        ],
        18,
        '按时刻 1、5、6 乘车，基础分 15，等待分 3。',
      ],
      [
        [
          [
            [0, 1, 2, 7],
            [0, 2, 3, 9],
          ],
          2,
        ],
        9,
        '不能在同一时刻换乘。',
      ],
    ],
  },
]
export function promptFor(list, language = 'cpp') {
  if (!list.length) throw Error('请至少选择一道题')
  const cpp = language === 'cpp'
  return [
    '# CodeBench · 编程评测 v1.3 · ' + (cpp ? 'C++17' : 'JavaScript'),
    '请独立完成以下 ' +
      list.length +
      ' 道编程题，基准分共 ' +
      list.reduce((sum, p) => sum + p.points, 0) +
      ' 分。',
    '## 得分目标',
    '**先确保全部用例通过，再兼顾运行速度、内存效率和代码简洁度。比参考解更快就有额外奖励，解法耗时越短，得分越高，速度分不设上限。** 请按最大输入规模选择算法，减少重复计算和不必要的内存分配。',
    '- 用例通过率占基准分的 75%，边界表现占 15%。该题全部用例通过后才计速度分。与参考解同速可得 10% 的基准分作为速度分。',
    '- 比参考解快时，每将耗时减半，就额外获得该题基准分的 10%，中间按对数连续计分。暂不计其他奖励，以基准 100 分为例，同速得 100 分，耗时为参考解的一半得 110 分，四分之一得 120 分。',
    '- 比参考解慢时，速度分从基准分的 10% 线性递减，到参考耗时的 5 倍时降至 0 分。',
    '- 速度分只比较同语言下的函数运行耗时。每个压力用例测 3 轮，取中位耗时后求和。生成答案和编译的时间不计分。不得针对测试数据硬编码。',
    '- 下列两项仅在该题全部通过后额外加分，均与同语言参考解比较。持平或更差不扣分。各项相加后四舍五入。',
    '- 内存奖励为基准分 × 10% × 峰值内存节省比例。比较压力用例中单个 WebAssembly 实例的最大线性内存容量，尽量避免多余的数据复制与分配。',
    '- 简洁度奖励为基准分 × 5% × 代码量节省比例。按函数体和辅助代码的有效词元计量，嵌套的控制结构每深入一层另计 2 个单位。空白、注释和标识符长度不计。请保留清晰命名，避免冗余逻辑、深层嵌套和宏技巧。无法可靠解析时不计此项。',
    '- 例如基准 1000 分，全部通过、耗时减半、内存节省 30%、代码量减少 20%，得 1000 + 100 + 30 + 10 = 1140 分。',
    '## 作答要求',
    ...(cpp
      ? [
          '- 使用 C++17，按各题签名实现全局函数，返回 long long。包含所需的标准头文件，不要定义 main 或 Solution 类。',
          '- 所有答案合并到同一个 cpp 代码块中，只输出这一个代码块。辅助函数不要重名，不要包含测试或解释。',
          '- 每个用例独立运行。只使用标准库，不可读写文件、联网、读写标准输入输出。',
          '- 环境为 Clang 22、-std=c++17 -O2、libc++ 和 WebAssembly（wasm32，int 和 long 均为 32 位）。',
        ]
      : [
          '- 使用标准 JavaScript（ES2020），严格按题中函数名和参数顺序实现同步函数，返回一个 Number 整数。',
          '- 将全部函数放在同一个 javascript 代码块里。只输出代码块，不要测试、解释、模块导出或顶层调用。辅助函数不要重名。',
          '- 每次调用独立运行。不可读写文件、联网、打印或使用 Node.js、浏览器 API、第三方库。',
          '- 环境为 QuickJS（WebAssembly）。',
        ]),
    '- 内存上限 64 MiB，每个用例限时 800 ms，单题累计执行预算 4 秒。',
    ...list.flatMap((p) => [
      '## ' + p.id + ' ' + p.title + '（' + p.level + '，基准 ' + p.points + ' 分）',
      p.description,
      p.limit,
      cpp ? '`' + p.signature + ';`' : '`function ' + p.fn + '(' + p.params + ') { /* 返回整数 */ }`',
      ...p.examples.map(
        ([args, result, why]) =>
          '- ' + p.fn + '(' + args.map((a) => JSON.stringify(a)).join(', ') + ') → ' + result + '。' + why,
      ),
    ]),
  ].join('\n\n')
}
export function extract(text, language = 'cpp') {
  const cpp = language === 'cpp'
  const lang = cpp ? /^(cpp|c\+\+|cc|cxx|c|gnu\+\+)?(11|14|17|20|23)?$/i : /^(js|javascript|jsx|es\d+|mjs)?$/i
  text = text.replace(/\r\n/g, '\n').trim()

  const blocks = [...text.matchAll(/^`{3}([^\n]*)\n([\s\S]*?)^`{3}[ \t]*\r?$/gm)]
  const source = blocks.length
    ? blocks
        .filter((m) => lang.test(m[1].trim()))
        .map((m) => m[2])
        .join(cpp ? '\n' : '\n;\n')
    : text
  return cpp
    ? source.trim()
    : source.replace(/^([ \t]*)export\s+(?:default\s+)?(?=(?:function|const|let|var)\b)/gm, '$1').trim()
}
export function detect(code, language = 'cpp') {
  if (language === 'cpp') {
    const clean = code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"/g, ' ')
    return problems.filter((p) => new RegExp('\\b' + p.fn + '\\s*\\(').test(clean)).map((p) => p.id)
  }
  return problems
    .filter((p) =>
      new RegExp('\\b(?:function\\s+' + p.fn + '\\b|(?:let|const|var)\\s+' + p.fn + '\\s*=)').test(code),
    )
    .map((p) => p.id)
}
