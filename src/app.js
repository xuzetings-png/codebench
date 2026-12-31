import { score } from './score.js'
import { compileCpp, judgeCpp } from './cpp-judge.js'
import {
  LayoutDashboard,
  History,
  BookOpen,
  Moon,
  Sun,
  Upload,
  Download,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  ArrowDownWideNarrow,
  Layers,
  FlaskConical,
  Trophy,
  X,
  Copy,
  Check,
  FileCode2,
  CloudUpload,
  Trash2,
  Play,
  Terminal,
  Info,
  Braces,
  CodeXml,
} from 'lucide'
import { problems as ps, promptFor, detect, extract } from './problems.js'
import { paint } from './art.js'
const icons = {
  LayoutDashboard,
  History,
  BookOpen,
  Moon,
  Sun,
  Upload,
  Download,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  ArrowDownWideNarrow,
  Layers,
  FlaskConical,
  Trophy,
  X,
  Copy,
  Check,
  FileCode2,
  CloudUpload,
  Trash2,
  Play,
  Terminal,
  Info,
  Braces,
  CodeXml,
}
const icon = (n, size = 17) =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  icons[n][2]
    .map(
      ([t, a]) =>
        '<' +
        t +
        ' ' +
        Object.entries(a)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ') +
        '/>',
    )
    .join('') +
  '</svg>'
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)]
const esc = (v) =>
  String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const dlg = $('dialog'),
  main = $('main'),
  root = document.documentElement
const logo =
  '<svg width="36" height="32" viewBox="0 0 36 30" aria-hidden="true"><path fill="currentColor" d="M6 0h3v3H6zm21 0h3v3h-3zM9 3h3v3H9zm15 0h3v3h-3zM6 9h3V6h18v3h3v3h3v3h3v9h-3v-6h-3v6H6v-6H3v6H0v-9h3v-3h3zm3 15h6v3H9zm12 0h6v3h-6zM6 27h6v3H6zm18 0h6v3h-6z"/><path fill="white" d="M9 12h5v6H9zm13 0h5v6h-5z"/></svg>'
const btn = (act, label, ic = '', cls = '') =>
  `<button type="button" data-act="${act}" class="btn ${cls}">${ic ? icon(ic) : ''}${label}</button>`
const tool = (act, ic, label) =>
  `<button type="button" data-act="${act}" class="tool" title="${label}" aria-label="${label}">${icon(ic, 18)}</button>`
const select = (id, options, value) =>
  `<select id="${id}">${options.map((o, i) => `<option value="${i}" ${i === value ? 'selected' : ''}>${o}</option>`).join('')}</select>`
const uploadBtn = () => btn('upload', '上传答案', 'Upload', 'primary')
const fmt = (n) => Number(n.toFixed(1)) || 0
const ms = (n) => (n == null ? '—' : n < 0.05 ? '<0.1 ms' : fmt(n) + ' ms')
const duration = (n) => (n < 1 ? n.toFixed(3) + ' ms' : n.toFixed(2) + ' ms')
const speedText = (t) => {
  if (t.passed !== 24) return '未全通过，不计速度分'
  if (t.ratio == null) return '计时精度不足，按同速计分'
  const stress = t.rows.filter((r) => r.group === 2)
  const measured = (k) => duration(stress.reduce((total, r) => total + r[k], 0))
  return (
    '压力用例合计 ' +
    measured('ms') +
    ' · 参考解 ' +
    measured('baseline') +
    ' · 耗时比 ' +
    Number((t.ratio * 100).toPrecision(4)) +
    '%'
  )
}
const bonusBadge = (n) =>
  n > 0 ? '<span class="bonus" title="已计入总分的速度、内存和简洁度奖励">+' + n + '</span>' : ''
const mib = (bytes) => (bytes == null ? '—' : (bytes / 1048576).toFixed(2) + ' MiB')
const plus = (x) => (x > 0 ? '+' + fmt(x) : '0')
const dimensions = ['speed', 'memory', 'concise']
function rewardBreakdown(t) {
  const code = t.codeStats,
    actual = code?.measured,
    ref = code?.reference
  const cards = [
    [
      '速度',
      t.rewards.speed,
      t.ratio == null ? '—' : Number((100 * t.ratio).toPrecision(4)) + '%',
      '参考耗时 100%',
    ],
    ['内存', t.rewards.memory, mib(t.peakBytes), '参考 ' + mib(t.referenceBytes)],
    ['简洁度', t.rewards.concise, actual?.units ?? '—', '参考 ' + (ref?.units ?? '—') + ' 单位'],
  ]
  const hint = !code
    ? '旧记录未采集内存和代码量，重新提交可评估这两项。'
    : !actual
      ? esc(code.reason || '无法可靠识别函数体，本次不计简洁度奖励。')
      : '代码量 ' + actual.tokens + ' 个有效词元 + ' + actual.nesting + ' 个嵌套单位。'
  return `<div class="metrics">${cards.map(([name, award, value, base]) => `<div><div>${name} <b>${plus(award)}</b></div><strong>${value}</strong><small>${base}</small></div>`).join('')}</div>
  <p class="muted">${t.passed === 24 ? '' : '未全通过，不计速度分与额外奖励。'}${hint}</p>`
}
const date = (t) => new Date(t).toLocaleString('zh-CN', { hour12: false })
let language = 'cpp'
const langLabel = () => (language === 'cpp' ? 'C++17' : 'JavaScript')
const key = () => (language === 'cpp' ? 'codebench-cpp-v1-runs' : 'codebench-v1-runs')
function languages() {
  return `<label class="languages">${icon('Braces', 16)}${langLabel()}${icon('ChevronDown', 14)}<select aria-label="评测语言" id="language"><option value="cpp">C++17</option><option value="js" ${language === 'js' ? 'selected' : ''}>JavaScript</option></select></label>`
}
let savedRuns = null
function loadRuns() {
  runs = []
  try {
    savedRuns = localStorage.getItem(key())
    runs = JSON.parse(savedRuns || '[]')
    // Old submissions keep their original timings. Display them under the current scoring rule.
    for (const run of runs) {
      for (const p of ps) {
        const t = run.items[p.id]
        if (t?.rows?.length === 24) Object.assign(t, score(p, t.rows, t.codeStats))
      }
    }
  } catch {}
  demo = !runs.length && savedRuns === null
}
const chosen = new Set()
const selected = () => ps.filter((p) => chosen.has(p.id))
function updateChoice() {
  const list = selected()
  const button = $('[data-act="export"]')
  if (button)
    button.innerHTML = icon('Download') + (list.length ? '导出所选（' + list.length + '）' : '导出全部试题')
  const reset = $('[data-act="clear"]')
  if (reset) reset.hidden = !list.length
}
document.addEventListener('change', (e) => {
  if (e.target.id === 'language') {
    language = e.target.value
    loadRuns()
    sort = 0
    render()
  } else if (e.target.matches('.pick input')) {
    const id = e.target.value
    if (e.target.checked) chosen.add(id)
    else chosen.delete(id)
    updateChoice()
  }
})

let runs = [],
  page = 0,
  sort = 0,
  demo = true,
  busy = false,
  toastTimer
try {
  loadRuns()
  root.dataset.theme = localStorage.getItem('codebench-theme') || 'light'
} catch {}
function toast(text) {
  const host = dlg.open ? dlg : document.body
  host.append($('#toast'))
  $('#toast').textContent = text
  $('#toast').classList.add('on')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 2900)
}
function save() {
  try {
    const data = JSON.stringify(runs)
    localStorage.setItem(key(), data)
    savedRuns = data
  } catch {
    toast('本地存储不足，本次变更仅在当前页面有效，请导出结果。')
  }
}
function brand(name) {
  const type = [
    [/claude|anthropic/i, 'claude'],
    [/gpt|openai|^o[134]/i, 'openai'],
    [/gemini|google/i, 'gemini'],
    [/deepseek/i, 'deepseek'],
    [/qwen|通义/i, 'qwen'],
    [/grok/i, 'grok'],
  ].find(([re]) => re.test(name))
  return '<span class="brand">' + (type ? BRANDS[type[1]] : icon('CodeXml', 20)) + '</span>' + esc(name)
}
function download(filename, content, type = 'text/plain') {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' }))
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
function exportExam(i) {
  const list = i === undefined ? (chosen.size ? selected() : ps) : [ps[i]]
  const suffix =
    list.length === ps.length
      ? '原创编程试卷'
      : list.map((p) => p.id).join('-') + (list.length === 1 ? '-' + list[0].title : '')
  download('CodeBench-' + langLabel() + '-' + suffix + '.md', promptFor(list, language), 'text/markdown')
  toast('已导出 ' + list.length + ' 道题和作答要求，可直接交给模型')
}
async function copyExam(i) {
  const text = promptFor(i === undefined ? ps : [ps[i]], language)
  try {
    await navigator.clipboard.writeText(text)
    toast('已复制题目和作答要求')
  } catch {
    const tmp = document.createElement('textarea')
    tmp.value = text
    dlg.append(tmp)
    tmp.select()
    const ok = document.execCommand('copy')
    tmp.remove()
    toast(ok ? '已复制' : '请使用导出试题')
  }
}
function header() {
  $('header').innerHTML =
    `<div class="wrap top"><button class="logo" data-act="page:0">${logo}CodeBench</button><nav>${['评测台', '评测记录', '评分规则'].map((s, i) => `<button data-act="page:${i}" class="${i === page ? 'active' : ''}">${icon(['LayoutDashboard', 'History', 'BookOpen'][i])}${s}</button>`).join('')}</nav><div class="right"><span class="online" title="评测在当前浏览器内完成"><i></i>本地运行</span>${tool('theme', root.dataset.theme === 'dark' ? 'Sun' : 'Moon', '切换明暗主题')}</div></div>`
}
function card(p, i) {
  return `<article class="card" data-num="${i}"><button class="open" data-act="problem:${i}" aria-label="查看${p.title}题目"></button><label class="pick" title="选择导出 ${p.title}"><input type="checkbox" aria-label="选择导出${p.title}" value="${p.id}" ${chosen.has(p.id) ? 'checked' : ''}><span>${icon('Check', 16)}</span></label><div class="scene"><canvas aria-hidden="true"></canvas><code>${p.id}</code></div>
    <div class="cardbody"><div class="line"><h2>${p.title}</h2><span class="tag">${p.level}</span><strong>${p.points}<small>分</small></strong></div>
    <div class="subline">${icon('FlaskConical', 15)}24 个用例<span>查看题目 ${icon('ArrowRight', 15)}</span></div></div></article>`
}
const marked = new Set()
function render() {
  marked.clear()
  header()
  if (page === 0) {
    main.innerHTML = `<div class="hero"><div><h1>编程评测台</h1><div class="intro"><span>${icon('Layers', 16)}3 道原创试题</span><b></b><span>${icon('Trophy', 16)}基准 3000 分</span><b></b>${languages()}</div></div>
      <div class="actions"><button class="clear" data-act="clear" hidden>清空选择</button>${btn('export', '导出全部试题', 'Download')}${uploadBtn()}</div></div>
      <div class="cards">${ps.map(card).join('')}</div><section id="board" class="panel"></section>`
    all('canvas').forEach(paint)
    board()
  } else if (page === 1) historyPage()
  else rules()
  updateChoice()
}
function summarize({ name, items, time }) {
  const values = Object.values(items)
  const sum = (k) => values.reduce((a, b) => a + b[k], 0)
  const rewards = Object.fromEntries(
    dimensions.map((k) => [k, values.reduce((n, t) => n + (t.rewards?.[k] || 0), 0)]),
  )
  return {
    name,
    items,
    time,
    points: sum('points'),
    rewards,
    peak: values.every((t) => t.peakBytes) ? Math.max(...values.map((t) => t.peakBytes)) : null,
    units: values.every((t) => t.codeStats?.measured)
      ? values.reduce((n, t) => n + t.codeStats.measured.units, 0)
      : null,
    bonus: values.reduce((sum, t) => sum + (t.bonus || 0), 0),
    ms: sum('ms'),
    passed: sum('passed'),
    n: 24 * values.length,
  }
}
const examples = [
  ['示例模型 A', [550, 1100, 1650], [24, 24, 24], [18, 339, 96]],
  ['示例模型 B', [500, 955, 1181], [24, 24, 21], [24, 382, 132]],
  ['示例模型 C', [493, 904, 1088], [24, 24, 19], [17, 386, 104]],
  ['示例模型 D', [500, 838, 956], [24, 22, 18], [25, 438, 158]],
  ['示例模型 E', [476, 756, 816], [24, 20, 15], [30, 523, 126]],
  ['示例模型 F', [468, 725, 722], [24, 19, 13], [39, 536, 155]],
].map(([name, scores, pass, times]) =>
  summarize({
    name,
    items: Object.fromEntries(
      ps.map((p, i) => [
        p.id,
        {
          id: p.id,
          points: scores[i],
          bonus: Math.max(0, scores[i] - p.points),
          rewards: {
            speed: Math.max(0, scores[i] - p.points) * 0.7,
            memory: Math.max(0, scores[i] - p.points) * 0.2,
            concise: Math.max(0, scores[i] - p.points) * 0.1,
          },
          passed: pass[i],
          ms: times[i],
        },
      ]),
    ),
  }),
)
function leaderboard() {
  const map = new Map()
  for (const { name, items, time } of runs) {
    if (!map.has(name)) map.set(name, { name, items: {}, time })
    const latest = map.get(name)
    for (const [id, item] of Object.entries(items)) latest.items[id] ??= item
  }
  return (demo ? [...examples] : [...map.values()].map(summarize)).sort(
    (a, b) =>
      [
        b.points - a.points,
        b.passed / b.n - a.passed / a.n,
        a.ms - b.ms,
        ...dimensions.map((k) => b.rewards[k] - a.rewards[k]),
      ][sort] ||
      b.points - a.points ||
      b.passed - a.passed ||
      a.ms - b.ms,
  )
}
const rate = (r) => ((r.passed * 100) / r.n).toFixed(1) + '%'
function medal(i) {
  if (i >= 3) return '<span class="rank">' + (i + 1) + '</span>'
  const [a, b, c] = [
    ['#ffc244', '#ed9420', '#9c5808'],
    ['#cbd5e1', '#9baabd', '#506381'],
    ['#f5b187', '#d88854', '#873c14'],
  ][i]
  return `<svg width="26" height="30" viewBox="0 0 26 30" aria-label="第 ${i + 1} 名"><path fill="${b}" d="M6 15h14v14l-7-4-7 4z"/><circle cx="13" cy="12" r="11" fill="${a}" stroke="${b}"/><circle cx="13" cy="12" r="8.5" stroke="white" stroke-opacity=".65" fill="none"/><text x="13" y="16.5" text-anchor="middle" fill="${c}" font-weight="800" font-size="13">${i + 1}</text></svg>`
}
let rewardView = false
const sortOptions = ['按总分排序', '按通过率排序', '按耗时排序', '按速度奖励', '按内存奖励', '按简洁度奖励']
function removeScores(names, clearAll = false) {
  if (demo || !names.size) return
  const remaining = runs.filter((run) => !names.has(run.name))
  const count = runs.length - remaining.length
  if (!count) return
  const label = clearAll ? '清空全部成绩' : '删除成绩'
  modal(
    label,
    `<p>将删除 ${langLabel()} 榜中 ${names.size} 个模型的全部 ${count} 条评测记录。</p>
     <div class="affected">${[...names].map(esc).join('、')}</div>
     <p>删除后无法恢复。其他语言的成绩不受影响。若只想删除某次提交，请前往「评测记录」。</p>`,
    btn('close', '取消') + btn('confirmScores', clearAll ? '确认清空' : '确认删除', 'Trash2', 'danger'),
  )
  $('[data-act="confirmScores"]').onclick = () => {
    try {
      if (localStorage.getItem(key()) !== savedRuns) {
        dlg.close()
        loadRuns()
        render()
        toast('评测记录已有更新，请重新选择。')
        return
      }
      const data = JSON.stringify(remaining)
      localStorage.setItem(key(), data)
      savedRuns = data
    } catch {
      toast('无法更新浏览器存储，成绩未删除。')
      return
    }
    runs = remaining
    marked.clear()
    dlg.close()
    board()
    toast('已删除 ' + count + ' 条评测记录')
  }
}
function bindScoreSelection(list) {
  const master = $('#selectModels')
  const boxes = all('.selectModel')
  const action = $('[data-act="removeScores"]')
  function sync() {
    master.indeterminate = marked.size > 0 && marked.size < list.length
    master.checked = marked.size === list.length
    boxes.forEach((box, i) => {
      box.checked = marked.has(list[i].name)
      box.closest('tr').classList.toggle('marked', box.checked)
    })
    action.textContent = marked.size ? '删除所选（' + marked.size + '）' : '清空全部'
  }
  master.onchange = () => {
    marked.clear()
    if (master.checked) list.forEach((r) => marked.add(r.name))
    sync()
  }
  boxes.forEach((box, i) => {
    box.onclick = (event) => event.stopPropagation()
    box.onchange = () => {
      if (box.checked) marked.add(list[i].name)
      else marked.delete(list[i].name)
      sync()
    }
  })
  sync()
}
function board() {
  const list = leaderboard()
  const editable = !demo && list.length > 0
  const scale = list.reduce((n, r) => Math.max(n, r.points), 3000)
  $('#board').innerHTML =
    `<div class="bar"><div class="line">${icon('Trophy', 21)}<h2>模型排行榜</h2><label class="dataMode ${demo ? 'demo' : ''}">${demo ? '示例数据' : '我的评测'}${icon('ChevronDown', 13)}${select('mode', ['我的评测', '示例数据'], +demo)}</label></div>
  <div class="tools">${list.length ? '<button data-act="rewardView" class="toggleBonus" aria-pressed="' + rewardView + '">' + (rewardView ? '查看成绩' : '奖励明细') + '</button>' : ''}<label class="sort">${icon('ArrowDownWideNarrow', 16)}${sortOptions[sort]}${icon('ChevronDown', 14)}${select('sort', sortOptions, sort)}</label>${list.length ? tool('csv', 'Download', '导出排行榜 CSV') : ''}${editable ? '<button class="toggleBonus erase" data-act="removeScores">清空全部</button>' : ''}</div></div>
  ${!list.length ? empty() : `<div class="scroll"><table class="ranking ${rewardView ? 'dimensionTable' : ''}"><thead><tr><th>排名</th><th><div class="modelCell">${editable ? '<input type="checkbox" id="selectModels" aria-label="全选模型">' : ''}模型名称</div></th><th>总分 <span>含奖励</span></th>${rewardView ? '<th>速度奖励</th><th>内存奖励</th><th>简洁度奖励</th><th>峰值内存</th><th>代码量</th>' : `${ps.map((p, i) => `<th><i data-num="${i}"></i>${p.id} <span>· ${p.points}</span></th>`).join('')}<th>通过率</th><th>运行耗时</th>`}<th></th></tr></thead><tbody>${list.map((r, i) => `<tr data-act="rank:${i}"><td>${medal(i)}</td><td><div class="modelCell">${editable ? `<input type="checkbox" class="selectModel" aria-label="选择 ${esc(r.name)}">` : ''}<button class="model" data-act="rank:${i}">${brand(r.name)}</button></div></td><td><div class="points">${r.points}<div><i style="width:${(100 * r.points) / scale}%"></i></div>${bonusBadge(r.bonus)}</div></td>${rewardView ? `${dimensions.map((k) => '<td>' + plus(r.rewards[k]) + '</td>').join('')}<td>${mib(r.peak)}</td><td>${r.units ?? '—'}</td>` : `${ps.map((p) => '<td>' + (r.items[p.id]?.points ?? '—') + '</td>').join('')}<td>${rate(r)}</td><td>${ms(r.ms)}</td>`}<td>${editable ? tool('erase:' + i, 'Trash2', '删除 ' + esc(r.name) + ' 的成绩') : icon('ChevronRight', 16)}</td></tr>`).join('')}</tbody></table></div><div class="foot">${icon('Info', 14)}${demo ? '示例分数为模拟数据，仅用于预览。上传答案后自动显示实测排名。' : rewardView ? '奖励已经计入总分。峰值取各题最大值，代码量按已交题目求和。缺少测量值时显示 —。' : '每个模型按单题最近一次得分汇总。未交题目计 0 分，通过率仅统计已交题目。'}</div>`}`
  if (editable) bindScoreSelection(list)
  $('#sort').onchange = (e) => {
    sort = +e.target.value
    if (sort >= 3) rewardView = true
    board()
  }
  $('#mode').onchange = (e) => {
    marked.clear()
    demo = !!+e.target.value
    board()
  }
}
function csv() {
  const quote = (v) =>
    '"' +
    String(v)
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"'
  const data = [
    [
      '语言',
      '数据类型',
      '模型',
      '总分',
      '奖励合计',
      '速度奖励',
      '内存奖励',
      '简洁度奖励',
      '峰值内存(bytes)',
      '代码量(单位)',
      ...ps.map((p) => p.id + ' ' + p.title),
      '通过率',
      '运行耗时(ms)',
      ...ps.flatMap((p) =>
        ['峰值(bytes)', '参考峰值(bytes)', '代码量', '参考代码量', '速度奖励', '内存奖励', '简洁度奖励'].map(
          (col) => p.id + ' ' + col,
        ),
      ),
    ],
    ...leaderboard().map((r) => [
      langLabel(),
      demo ? '模拟' : '实测',
      r.name,
      r.points,
      r.bonus,
      ...dimensions.map((k) => fmt(r.rewards[k])),
      r.peak ?? '',
      r.units ?? '',
      ...ps.map((p) => r.items[p.id]?.points ?? ''),
      rate(r),
      fmt(r.ms),
      ...ps.flatMap((p) => {
        const t = r.items[p.id]
        return [
          t?.peakBytes ?? '',
          t?.referenceBytes ?? '',
          t?.codeStats?.measured?.units ?? '',
          t?.codeStats?.reference?.units ?? '',
          ...dimensions.map((k) => (t ? fmt(t.rewards[k]) : '')),
        ]
      }),
    ]),
  ]
  download(
    demo ? 'CodeBench-示例.csv' : 'CodeBench-实测.csv',
    '\uFEFF' + data.map((r) => r.map(quote).join(',')).join('\r\n'),
    'text/csv',
  )
}
function empty() {
  return `<div class="empty">${icon('FileCode2', 34)}<h3>还没有评测记录</h3><p>导出试题交给模型，再上传它返回的代码。</p>${uploadBtn()}</div>`
}
function historyPage() {
  main.innerHTML = `<div class="hero"><div><h1>评测记录</h1><p>${langLabel()} · 共 ${runs.length} 次提交，记录保存在此浏览器中。</p></div>${uploadBtn()}</div><section class="panel">${
    runs.length
      ? `<div class="scroll"><table class="history"><thead><tr><th>提交时间</th><th>模型名称</th><th>提交题目</th><th>本次得分</th><th>通过用例</th><th>运行耗时</th><th></th></tr></thead><tbody>${runs
          .map(summarize)
          .map(
            (r, i) =>
              `<tr data-act="run:${i}"><td>${date(r.time)}</td><td><button class="model" data-act="run:${i}">${brand(r.name)}</button></td><td>${Object.keys(r.items).join(' · ')}</td><td>${r.points} ${bonusBadge(r.bonus)}</td><td>${r.passed} / ${r.n}</td><td>${ms(r.ms)}</td><td>${tool('delete:' + i, 'Trash2', '删除记录')}</td></tr>`,
          )
          .join('')}</tbody></table></div>`
      : empty()
  }</section>`
}
function rules() {
  main.innerHTML = `<div class="hero"><div><h1>评分规则</h1><p>CodeBench v1.3 · ${langLabel()} · 单题独立计分，三题基准 3000 分，另计速度、内存和简洁度奖励。</p></div>${btn('export', '导出全部试题', 'Download')}</div>
    <section class="panel rules"><h2>每题如何计分</h2>
    <p>先按正确性、边界表现和速度计算基础得分。单题全部通过后，速度、内存、简洁度可分别带来额外奖励。各项与同语言参考解比较，合计后四舍五入。</p>
    ${language === 'cpp' ? '<div class="tryOptimal">' + btn('optimal', '试评《沙海双印》优化解', 'Play', 'primary') + '<span>本机实测，不计入排行榜</span></div>' : ''}
    <div class="weights"><i></i><i></i><i></i></div>
    <h3>75%　用例通过率</h3><p>每题有 12 个常规、8 个边界、4 个压力用例。正确返回预期整数才算通过。通过数除以 24，乘以本项满分。</p>
    <h3>15%　边界处理</h3><p>对极值、重复、相等或恰好到期等 8 个边界用例额外加权。通过数除以 8，乘以本项满分。</p>
    <h3>运行速度　同速得 10%，更快可额外加分</h3>
    <p>一道题的 24 个用例全部通过后，才计算这道题的速度分。与参考解同速时，速度分为基准分的 10%。耗时每减半，额外获得基准分的 10%，奖励不设上限。单题按最终得分四舍五入到整数。</p>
    <div class="scaleExamples">${['5 倍', '同速', '1/2', '1/4', '1/8'].map((v, i) => '<div><small>' + v + '</small><strong>' + [90, 100, 110, 120, 130][i] + ' 分</strong></div>').join('')}</div>
    <p>上图以基准 100 分且全部通过为例，暂不计内存和简洁度奖励。令 r 为答案耗时除以参考解耗时。当 r 小于 1 时，额外奖励为基准分 × 10% × log₂(1/r)。当 r 从 1 增至 5，速度分从基准分的 10% 线性降到 0，之后保持为 0。</p>
    <h3>如何测量耗时</h3><p>每个压力用例交替测量答案和同语言参考解各 3 轮，分别取中位耗时，再把 4 个用例的耗时相加。仅比较函数运行时间，生成答案、编译与输入准备均不计分。若总耗时低于时钟可分辨的精度，按同速计分，不额外奖励。请在同一设备、同一浏览器前台比较。</p>
    <h3>内存奖励　基准分 × 10% × 峰值节省比例</h3>
    <p>取 4 个压力用例各轮中，单个 WebAssembly 实例的最大线性内存容量，按 64 KiB 页计量。包含输入、运行库、预留栈与动态分配，无法区分同一页内的细小差异。浏览器、编译器与其他实例的内存不计入。比参考解省 30%，即加基准分的 3%。</p>
    <h3>简洁度奖励　基准分 × 5% × 代码量节省比例</h3>
    <p>按语法树统计题目函数体、引用的辅助函数和公共声明。有效词元包括标识符、关键字、运算符与常量，长字面量每 16 个字符计一个单位。每个循环、分支等控制结构每多嵌套一层加 2 个单位。忽略注释、排版、标识符长度和常规头文件。保留清晰的变量名和必要注释不会少拿分。</p>
    <p>两项节省比例都按（参考值 − 实测值）÷ 参考值计算，最低为 0。未通过全部用例、测量缺失或语法无法可靠分析时，对应项不加分。简洁度只衡量代码量和嵌套，无法直接判断可读性和设计质量。</p>
    <h3>综合示例</h3><p>基准 1000 分的题全部通过，耗时减半、峰值内存节省 30%、代码量减少 20%，分别加 100、30 和 10 分，最终得到 1140 分。</p>
    <h3>部分通过示例</h3><p>基准 1000 分的题通过 20 例，其中边界通过 7 例。总得分为 750 × 20/24 + 150 × 7/8 + 0 = 756.25，四舍五入后为 756 分。</p>
    <h2>执行环境与排名</h2><p>${language === 'cpp' ? '使用 C++17（Clang 22，-O2，libc++），每例在独立的 WebAssembly 实例中运行。短于 1 ms 的压力用例会分批重复运行，按单次平均耗时计时。' : '使用 JavaScript，每例在独立的 QuickJS WebAssembly 实例中运行。'}每例限制 64 MiB 和 800 ms。单题累计执行预算 4 秒，包含加载答案与重复执行。压力用例须每轮都正确，出现错误即停止该例。耗尽预算的剩余用例计为未通过。排行榜耗时是各用例记录耗时之和，压力用例取中位数。</p>
    <p>C++17 和 JavaScript 分榜统计，可在评测台切换语言。上传同名模型时，按每道题最新结果汇总，未交的题记 0 分。通过率仅统计已交题目。默认总分降序，同分依次比较通过用例数和耗时。示例数据与实测成绩独立存放。历史成绩按保存的用例耗时和当前规则重新计算，旧版没有采集的指标不补分，重新提交后即可获得完整评估。</p>
    <h2>本地数据</h2><p>试题、判题和历史都在当前浏览器中完成，无需模型密钥。本地记录保存模型名、时间和成绩详情，不保存完整源文件。编译错误信息可能包含报错位置附近的代码。清除网站数据会清空记录，请及时导出排行榜。此版本用于个人自测，试题包不含隐藏用例，浏览器内的判题逻辑可被查看。</p></section>`
}
function modal(title, body, footer = '', cls = '') {
  document.body.append($('#toast'))
  dlg.className = cls
  dlg.innerHTML = `<div class="modalHead"><h2>${title}</h2>${tool('close', 'X', '关闭')}</div><div class="body">${body}</div>${footer ? '<div class="modalFoot">' + footer + '</div>' : ''}`
  if (!dlg.open) dlg.showModal()
  $('.body').scrollTop = 0
}
function problem(i) {
  const p = ps[i]
  modal(
    p.id + '　' + p.title,
    `<div class="line" data-num="${i}"><span class="tag">${p.level}</span><b>基准 ${p.points} 分</b><span class="muted">24 个用例</span></div><p>${p.description}</p><h3>数据范围与规则</h3><p>${p.limit}</p>
    <h3>${langLabel()} 函数</h3><pre>${language === 'cpp' ? esc(p.signature) + ';' : 'function ' + p.fn + '(' + p.params + ') { … }'}</pre>${p.examples.map(([args, out, why], j) => `<h3>示例 ${j + 1}</h3><pre>${p.fn}(${args.map((a) => JSON.stringify(a)).join(', ')}) → ${out}</pre><p>${why}</p>`).join('')}
    <p class="note">复制和导出均包含题面、示例、函数签名、运行限制和作答要求。</p>`,
    btn('copy:' + i, '复制试题', 'Copy') +
      btn('export:' + i, '导出试题', 'Download') +
      btn('upload:' + i, '上传答案', 'Upload', 'primary'),
  )
}
function detail(r, isDemo = false, trial = false, aggregate = false) {
  const base = aggregate ? 3000 : ps.reduce((sum, p) => sum + (r.items[p.id] ? p.points : 0), 0)
  modal(
    esc(r.name),
    `
  ${trial ? '<div class="notice">内置答案已在本机运行。耗时受设备负载影响，本次试评不计入排行榜。</div>' : ''}
  ${isDemo ? '<div class="notice">示例数据仅展示界面，不代表模型的实际能力。</div>' : ''}
  <div class="summary"><div>得分<strong>${r.points} <small>基准 ${base}</small></strong></div><div>通过用例<strong>${r.passed} <small>/ ${r.n}</small></strong></div><div>运行耗时<strong>${ms(r.ms)}</strong></div></div>
  ${r.bonus ? '<div class="reward">已含奖励 <b>+' + r.bonus + ' 分</b></div>' : ''}
  ${ps
    .map((p) => {
      const t = r.items[p.id]
      if (!t && !aggregate) return ''
      if (!t) return '<p class="note">' + p.id + '　' + p.title + '　未提交</p>'
      return `<details class="result" ${!isDemo && Object.keys(r.items).length === 1 ? 'open' : ''}>
      <summary>${icon('ChevronRight', 16)}<b>${p.id}　${p.title}</b><span>${t.passed}/24 通过</span><strong>${t.points} 分 ${bonusBadge(t.bonus)}</strong></summary>
      <div class="breakdown">${
        isDemo
          ? '基准 ' +
            p.points +
            ' 分　·　示例耗时 ' +
            ms(t.ms) +
            '<p>速度 ' +
            plus(t.rewards.speed) +
            '　内存 ' +
            plus(t.rewards.memory) +
            '　简洁度 ' +
            plus(t.rewards.concise) +
            '</p>'
          : `
        ${t.diagnostic ? '<pre class="error">' + esc(t.diagnostic) + '</pre>' : ''}
        <p>通过率 ${fmt(t.parts[0])} 分　·　边界 ${fmt(t.parts[1])} 分　·　基础速度 ${fmt(t.parts[2] - t.rewards.speed)} 分</p>
        ${rewardBreakdown(t)}
        <p class="muted">基准 ${p.points} 分　·　边界通过 ${t.boundary}/8　·　运行耗时 ${ms(t.ms)}</p>${t.passed === 24 ? '<p class="muted">' + speedText(t) + '</p>' : ''}
        ${t.rows.map((c) => `<div class="case ${c.ok ? 'ok' : 'fail'}">${icon(c.ok ? 'Check' : 'X', 15)}${c.label}<span>${c.ok ? '通过' : esc(c.error) + (c.actual != null ? '（预期 ' + esc(c.expected) + '，返回 ' + esc(c.actual) + '）' : '')}</span><small>${c.group === 2 && c.peakBytes ? mib(c.peakBytes) + ' · ' : ''}${ms(c.ms)}</small></div>`).join('')}`
      }
      </div></details>`
    })
    .join('')}
    ${trial === 'optimal' ? '<details class="result"><summary>' + icon('ChevronRight', 16) + '查看优化解代码</summary><pre>' + esc(OPTIMIZED) + '</pre></details>' : ''}`,
    btn('close', '关闭') + uploadBtn(),
    'wide',
  )
}
let files = [],
  target = -1,
  mode = 'files',
  pasted = { name: '', text: '' },
  worker,
  abort
function upload(i = -1) {
  target = Number(i)
  files = []
  mode = 'files'
  pasted = { name: '', text: '' }
  uploadView()
}
function uploadView() {
  modal(
    '上传答案 · ' + langLabel(),
    `<div class="line between"><b>评测范围</b>${select('target', ['自动识别题目', ...ps.map((p) => p.id + '　' + p.title)], target + 1)}</div>
    <div class="tabs">${btn('files', '上传文件', 'FileCode2', mode === 'files' ? 'chosen' : '')}${btn('paste', '粘贴代码', 'Terminal', mode === 'paste' ? 'chosen' : '')}</div>
    ${
      mode === 'files'
        ? `<button id="drop" data-act="pick">${icon('CloudUpload', 30)}<b>点击选择或拖入答案文件</b><span>支持 ${language === 'cpp' ? '.cpp、.cc、.cxx' : '.js'}、.md、.txt，可多选，单文件 ≤ 256 KB</span></button>
      <input id="pick" type="file" hidden multiple accept="${language === 'cpp' ? '.cpp,.cc,.cxx' : '.js,.mjs'},.txt,.md"><div id="files"></div>
      <p class="note">每个文件对应一个模型，可含一题或多题。文件名将作为模型名，可在评测前修改。</p>`
        : `<label class="field">模型名称<input maxlength="60" id="name" placeholder="例如 Claude 3.7 Sonnet" value="${esc(pasted.name)}"></label>
      <label class="field">模型答案<textarea id="pasted" rows="9" placeholder="粘贴 ${langLabel()} 代码，或包含代码块的完整回复">${esc(pasted.text)}</textarea></label>`
    }
    <div class="note" id="funcs"></div><div class="error" role="alert"></div>`,
    btn('trial', '试评示例', '', 'trial') +
      btn('close', '取消') +
      btn('judge', '开始评测', 'Play', 'primary'),
  )
  $('#target').onchange = (e) => {
    target = +e.target.value - 1
    funcs()
  }
  if (mode === 'files') {
    $('#pick').onchange = (e) => addFiles([...e.target.files])
    const d = $('#drop')
    d.ondragover = (e) => {
      e.preventDefault()
      d.classList.add('drag')
    }
    d.ondragleave = () => d.classList.remove('drag')
    d.ondrop = (e) => {
      e.preventDefault()
      d.classList.remove('drag')
      addFiles([...e.dataTransfer.files])
    }
    fileList()
  } else {
    $('#name').oninput = (e) => (pasted.name = e.target.value)
    $('#pasted').oninput = (e) => (pasted.text = e.target.value)
  }
  funcs()
}
function funcs() {
  $('#funcs').textContent =
    (language === 'cpp' ? 'C++17 全局函数，无需 main　' : '函数名　') +
    ps
      .filter((_, i) => target === -1 || target === i)
      .map((p) => p.fn)
      .join('、')
}
async function addFiles(input) {
  const list = files
  try {
    if (list.length + input.length > 20) throw Error('每批最多 20 个文件')
    const batch = await Promise.all(
      input.map(async (f) => {
        if (
          !(language === 'cpp' ? /\.(cpp|cc|cxx|md|txt)$/i : /\.(js|mjs|md|txt)$/i).test(f.name) ||
          f.size > 262144
        )
          throw Error('请检查文件类型和大小 · ' + f.name)
        return { name: f.name.replace(/\.[^.]+$/, '').slice(0, 60), filename: f.name, text: await f.text() }
      }),
    )
    list.push(...batch)
    if (list === files && $('#files')) fileList()
  } catch (e) {
    if ($('.error')) $('.error').textContent = e.message
  }
}
function fileList() {
  $('#pick').value = ''
  $('#files').innerHTML = files
    .map(
      (f, i) =>
        `<div class="file">${icon('FileCode2')}<span>${esc(f.filename)}</span><input maxlength="60" aria-label="模型名称" value="${esc(f.name)}">${tool('remove:' + i, 'X', '移除')}</div>`,
    )
    .join('')
  all('.file input').forEach((el, i) => (el.oninput = () => (files[i].name = el.value)))
}
function testOne(job, p, index, total) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' }))
    worker = new Worker(url)
    URL.revokeObjectURL(url)
    let timer
    const end = (result, error) => {
      clearTimeout(timer)
      worker.terminate()
      worker = null
      error ? reject(Error(error)) : resolve(result)
    }
    const guard = () => {
      clearTimeout(timer)
      timer = setTimeout(() => end(null, '评测进程无响应，已中止。请检查代码后重试。'), 10000)
    }
    abort = () => end(null, '已取消评测')
    guard()
    worker.onerror = (e) => end(null, e.message || '无法启动评测环境')
    worker.onmessage = ({ data }) => {
      if (data.error || data.result) return end(data.result, data.error)
      guard()
      $('progress').value = (index + data.index / 24) / total
      $('#status').textContent =
        job.name + ' · ' + p.id + ' ' + p.title + ' · ' + data.label + '　(' + (index + 1) + '/' + total + ')'
    }
    worker.postMessage({ id: p.id, code: job.code })
  })
}
async function start(trial = false) {
  if (busy) return
  try {
    const input =
      trial === 'optimal'
        ? [{ name: '沙海双印 · 优化解', text: OPTIMIZED }]
        : trial
          ? [{ name: '示例试评', text: language === 'cpp' ? CPP_SAMPLE : SAMPLE }]
          : mode === 'files'
            ? files
            : [pasted]
    if (!input.length) throw Error('请先选择答案文件或粘贴代码')
    const seen = new Set()
    const jobs = input.map((f) => {
      const name = f.name.trim(),
        code = extract(f.text, language)
      if (!name) throw Error('请填写模型名称')
      if (!code || new Blob([code]).size > 262144)
        throw Error('请输入有效的 ' + langLabel() + ' 代码，最多 256 KB')
      const ids = detect(code, language)
      const list = trial || target < 0 ? ps.filter((p) => ids.includes(p.id)) : [ps[target]]
      if (!list.length) throw Error(name + ' 未识别到题目，请检查函数名或手动选择评测范围')
      for (const p of list) {
        const k = name + ' ' + p.id
        if (seen.has(k)) throw Error(k + ' 重复提交，请为不同版本使用不同模型名')
        seen.add(k)
      }
      return { name, code, list }
    })
    busy = true
    modal(
      '正在评测',
      '<p id="status">正在启动本地评测环境…</p><progress value="0" max="1"></progress><p class="note">请保持此页面在前台，以便准确计时。</p>',
      btn('cancel', '取消评测'),
    )
    const batch = []
    let index = 0
    for (const job of jobs) {
      const items = {}
      if (language === 'cpp') {
        const controller = new AbortController()
        abort = () => controller.abort()
        $('#status').textContent = job.name + ' · 正在编译 C++17…'
        const compiled = await compileCpp(job, controller.signal)
        for (const p of job.list) {
          items[p.id] = await judgeCpp(compiled, p, controller.signal, (label, n) => {
            $('progress').value = (index + n / 24) / seen.size
            $('#status').textContent =
              job.name +
              ' · ' +
              p.id +
              ' ' +
              p.title +
              ' · ' +
              label +
              '　(' +
              (index + 1) +
              '/' +
              seen.size +
              ')'
          })
          index++
        }
      } else for (const p of job.list) items[p.id] = await testOne(job, p, index++, seen.size)
      batch.unshift({ name: job.name, time: Date.now(), items })
    }
    if (trial) {
      busy = false
      detail(summarize(batch[0]), false, trial)
      return
    }
    runs.unshift(...batch)
    save()
    busy = false
    demo = false
    page = 0
    sort = 0
    render()
    if (batch.length === 1) detail(summarize(batch[0]))
    else {
      dlg.close()
      toast('已完成 ' + batch.length + ' 份评测')
      $('#board').scrollIntoView({ block: 'nearest' })
    }
  } catch (e) {
    if (busy) {
      busy = false
      uploadView()
    }
    $('.error').textContent = e.message
  }
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-act]')
  if (!button) return
  const [a, i] = button.dataset.act.split(':')
  if (busy) {
    if (a === 'cancel' || a === 'close') abort()
    return
  }
  const actions = {
    page: () => {
      page = +i
      render()
      window.scrollTo(0, 0)
    },
    theme: () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
      header()
      try {
        localStorage.setItem('codebench-theme', root.dataset.theme)
      } catch {}
    },
    clear: () => {
      chosen.clear()
      all('.pick input').forEach((el) => (el.checked = false))
      updateChoice()
    },
    close: () => dlg.close(),
    problem: () => problem(i),
    export: () => exportExam(i),
    copy: () => copyExam(i),
    upload: () => upload(i),
    rewardView: () => {
      rewardView = !rewardView
      board()
    },
    csv,
    erase: () => removeScores(new Set([leaderboard()[i].name])),
    removeScores: () => removeScores(marked.size ? new Set(marked) : new Set(runs.map((r) => r.name)), !marked.size),
    rank: () => detail(leaderboard()[i], demo, false, true),
    run: () => detail(summarize(runs[i])),
    delete: () =>
      modal(
        '删除记录',
        '<p>确认删除 ' + esc(runs[i].name) + ' 的这次评测吗？排行榜将重新计算。</p>',
        btn('close', '取消') + btn('confirm:' + i, '删除', 'Trash2', 'danger'),
      ),
    confirm: () => {
      runs.splice(+i, 1)
      save()
      dlg.close()
      render()
    },
    pick: () => $('#pick').click(),
    remove: () => {
      files.splice(+i, 1)
      fileList()
    },
    files: () => {
      mode = 'files'
      uploadView()
    },
    paste: () => {
      mode = 'paste'
      uploadView()
    },
    optimal: () => start('optimal'),
    trial: () => start(true),
    judge: () => start(),
  }
  actions[a]?.()
})
dlg.onclose = () => document.body.append($('#toast'))
dlg.oncancel = (e) => {
  if (busy) {
    e.preventDefault()
    abort()
  }
}
dlg.onclick = (e) => {
  if (e.target === dlg && !busy) dlg.close()
}
render()
