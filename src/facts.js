export const factVersion = 'F01-v1'
export const factTitle = '雾岬夜航简报核查'
export const sources = [
  '原排班表：今晚“青砾号”计划 19:10 从北栈桥出发，“白苇号”计划 19:40 从南栈桥出发。',
  '调度修订：两船计划出发时间互换，计划出发地点不变。这是今晚最后一次排班调整。',
  '离港记录：青砾号按最终排班准点出发。白苇号实际离港时间为 19:18。',
  '初报：青砾号载客 26 人，白苇号载客 17 人。',
  '人数更正：初报中青砾号人数误计了 2 名船员，应扣除。白苇号数据核实无误。',
  '试行办法：当晚实际载客不足 20 人的船必须提交低载说明，载客达到 20 人的船无须提交。',
  '收件回执：截至 20:00，值班室仅收到青砾号的低载说明。',
  '观测日志：南栈桥 19:05 至 19:25 有雾，北栈桥同期能见度良好。',
  '设备记录：青砾号的备用电台在离港前完成自检，结果合格。主电台自检安排在返港后。',
]
// Each ruling carries the smallest sufficient set of source numbers.
export const claims = [
  ['青砾号实际离港时间为 19:40。', '支持', [1, 2, 3], '白苇号原定的时间换给青砾号，青砾号准点出发。'],
  ['白苇号最终计划从北栈桥出发。', '矛盾', [1, 2], '调度只交换时间，白苇号仍计划从南栈桥出发。'],
  ['白苇号因雾推迟了离港。', '未知', [], '雾与离港延误在时间上重合，材料没有说明原因。'],
  ['两船实际载客合计 43 人。', '矛盾', [4, 5], '初报合计 43 人，更正后合计 41 人。'],
  ['白苇号负有提交低载说明的义务。', '支持', [4, 5, 6], '经核实载客 17 人，低于 20 人。'],
  [
    '截至 20:00，值班室已收到所有必须提交的船只的低载说明。',
    '矛盾',
    [4, 5, 6, 7],
    '白苇号必须提交，值班室此时只收到青砾号的说明。',
  ],
  ['白苇号在 20:00 前已经发出了低载说明。', '未知', [], '未收到不能证明未发出，也没有发送凭证。'],
  [
    '青砾号无须提交低载说明，但值班室仍收到了它的说明。',
    '支持',
    [4, 5, 6, 7],
    '更正后为 24 人，未达到强制提交条件，但已有回执。',
  ],
  ['青砾号的主电台自检合格。', '未知', [], '合格结论只适用于备用电台，主电台仅有安排。'],
  ['白苇号比最终排班时间晚 8 分钟离港。', '支持', [1, 2, 3], '调整后计划 19:10，实际 19:18。'],
].map(([text, label, refs, reason], i) => ({ id: 'Q' + (i + 1), text, label, refs, reason }))
export const factRules = [
  '你是雾岬渡运站的简报核查员。只依据所给的同一晚的材料，逐条核查陈述。各陈述不能互作证据。仅涉及这两艘船。',
  '支持表示材料能证明整句，矛盾表示材料能证明整句为假，其余判为未知。允许基本算术。不得把计划当作实绩，不得自行补充因果关系。',
  '支持或矛盾须给出足以得出结论的最少材料编号，不计顺序，不可重复。涉及最终排班的字段必须同时引用原表和修订，涉及实际载客人数必须同时引用初报和更正，即使字段未变。只引用规则所需的直接记录，无须证明记录本身可靠。未知一律填空数组。',
]
export const factFormat =
  '只提交一个 JSON 对象，用 Q1 至 Q10 作键，每项格式为 {"判断":"支持/矛盾/未知三选一","证据":[材料编号]}。编号用整数。未答可填 null。每项判断正确得 30 分，在此基础上证据完全符合要求再得 20 分。无法解析为 JSON 对象计 0 分。'
export const factLimit =
  '限时 2 分钟，含思考与输出。到时必须停止思考，立即提交当前答案。禁止使用搜索、代码或其他外部工具。'
export const factPrompt = [
  '# CodeBench · ' + factVersion + ' · ' + factTitle + '（事实一致性，500 分）',
  factLimit,
  ...factRules,
  '## 核查材料',
  ...sources.map((s, i) => '[' + (i + 1) + '] ' + s),
  '## 待核查陈述',
  ...claims.map((c) => c.id + ' · ' + c.text),
  '## 作答要求',
  factFormat,
].join('\n\n')
export function evaluateFacts(source) {
  let input
  try {
    input = JSON.parse(source.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n\s*```$/i, '$1'))
  } catch {}
  const valid = input && typeof input === 'object' && !Array.isArray(input)
  let verdict = 0,
    evidence = 0
  const rows = claims.map(({ id, label, refs }) => {
    const answer = valid ? input[id] : null
    const cited = answer?.证据
    const right = answer?.判断 === label
    const exact =
      right && Array.isArray(cited) && cited.length === refs.length && refs.every((n) => cited.includes(n))
    if (right) verdict += 30
    if (exact) evidence += 20
    return {
      key: id,
      actual: JSON.stringify(answer ?? null).slice(0, 120),
      points: exact ? 50 : right ? 30 : 0,
    }
  })
  return {
    rows,
    verdict,
    evidence,
    points: verdict + evidence,
    correct: evidence / 20,
    error: valid ? '' : '格式错误，请提交一个 JSON 对象。',
  }
}
