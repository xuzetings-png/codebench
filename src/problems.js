export const problems = [
  {
    id: 'P01',
    level: '简单',
    title: '谷底双铃',
    points: 500,
    fn: 'valleyBells',
    signature: 'long long valleyBells(const std::vector<int>& heights)',
    params: 'heights',
    description:
      '山路每格有一只铃。把每段连续等高的格子尽量向两侧延伸，若这段左右紧邻的格子都存在且都更高，它就是一处谷底。左岸比谷底高 L 米，就从谷底最左格起向右敲响 L 格；右岸高 R 米，就从最右格起向左敲响 R 格。两边都只敲到这段谷底的边界为止。返回整条路上被左右两侧都敲响的铃的总数，每只铃只计一次。',
    limit:
      '1 ≤ heights.length ≤ 50 000，每格高度为 0 到 10⁹ 之间的整数。单格也能成为谷底，两岸高度只看紧邻格。',
    examples: [
      [[[4, 2, 2, 2, 4]], 1, '谷底宽 3，左侧敲前两格，右侧敲后两格，只有中间一格重合。'],
      [[[2, 1, 5, 0, 0, 3]], 3, '第一处谷底有 1 只双响铃，第二处有 2 只。'],
    ],
  },
  {
    id: 'P02',
    level: '中等',
    title: '沙海双印',
    points: 1000,
    fn: 'sandSeals',
    signature: 'long long sandSeals(const std::vector<int>& marks, int budget)',
    params: 'marks, budget',
    description:
      '商队要连续走过若干驿站。每站需盖一个印记，+x 盖在编号 x 的印板正面，−x 盖在该编号的背面。每块印板只能对应一个编号，每面最多盖一次。同一编号只要在本次行程中正反面都用到，就还需一枚封签，不论用了几块板。每块板和每枚封签各占 1 格行囊。可以自由安排盖印，途中不能丢弃或清空印板。给定容量 budget，返回能连续走过的最多站数。',
    limit:
      '1 ≤ marks.length ≤ 30 000，1 ≤ |marks[i]| ≤ 10⁹，0 ≤ budget ≤ 60 000。输入均为整数。可从任意站出发，走不了任何一站时返回 0。',
    examples: [
      [[[2, -2, 2, 7, -7], 3], 3, '前三站用两块 2 号板和一枚封签。任意连续四站都至少要 4 格。'],
      [[[4, 4, -4, -4], 3], 4, '两块 4 号板各用两面，再加一枚封签。'],
    ],
  },
  {
    id: 'P03',
    level: '困难',
    title: '星塔余辉',
    points: 1500,
    fn: 'starGlow',
    signature: 'long long starGlow(const std::vector<std::vector<int>>& events, int d)',
    params: 'events, d',
    description:
      '一座星塔可任选若干次观测，每次为 [s, e, c, v]，占用第 s 至第 e 夜（含两端），使用颜色 c，获得 v 分。选中的观测不能重叠。每次观测结束后留下 d 夜余辉。若下一次选中的观测在余辉期内开始，同色则禁止，异色则额外获得开始当夜在内的剩余余辉夜数。新观测开始时旧余辉立即消失。返回能得到的最大总分。',
    limit:
      '对相邻两次已选观测，令 g = 后一次的 s − 前一次的 e。必须 g ≥ 1。若 g ≤ d，必须异色且奖励 d − g + 1 分；若 g > d，颜色不限且无奖励。第一次无奖励。输入无序，可重复。0 ≤ events.length ≤ 6 000，0 ≤ d ≤ 10⁹，0 ≤ s ≤ e ≤ 10⁹，1 ≤ c ≤ 6，1 ≤ v ≤ 10⁹，均为整数。可不选。',
    examples: [
      [
        [
          [
            [1, 2, 1, 5],
            [3, 3, 1, 8],
            [4, 4, 2, 4],
          ],
          2,
        ],
        14,
        '选后两次得 8 + 4 + 2 分。前两次同色，不能连续选择。',
      ],
      [
        [
          [
            [6, 7, 3, 5],
            [1, 3, 3, 6],
            [4, 6, 2, 1],
          ],
          2,
        ],
        11,
        '按时间选第 2、1 项，间隔为 3，余辉已过。',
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
