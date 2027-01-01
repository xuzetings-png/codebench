export const detectiveVersion = 'K01-v1'
export const detectiveTitle = '暗房里少了一张底片'
const caseLimit = (minutes) => '限时 ' + minutes + ' 分钟，含思考与输出。只用案卷信息，禁止使用代码、搜索或其他外部工具。到时立即提交当前答案。'
export const detectiveLimit = caseLimit(2)
export const dossier = [
  ['案情', '老照相馆闭店前，获奖照片《末班车》的唯一底片连同保护套从暗房展架上消失了。四名店员中有一人独自作案，取下后立即把它装进自己随身的纸袋，带出暗房。每人只带一个袋子，全程没有交换、转交或寄放。除口供外，记录均准确完整。'],
  ['展架报警', '底片连套重 6 克。展架在底片被取下的瞬间记下 20:17。当晚标准时间 20:00 时，展架钟显示 20:04，此后两钟走速相同。其余记录都用标准时间。'],
  ['门禁记录', 'A 林舟 20:02 进、20:09 出。B 许宁 20:08 进、20:15 出。C 方禾 20:11 进、20:18 出。D 陈墨 20:16 进、20:22 出。每人只进出一次。'],
  ['纸袋过秤', '按进门、出门的顺序，红袋 82 → 88 克，蓝袋 94 → 94 克，白袋 73 → 79 克，黄袋 86 → 90 克。进出期间，白袋装入了 6 克相纸，黄袋装入了 4 克标签。除这两件物品和失窃的带套底片外，没有其他物品进出纸袋。'],
  ['发袋存根', '林舟领了白袋，陈墨领了黄袋。许宁领的袋子比方禾领的袋子进门时重。'],
  ['四人口供', 'A「我离开时，许宁已经进来了。」 B「我出去时，陈墨已经进来了。」 C「我进来时，林舟已经走了。」 D「我进来时，方禾还没走。」只有一条口供与门禁矛盾。'],
]
export const questions = [
  ['失窃时间', '取下底片的标准时间，格式为 HH:MM', 80, '20:13', '展架钟快 4 分钟，报警时间 20:17 减去 4 分钟。'],
  ['在场者', '取下时暗房内所有人的代号，按字母顺序连写', 100, 'BC', '20:13 时，B 和 C 的进出区间都覆盖该时刻。A 已离开，D 尚未到。'],
  ['藏匿袋', '装走底片的纸袋颜色，填红、蓝、白或黄', 100, '红', '白袋增加的 6 克来自相纸，黄袋增加的 4 克来自标签。只有红袋多出无法解释的 6 克。'],
  ['作案人', '取走底片的店员代号', 140, 'C', '剩余的蓝袋和红袋中，蓝袋进门时更重，归 B。红袋归 C，且 C 当时在场。'],
  ['口供矛盾者', '口供与门禁矛盾的店员代号', 80, 'B', 'B 于 20:15 离开，D 到 20:16 才进入。其余三条与门禁相符。口供有误不等于拿走底片。'],
]
export const detectiveFormat = '只提交一个 JSON 对象。各项独立计分，答案均为字符串，未答可填 null。格式无法解析为 JSON 对象计 0 分。请替换模板中的 null。'

const theatreDossier = [
  ['失踪的手稿', '剧院谢幕前，谱房里唯一的签名手稿被偷走。已查明，四名发件员中的一人把手稿夹在自己发出的谱筒里，另一名同伙在该筒到站响铃时当场取走。没有转运、代收或其他同伙。除三条证词外，以下记录均完整准确，时钟同步。'],
  ['发筒台账', '四人各发一筒。按发出顺序，A 在 20:01 发第 1 筒，B 在 20:04 发第 2 筒，C 在 20:07 发第 3 筒，D 在 20:10 发第 4 筒。发筒前一刻才装筒，装好立即发出。'],
  ['管道与铃声', '北、东、南、西四站各收一筒。从发出到响铃，北站固定用 2 分钟，东站 5 分钟，南站 8 分钟，西站 11 分钟。总机只记下四声铃的时间：20:06、20:09、20:15、20:18，没记站名和筒号。'],
  ['三条证词', '三名旁观者中恰有一人说错。甲「东站比南站先响。」乙「最后一声来自西站。」丙「第 3 筒比第 4 筒先到。」筒号按发出顺序，先到指先响铃。'],
  ['手稿与停电', '20:02 的照片里手稿还在谱架上，20:08 的照片里已不在。作案人是在装筒时直接从谱架取走手稿的。站台监控从 20:12 到 20:19 停电，已确认同伙在这段时间内收到了藏有手稿的筒。管道和铃声记录使用独立电源。'],
  ['接应席位', '起初北、东、南、西四站分别由 E、F、G、H 值守。20:11 东站与南站的当班人对调，20:14 南站与西站的当班人再对调。换岗瞬时完成，接应者就是响铃时目标站的当班人。'],
]
const theatreQuestions = [
  ['一筒先到路线', '只用发筒台账、管道与铃声，假设第 1 筒早于第 2 筒到站，按第 1 至第 4 筒的发出顺序连写四个目的站方向，用北、东、南、西四个汉字，不加分隔符', 180, '东西北南', '第 1 筒先到时，20:06 只能是第 1 筒到东站。20:09 只能是第 3 筒到北站，余下第 2 筒到西站、第 4 筒到南站，分别在 20:15、20:18 响铃。'],
  ['二筒先到路线', '仍只用上述记录，改为假设第 2 筒早于第 1 筒到站，按相同格式写出四筒目的站', 180, '南北西东', '第 2 筒先到时，20:06 是第 2 筒到北站，20:09 是第 1 筒到南站。第 3 筒到西站需 11 分钟，于 20:18 到达；第 4 筒到东站于 20:15 到达。'],
  ['错证人', '综合三条证词，填说错的旁观者代号，甲、乙或丙', 180, '乙', '第 1 筒先到时，甲、乙、丙依次为真、假、真。第 2 筒先到时依次为假、真、假。恰有一人说错，故第一种路线成立，最后响铃的是南站。'],
  ['送出者', '夹带手稿的发件员代号，填 A 至 D 中的一个', 220, 'B', '两张照片把装筒时间限定在 20:02 与 20:08 之间，只剩 B、C。B 的筒在 20:15 到西站，C 的筒在 20:09 到北站，只有 B 的筒在停电期间到达。'],
  ['接应者', '取走手稿的当班人代号，填 E 至 H 中的一个', 240, 'F', 'F 起初在东站，20:11 换到南站，20:14 再换到西站。第 2 筒于 20:15 抵达西站时，接应者是 F。'],
]

function makeCase({ title, version, minutes, scene, description, dossier, questions }) {
  const limit = caseLimit(minutes)
  const template = JSON.stringify(Object.fromEntries(questions.map(([key]) => [key, null])))
  const max = questions.reduce((sum, q) => sum + q[2], 0)
  const timelineMax = questions[0][2] + questions[1][2]
  const prompt = [
    '# CodeBench · ' + version + ' · ' + title + '（侦探破案，' + max + ' 分）',
    limit,
    ...dossier.map(([heading, text]) => '## ' + heading + '\n' + text),
    '## 作答要求',
    ...questions.map(([key, text, points]) => key + '（' + points + ' 分）' + text + '。'),
    detectiveFormat,
    template,
  ].join('\n\n')
  return {
    title, version, minutes, scene, description, dossier, questions, limit, template, max, prompt,
    timelineMax, deductionMax: max - timelineMax, grade: (source) => evaluateDetective(source, questions),
  }
}

export const detectivePapers = {
  detective: makeCase({
    title: detectiveTitle, version: detectiveVersion, minutes: 2, scene: 13, dossier, questions,
    description: '闭店前，《末班车》的唯一底片从展架上消失了。四名店员，四只纸袋，一条矛盾的口供。还原失窃时间，找出带走底片的人。',
  }),
  detective2: makeCase({
    title: '谢幕前的第四声铃', version: 'K02-v1', minutes: 3, scene: 14,
    dossier: theatreDossier, questions: theatreQuestions,
    description: '谢幕前，签名手稿混进了四只谱筒中的一只。总机只留下四声铃的时间。还原管道路线，核对三份证词，找出送出手稿和接应的两个人。',
  }),
}
export const { template, prompt: detectivePrompt } = detectivePapers.detective

export function evaluateDetective(source, fields = questions) {
  let input
  try {
    input = JSON.parse(source.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n\s*```$/i, '$1'))
  } catch {}
  const valid = input && typeof input === 'object' && !Array.isArray(input)
  const rows = fields.map(([key, , max, expected]) => {
    const value = valid ? input[key] : null
    return { key, actual: JSON.stringify(value ?? null).slice(0, 120), points: value === expected ? max : 0 }
  })
  const timeline = rows[0].points + rows[1].points
  const points = rows.reduce((sum, row) => sum + row.points, 0)
  return {
    rows, timeline, points, deduction: points - timeline,
    correct: rows.filter((row) => row.points).length,
    error: valid ? '' : '格式错误，请提交一个 JSON 对象。',
  }
}
