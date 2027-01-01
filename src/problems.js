export const problems = [
  {
    id: 'P01',
    answerMinutes: 1,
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
    answerMinutes: 3,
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
    matrix: true,
    answerMinutes: 5,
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
  {
    id: 'P04',
    answerMinutes: 10,
    level: '挑战',
    title: '极光合闸',
    points: 2000,
    fn: 'auroraGates',
    signature: 'long long auroraGates(const std::vector<int>& pulses, int k)',
    params: 'pulses, k',
    description:
      '极光站每秒收到一个非零脉冲，绝对值是闸门编号，正负号是极性。选取一段连续且非空的记录。只看这段中出现过的闸门，每扇必须恰好出现两次或三次，并且按时间单独读出这扇门的脉冲时，相邻两次极性必须相反。出现三次的闸门需要各占一个备用槽，最多有 k 个槽。返回所有满足条件的区间的长度之和。不同起止位置分别计入，区间可以重叠。',
    limit:
      '1 ≤ pulses.length ≤ 12 000，1 ≤ |pulses[i]| ≤ 10⁹，0 ≤ k ≤ pulses.length，均为整数。每段独立判断，区间外的记录没有影响。无合法区间时返回 0。答案不取模。',
    examples: [
      [
        [[1, -1, 1, 2, -2], 1],
        18,
        '下标从 1 开始。合法区间为 [1,2]、[2,3]、[4,5]、[1,3]、[2,5]、[1,5]，长度之和为 2 + 2 + 2 + 3 + 4 + 5 = 18。',
      ],
      [[[1, -1, 1, 2, -2], 0], 10, '没有备用槽，去掉长度 3 和 5 的两个区间，剩余长度之和为 10。'],
      [[[1, 2, -1, -2], 0], 4, '只有整个区间合法。两扇门的脉冲交错，各自的极性都交替。'],
    ],
  },
  {
    id: 'P05',
    matrix: true,
    scene: 11,
    answerMinutes: 18,
    level: '极难',
    title: '雾环三相',
    points: 2500,
    fn: 'mistPhases',
    signature: 'long long mistPhases(const std::vector<std::vector<int>>& links, int n)',
    params: 'links, n',
    description:
      '雾环有 n 座塔，编号 1 至 n。对每个整数时刻 t（0 ≤ t < 300000）独立计算。links 的每行 [l,r,u,v] 在 l ≤ t < r 时生效，将 u 与 |v| 无向连通，并施加相位约束。每座塔的相位 x 取 0、1、2。若 v > 0，要求 x[|v|] ≡ x[u] + 1 (mod 3)；若 v < 0，要求 x[|v|] ≡ 1 − x[u] (mod 3)。连通性不分方向，公式按给定顺序解释。\n\n在每个连通块内，若存在一种满足块内全部生效约束的相位分配，使三座不同塔 a、b、c 的相位依次为 0、1、2，则有序三元组 (a,b,c) 在该时刻计 1 分。同一三元组在同一时刻只计一次，不同三元组可使用不同的分配。无解的块得 0 分，不影响其他块。不能跨块选塔。返回所有时刻、所有块的总分。',
    limit:
      '1 ≤ n ≤ 6000，0 ≤ links.length ≤ 8000。每行恰有四个整数，0 ≤ l < r ≤ 300000，1 ≤ u, |v| ≤ n。允许自环、重复记录和重叠时段，输入无序。各时刻之间不继承相位。答案不取模，保证不超过 7 200 000 000 000 000。',
    examples: [
      [
        [
          [
            [1, 5, 1, 2],
            [2, 6, 2, 3],
          ],
          3,
        ],
        9,
        '仅时刻 2、3、4 三塔连通。每次可计 (1,2,3)、(3,1,2)、(2,3,1)，合计 9 分。',
      ],
      [
        [
          [
            [1, 5, 1, 2],
            [2, 6, 2, 3],
            [3, 4, 1, -1],
          ],
          3,
        ],
        7,
        '时刻 3 的反向自环迫使 1 号塔相位为 2，只剩 (2,3,1)。其余两次各得 3 分。',
      ],
      [
        [
          [
            [0, 3, 1, 2],
            [0, 3, 2, 3],
            [1, 2, 3, 2],
            [0, 3, 4, 4],
          ],
          4,
        ],
        6,
        '4 号塔始终自相矛盾。前三座塔仅在时刻 1 无解，时刻 0 和 2 各得 3 分。',
      ],
    ],
  },
  {
    id: 'P06',
    matrix: true,
    scene: 12,
    answerMinutes: 22,
    level: '巅峰',
    title: '潮弦孤调',
    points: 3000,
    fn: 'tideMotifs',
    signature: 'long long tideMotifs(const std::vector<std::vector<int>>& notes, int k)',
    params: 'notes, k',
    description:
      '潮弦台按顺序录下 n 个音符。第 i 行 notes[i] = [hᵢ, sᵢ, Lᵢ, Rᵢ] 分别记录音高、极性、左留白、右留白。任意连续 d 个音符构成一段旋律（d ≥ 1）。两段旋律相同，当且仅当长度相等，且给其中一段的所有音高加上同一个整数后，逐项等于另一段。极性和留白不参与比较。因此所有单音都属于同一种旋律。\n\n对一种长度为 d 的旋律，选它的三次出现，末尾位置依次为 i < j < t。只取三处末尾的属性。若 sᵢ = sₜ = −sⱼ，且 j − i ≥ d + Rᵢ + Lⱼ、t − j ≥ d + Rⱼ + Lₜ，就形成一次方向为 sᵢ 的回声，称 j 为它的中心。\n\n对每种旋律分别统计 +1 和 −1 两个方向。某方向至少有 k 个不同的中心，就称该旋律支持这个方向。同一中心有多种首尾搭配也只算一次。不同回声之间可以复用位置或重叠。若一种旋律恰好支持一个方向，就把 d 加入答案一次。两种方向都支持或都不支持则不计。返回所有不同旋律的得分之和。',
    limit:
      '1 ≤ n = notes.length ≤ 28000，k 为 1 或 2。每行恰有四个整数，−10⁹ ≤ hᵢ ≤ 10⁹，相邻音高之差的绝对值不超过 2，sᵢ ∈ {−1, 1}，0 ≤ Lᵢ, Rᵢ ≤ n。答案不取模，最大不超过 n(n+1)(n+2)/6。样例说明的位置从 1 开始。',
    examples: [
      [
        [
          [
            [0, 1, 0, 0],
            [1, 1, 0, 0],
            [2, -1, 0, 0],
            [3, -1, 0, 0],
            [4, 1, 0, 0],
            [5, 1, 0, 0],
          ],
          1,
        ],
        3,
        '单音的正向中心为 3、4。连续升一度的双音只有正向中心 4，对应末尾 (2,4,6)。合计 1 + 2。',
      ],
      [
        [
          [
            [0, 1, 0, 0],
            [1, 1, 0, 0],
            [2, -1, 0, 0],
            [3, -1, 0, 0],
            [4, 1, 0, 0],
            [5, 1, 0, 0],
          ],
          2,
        ],
        1,
        '同一段录音改为要求两个中心，只有单音得分。',
      ],
      [
        [
          [
            [0, 1, 0, 0],
            [2, -1, 0, 1],
            [1, -1, 1, 0],
            [2, 1, 0, 0],
          ],
          2,
        ],
        1,
        '首尾固定为 1、4，中心 2 和 3 均恰好满足留白要求。',
      ],
      [
        [
          [
            [0, 1, 0, 0],
            [1, -1, 0, 0],
            [2, 1, 0, 0],
            [3, -1, 0, 0],
          ],
          1,
        ],
        0,
        '单音同时支持正反两个方向，不计分。',
      ],
    ],
  },
]
export const languageNames = { cpp: 'C++17', js: 'JavaScript', python: 'Python 3', java: 'Java 17' }

export function signatureFor(p, language = 'cpp') {
  if (language === 'cpp') return p.signature + ';'
  if (language === 'js') return 'function ' + p.fn + '(' + p.params + ') { /* 返回整数 */ }'
  const [array, scalar] = p.params.split(', ')
  if (language === 'python') {
    const args = [array + ': ' + (p.matrix ? 'list[list[int]]' : 'list[int]')]
    if (scalar) args.push(scalar + ': int')
    return 'def ' + p.fn + '(' + args.join(', ') + ') -> int:'
  }
  const args = [(p.matrix ? 'int[][] ' : 'int[] ') + array]
  if (scalar) args.push('int ' + scalar)
  return 'public static long ' + p.fn + '(' + args.join(', ') + ')'
}

const browserLimit = '- 内存上限 64 MiB，每个用例限时 800 ms，单题累计执行预算 4 秒。'
const localRules = [
  '- 只用标准库，不读写文件、联网、创建进程或线程、读写标准输入输出。每题单独启动进程，同一题会多次调用，请勿依赖调用顺序或在调用间保留状态。',
  '- 每次调用限时 2 秒，单题进程限时 15 秒。',
]
const instructions = {
  cpp: [
    '- 使用 C++17，按各题签名实现全局函数，返回 long long。包含所需的标准头文件，不要定义 main 或 Solution 类。',
    '- 所有答案合并到同一个 cpp 代码块中，只输出这一个代码块。辅助函数不要重名，不要包含测试或解释。',
    '- 每个用例独立运行。只使用标准库，不可读写文件、联网、读写标准输入输出。',
    '- 环境为 Clang 22、-std=c++17 -O2、libc++ 和 WebAssembly（wasm32，int 和 long 均为 32 位）。',
    browserLimit,
  ],
  js: [
    '- 使用标准 JavaScript（ES2020），严格按题中函数名和参数顺序实现同步函数，返回一个 Number 整数。',
    '- 将全部函数放在同一个 javascript 代码块里。只输出代码块，不要测试、解释、模块导出或顶层调用。辅助函数不要重名。',
    '- 每次调用独立运行。不可读写文件、联网、打印或使用 Node.js、浏览器 API、第三方库。',
    '- 环境为 QuickJS（WebAssembly）。',
    browserLimit,
  ],
  python: [
    '- 使用兼容 Python 3.9 的语法，按题中签名实现顶层函数，返回 int。输入数组为列表。不要定义 Solution 类。',
    '- 将全部函数和所需导入放在同一个 python 代码块中。只输出这一个代码块，不要测试、解释或顶层调用。辅助函数不要重名。',
    '- Python 进程内存上限 512 MiB。',
    ...localRules,
  ],
  java: [
    '- 使用 Java 17，按题中签名在同一个 class Solution 中实现 public static 方法，返回 long。注意中间计算的整数溢出。',
    '- 只输出一个 java 代码块，包含所需 import 和完整的 Solution 类。不要声明 package、main、测试或解释。辅助类写成静态嵌套类。',
    '- JVM 堆上限 256 MiB，进程内存上限 512 MiB。示例用方括号表示数组。',
    ...localRules,
  ],
}

export function promptFor(list, language = 'cpp') {
  if (!list.length) throw Error('请至少选择一道题')
  const memory = language === 'python' || language === 'java'
    ? '单题进程的峰值常驻内存（RSS，含运行时）'
    : '压力用例中单个 WebAssembly 实例的峰值线性内存'
  return [
    '# CodeBench · 编程评测 v1.7 · ' + languageNames[language],
    '请独立完成以下 ' +
      list.length +
      ' 道编程题，基准分共 ' +
      list.reduce((sum, p) => sum + p.points, 0) +
      ' 分。',
    '## 作答时限',
    list.map((p) => p.id + ' 限时 ' + p.answerMinutes + ' 分钟').join('，') +
      '。思考、编写和输出代码均计入作答时间，请提前留出输出时间。',
    '每题从开始作答时独立计时。**时间一到，无论是否完成，都必须立即停止思考和优化，提交当前能给出的最佳代码。** 不得申请延时。',
    ...(list.length > 1
      ? [
          '按题目顺序作答，时间不可跨题借用。每题到时立即定稿，转入下一题，不再回改。最后一题到时必须交卷，按下方格式一次性输出全部答案。',
        ]
      : []),
    '## 得分目标',
    '**先确保全部用例通过，再兼顾运行速度、内存效率和代码简洁度。比参考解更快就有额外奖励，解法耗时越短，得分越高，速度分不设上限。** 请按最大输入规模选择算法，减少重复计算和不必要的内存分配。',
    '- 用例通过率占基准分的 75%，边界表现占 15%。该题全部用例通过后才计速度分。全对先补足剩余的 10%，再与同语言参考解比较。速度和内存独立加减分，持平或测量缺失的项目不加不扣。单题汇总后四舍五入。',
    '- 比参考解快时，每将耗时减半，就额外获得该题基准分的 10%，中间按对数连续计分。假设内存和代码量持平，以基准 100 分为例，同速得 100 分，耗时为参考解的一半得 110 分，四分之一得 120 分。',
    '- 比参考解慢时，扣基准分 × 8% × (1 − 参考耗时 / 实测耗时)。',
    '- 速度分只比较同语言下的函数运行耗时。每个压力用例测 3 轮，取中位耗时后求和。生成答案和编译的时间不计分。不得针对测试数据硬编码。',
    '- 全对后比较' + memory + '。峰值低于参考解时，内存奖励为基准分 × 10% × (1 − 实测峰值 / 参考峰值)。超出时，扣基准分 × 5% × (1 − 参考峰值 / 实测峰值)。',
    '- 例如基准 1000 分，全部通过、耗时和峰值内存均为参考解的两倍、代码量持平，得 1000 − 40 − 25 = 935 分。',
    '- 全对后，简洁度奖励为基准分 × 5% × 代码量节省比例。代码更长不扣分。按函数体和辅助代码的有效词元计量，嵌套的控制结构每深入一层另计 2 个单位。空白、注释和标识符长度不计。请保留清晰命名，避免冗余逻辑、深层嵌套和宏技巧。无法可靠解析时不计此项。',
    '- 例如基准 1000 分，全部通过、耗时减半、内存节省 30%、代码量减少 20%，得 1000 + 100 + 30 + 10 = 1140 分。',
    '## 作答要求',
    ...instructions[language],
    ...list.flatMap((p) => [
      '## ' +
        p.id +
        ' ' +
        p.title +
        '（' +
        p.level +
        '，基准 ' +
        p.points +
        ' 分，限时 ' +
        p.answerMinutes +
        ' 分钟）',
      p.description,
      p.limit,
      '`' + signatureFor(p, language) + '`',
      ...p.examples.map(
        ([args, result, why]) =>
          '- ' + p.fn + '(' + args.map((a) => JSON.stringify(a)).join(', ') + ') → ' + result + '。' + why,
      ),
    ]),
  ].join('\n\n')
}
export function extract(text, language = 'cpp') {
  const lang = {
    cpp: /^(cpp|c\+\+|cc|cxx|c|gnu\+\+)?(11|14|17|20|23)?$/i,
    js: /^(js|javascript|jsx|es\d+|mjs)?$/i,
    python: /^(python|py)(\s*3(\.\d+)?)?$/i,
    java: /^java(\s*17)?$/i,
  }[language]
  text = text.replace(/\r\n/g, '\n').trim()

  const blocks = [...text.matchAll(/^`{3}([^\n]*)\n([\s\S]*?)^`{3}[ \t]*\r?$/gm)]
  const source = blocks.length
    ? blocks
        .filter((m) => !m[1].trim() || lang.test(m[1].trim()))
        .map((m) => m[2])
        .join(language === 'js' ? '\n;\n' : '\n')
    : text
  return language !== 'js'
    ? source.trim()
    : source.replace(/^([ \t]*)export\s+(?:default\s+)?(?=(?:function|const|let|var)\b)/gm, '$1').trim()
}
export function detect(code, language = 'cpp') {
  if (language === 'python') {
    const clean = code.replace(/#[^\n]*|'''[\s\S]*?'''|"""[\s\S]*?"""|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, ' ')
    return problems.filter((p) => new RegExp('^def[ \\t]+' + p.fn + '\\s*\\(', 'm').test(clean)).map((p) => p.id)
  }
  if (language === 'cpp' || language === 'java') {
    const clean = code.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"/g, ' ')
    const prefix = language === 'java' ? '\\blong\\s+' : '\\b'
    return problems.filter((p) => new RegExp(prefix + p.fn + '\\s*\\(').test(clean)).map((p) => p.id)
  }
  return problems
    .filter((p) =>
      new RegExp('\\b(?:function\\s+' + p.fn + '\\b|(?:let|const|var)\\s+' + p.fn + '\\s*=)').test(code),
    )
    .map((p) => p.id)
}
