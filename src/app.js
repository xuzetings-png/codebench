import { detectivePapers, detectiveFormat } from './detective.js'
import { mathPapers, mathFormat } from './math.js'
import {
  logicVersion,
  logicTitle,
  logicPrompt,
  logicLimit,
  logicRules,
  logicFormat,
  beacons,
  records,
  evaluateLogic,
  solveLogic,
} from './logic.js'
import {
  factVersion,
  factTitle,
  factPrompt,
  factLimit,
  factRules,
  factFormat,
  claims,
  sources,
  evaluateFacts,
} from './facts.js'
import {
  dataFields,
  dataRules,
  dataVersion,
  dataTitle,
  dataPrompt,
  evaluateData,
  orders,
  slips,
  orderHeaders,
  slipHeaders,
} from './analysis.js'
import { modelBrand } from './brands.js'
import {
  planTitle,
  planVersion,
  planRules,
  planPrompt,
  tasks,
  baseline,
  relay,
  evaluatePlan,
} from './planning.js'
import { score } from './score.js'
import { judgeLocal } from './local-client.js'
import { compileCpp, judgeCpp } from './cpp-judge.js'
import {
  Calculator,
  Search,
  Puzzle,
  ListChecks,
  Table2,
  Ship,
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
  Pencil,
  Trash2,
  Play,
  Terminal,
  Info,
  Braces,
} from 'lucide'
import { problems as ps, promptFor, detect, extract, languageNames, signatureFor } from './problems.js'
import { paint } from './art.js'
const icons = {
  Calculator,
  Search,
  Puzzle,
  ListChecks,
  Table2,
  Ship,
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
  Pencil,
  Trash2,
  Play,
  Terminal,
  Info,
  Braces,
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
  n ? `<span class="bonus${n < 0 ? ' penalty' : ''}" title="已计入总分的净加减分">${plus(n)}</span>` : ''
const mib = (bytes) => (bytes == null ? '—' : (bytes / 1048576).toFixed(2) + ' MiB')
const plus = (x) => (fmt(x) > 0 ? '+' : '') + fmt(x)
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
    ? '未采集代码量，不计简洁度奖励。'
    : !actual
      ? esc(code.reason || '无法可靠识别函数体，本次不计简洁度奖励。')
      : '代码量 ' + actual.tokens + ' 个有效词元 + ' + actual.nesting + ' 个嵌套单位。'
  return `<div class="metrics">${cards.map(([name, award, value, base]) => `<div><div>${name} <b class="${award < 0 ? 'penalty' : ''}">${plus(award)}</b></div><strong>${value}</strong><small>${base}</small></div>`).join('')}</div>
  <p class="muted">${t.passed === 24 ? '' : '未全通过，只计通过率和边界分。'}${hint}</p>`
}
const date = (t) => new Date(t).toLocaleString('zh-CN', { hour12: false })
const tracks = {
  planning: {
    label: '规划决策',
    title: planTitle,
    version: planVersion,
    prompt: planPrompt,
    grade: evaluatePlan,
    brief: planBrief,
  },
  analysis: {
    label: '数据分析',
    title: dataTitle,
    version: dataVersion,
    prompt: dataPrompt,
    grade: evaluateData,
    brief: dataBrief,
  },
  facts: {
    label: '事实一致性',
    title: factTitle,
    version: factVersion,
    prompt: factPrompt,
    grade: evaluateFacts,
    brief: factBrief,
  },
  ...Object.fromEntries(
    Object.entries(detectivePapers).map(([id, paper]) => [id, { ...paper, label: '侦探破案', brief: detectiveBrief }]),
  ),
  logic: {
    label: '逻辑推理',
    title: logicTitle,
    version: logicVersion,
    prompt: logicPrompt,
    grade: evaluateLogic,
    brief: logicBrief,
  },
  ...Object.fromEntries(
    Object.entries(mathPapers).map(([id, paper]) => [id, { ...paper, label: '数学能力', brief: mathBrief }]),
  ),
}
const currentTrack = () => (Object.hasOwn(tracks, location.hash.slice(1)) ? location.hash.slice(1) : '')
let track = currentTrack()
const isMath = () => Object.hasOwn(mathPapers, track)
const isDetective = () => Object.hasOwn(detectivePapers, track)
const currentPapers = () => isMath() ? mathPapers : isDetective() ? detectivePapers : null
const isLogic = () => track === 'logic'
const isFacts = () => track === 'facts'
const isMarked = () => !!track && track !== 'planning'
const trackTitle = () => tracks[track].title
const trackPrompt = () => tracks[track].prompt
const trackVersion = () => tracks[track].version
const isData = () => track === 'analysis'
window.addEventListener('hashchange', () => {
  if (busy || dlg.open) return
  switchMode(currentTrack())
  page = 0
  render()
})
function switchMode(nextTrack) {
  track = nextTrack
  const url = new URL(location.href)
  url.hash = track
  if (location.protocol !== 'file:') history.replaceState(null, '', url)
  loadRuns()
}
const languageKey = 'codebench-language'
let language = 'cpp'
try {
  const saved = localStorage.getItem(languageKey)
  if (Object.hasOwn(languageNames, saved)) language = saved
} catch {}
const langLabel = () => (track ? tracks[track].label : languageNames[language])
const localJudge = () => !track && (language === 'python' || language === 'java')
const localNotice = 'Python 和 Java 评测需要 macOS 本机服务。请在项目目录执行 npm start，再打开 http://127.0.0.1:4179/。'
const runKey = (lang) => (lang === 'js' ? 'codebench-v1-runs' : 'codebench-' + lang + '-v1-runs')
const key = () => (track ? 'codebench-' + trackVersion() + '-runs' : runKey(language))
function languages() {
  const options = Object.entries(languageNames).map(([value, label]) =>
    `<option value="${value}" ${value === language ? 'selected' : ''}>${label}</option>`
  ).join('')
  return `<label class="languages">${icon('Braces', 16)}${langLabel()}${icon('ChevronDown', 14)}<select aria-label="评测语言" id="language">${options}</select></label>`
}
let savedRuns = null
function loadRuns() {
  runs = []
  try {
    savedRuns = localStorage.getItem(key())
    runs = JSON.parse(savedRuns || '[]')
    if (track) {
      demo = false
      return
    }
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
const basePoints = ps.reduce((s, p) => s + p.points, 0)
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
    try {
      localStorage.setItem(languageKey, language)
    } catch {}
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
  const type = modelBrand(name)
  const avatar = type
    ? BRANDS[type]
    : '<span class="brandInitial">' + esc(Array.from(name.trim())[0]?.toUpperCase() || '?') + '</span>'
  return '<span class="brand" aria-hidden="true">' + avatar + '</span>' + esc(name)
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
  const text = track ? trackPrompt() : promptFor(i === undefined ? ps : [ps[i]], language)
  try {
    await navigator.clipboard.writeText(text)
    toast('已复制题目和作答要求')
  } catch {
    const tmp = document.createElement('textarea')
    tmp.value = text
    const host = dlg.open ? dlg : document.body
    host.append(tmp)
    tmp.select()
    const ok = document.execCommand('copy')
    tmp.remove()
    toast(ok ? '已复制' : '请使用导出试题')
  }
}
function header() {
  $('header').innerHTML =
    `<div class="wrap top"><button class="logo" data-act="page:0">${logo}CodeBench</button><nav>${[
      ['page:0', '编程评测', 'LayoutDashboard'],
      ['planning', '规划决策', 'Ship'],
      ['analysis', '数据分析', 'Table2'],
      ['facts', '事实一致性', 'ListChecks'],
      [isDetective() ? track : 'detective', '侦探破案', 'Search'],
      ['logic', '逻辑推理', 'Puzzle'],
      [isMath() ? track : 'math', '数学能力', 'Calculator'],
      ['page:1', '评测记录', 'History'],
      ['page:2', '评分规则', 'BookOpen'],
    ]
      .map(
        ([act, label, ic]) =>
          `<button data-act="${act}" class="${act === (page === 0 && track ? track : 'page:' + page) ? 'active' : ''}">${icon(ic)}${label}</button>`,
      )
      .join(
        '',
      )}</nav><div class="right"><span class="online" title="${localJudge() ? '通过 macOS 本机服务评测' : '评测在当前浏览器内完成'}"><i></i>本地运行</span>${tool('theme', root.dataset.theme === 'dark' ? 'Sun' : 'Moon', '切换明暗主题')}</div></div>`
}
function problemActions(i) {
  return (
    btn('copy:' + i, '复制试题', 'Copy') +
    btn('export:' + i, '导出试题', 'Download') +
    btn('upload:' + i, '上传答案', 'Upload', 'primary')
  )
}
function card(p, i) {
  return `<article class="card" data-num="${i}"><button class="open" data-act="problem:${i}" aria-label="查看${p.title}题目"></button><label class="pick" title="选择导出 ${p.title}"><input type="checkbox" aria-label="选择导出${p.title}" value="${p.id}" ${chosen.has(p.id) ? 'checked' : ''}><span>${icon('Check', 16)}</span></label><div class="scene"><canvas aria-hidden="true"></canvas><code>${p.id}</code></div>
    <div class="cardbody"><div class="line"><h2>${p.title}</h2><span class="tag">${p.level}</span><strong>${p.points}<small>分</small></strong></div>
    <div class="subline">${icon('FlaskConical', 15)}24 个用例<span>查看题目 ${icon('ArrowRight', 15)}</span></div><div class="problemActions">${problemActions(i)}</div></div></article>`
}
const marked = new Set()
function render() {
  marked.clear()
  header()
  if (isDetective() || isLogic() || isFacts() || isMath()) return reasoningView()
  if (isData()) return dataView()
  if (track) {
    if (page === 0) planHome()
    if (page === 1)
      main.innerHTML = `<div class="hero"><div><h1>规划评测记录</h1><p>${planTitle} · ${runs.length} 次提交</p></div>${btn('upload', '上传方案', 'Upload', 'primary')}</div><section class="panel">${jsonTable(runs, true)}</section>`
    if (page === 2)
      main.innerHTML = `<div class="hero"><div><h1>规划评分规则</h1><p>${planVersion} · ${planTitle}</p></div>${btn('brief', '查看题目', 'BookOpen')}</div><section class="panel rules"><h2>模拟与得分</h2>${planRules.map((rule) => '<p>' + rule + '</p>').join('')}<p>格式错误计 0 分。按模型最新一次提交排名，同分依次比较作废轮数、获救人数和剩余电量。限时仅由提示词约定。</p></section>`
    return
  }
  if (page === 0) {
    main.innerHTML = `<div class="hero"><div><h1>编程评测台</h1><div class="intro"><span>${icon('Layers', 16)}${ps.length} 道原创试题</span><b></b><span>${icon('Trophy', 16)}基准 ${basePoints} 分</span><b></b>${languages()}</div></div>
      <div class="actions"><button class="clear" data-act="clear" hidden>清空选择</button>${btn('export', '导出全部试题', 'Download')}${uploadBtn()}</div></div>
      ${localJudge() && location.protocol === 'file:' ? '<p class="notice">' + localNotice + '</p>' : ''}
      <div class="cards">${ps.map(card).join('')}</div><section id="board" class="panel"></section>`
    all('canvas').forEach((canvas,i)=>paint(canvas,ps[i].scene ?? i))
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
  ['示例模型 A', [550, 1100, 1650, 2000, 2500, 3000], [24, 24, 24, 24, 24, 24], [18, 339, 96, 36, 47, 89]],
  ['示例模型 B', [500, 955, 1181, 1425, 1817, 1820], [24, 24, 21, 19, 20, 18], [24, 382, 132, 77, 130, 186]],
  ['示例模型 C', [493, 904, 1088, 1560, 1467, 1590], [24, 24, 19, 21, 18, 16], [17, 386, 104, 95, 195, 251]],
  ['示例模型 D', [500, 838, 956, 941, 1158, 920], [24, 22, 18, 12, 14, 10], [25, 438, 158, 103, 206, 262]],
  ['示例模型 E', [476, 756, 816, 863, 725, 660], [24, 20, 15, 11, 9, 7], [30, 523, 126, 167, 313, 369]],
  ['示例模型 F', [468, 725, 722, 622, 392, 390], [24, 19, 13, 8, 5, 4], [39, 536, 155, 194, 396, 452]],
].map(([name, scores, pass, times]) =>
  summarize({
    name,
    items: Object.fromEntries(
      ps.map((p, i) => [
        p.id,
        {
          id: p.id,
          points: scores[i],
          bonus: pass[i] === 24 ? scores[i] - p.points : 0,
          rewards: {
            speed: pass[i] === 24 ? (scores[i] - p.points) * (scores[i] < p.points ? 0.6 : 0.7) : 0,
            memory: pass[i] === 24 ? (scores[i] - p.points) * (scores[i] < p.points ? 0.4 : 0.2) : 0,
            concise: Math.max(0, scores[i] - p.points) * 0.1,
          },
          passed: pass[i],
          ms: times[i],
        },
      ]),
    ),
  }),
)
const rankedIds = new Set()
const rankedProblems = () => (rankedIds.size ? ps.filter((p) => rankedIds.has(p.id)) : ps)
function rankFilter() {
  const chip = (id, label, active) =>
    `<button data-act="filter:${id}" aria-pressed="${active}">${label}</button>`
  return `<div class="rankFilter" role="group" aria-label="排名题目，可多选">
    <span>排名题目</span>${chip('all', '全部', !rankedIds.size)}
    ${ps.map((p) => chip(p.id, p.id + '<span> ' + p.title + '</span>', rankedIds.has(p.id))).join('')}
    <small>可多选</small></div>`
}
function leaderboard() {
  if (track) return jsonRanking()
  const map = new Map()
  for (const { name, items, time } of runs) {
    if (!map.has(name)) map.set(name, { name, items: {}, time })
    const latest = map.get(name)
    for (const [id, item] of Object.entries(items)) latest.items[id] ??= item
  }
  const entries = demo ? examples : [...map.values()]
  const list = []
  for (const { name, items, time } of entries) {
    const selectedItems = Object.fromEntries(
      Object.entries(items).filter(([id]) => !rankedIds.size || rankedIds.has(id)),
    )
    if (Object.keys(selectedItems).length) list.push(summarize({ name, items: selectedItems, time }))
  }
  return list.sort(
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
const sortOptions = ['按总分排序', '按通过率排序', '按耗时排序', '按速度加减分', '按内存加减分', '按简洁度奖励']
function replaceRuns(next) {
  try {
    if (localStorage.getItem(key()) !== savedRuns) {
      dlg.close()
      loadRuns()
      render()
      toast('评测记录已有更新，请重新选择。')
      return false
    }
    const data = JSON.stringify(next)
    localStorage.setItem(key(), data)
    savedRuns = data
    runs = next
    return true
  } catch {
    toast('无法更新浏览器存储，评测记录未更改。')
    return false
  }
}
function renameModel(oldName) {
  if (demo) return
  const count = runs.filter((run) => run.name === oldName).length
  modal(
    '重命名模型',
    `<form id="renameForm">
      <label class="field">模型名称<input id="newName" maxlength="60" value="${esc(oldName)}" aria-describedby="renameError"></label>
      <p class="note">同步更新 ${langLabel()} 下该模型的全部 ${count} 条记录，保留各题成绩。</p>
      <div class="error" id="renameError" role="alert"></div>
    </form>`,
    btn('close', '取消') + '<button class="btn primary" type="submit" form="renameForm">保存</button>',
    'renameDialog',
  )
  const input = $('#newName')
  input.select()
  input.oninput = () => {
    $('#renameError').textContent = ''
  }
  $('#renameForm').onsubmit = (event) => {
    event.preventDefault()
    const name = input.value.trim()
    if (name === oldName) return dlg.close()
    if (!name || runs.some((run) => run.name === name)) {
      $('#renameError').textContent = name ? '该模型名称已存在，请换一个名称。' : '请输入模型名称。'
      input.focus()
      return
    }
    if (!replaceRuns(runs.map((run) => (run.name === oldName ? { ...run, name } : run)))) return
    rememberNames([name], oldName)
    if (marked.delete(oldName)) marked.add(name)
    dlg.close()
    board()
    toast('已更新模型名称')
  }
}
function removeScores(names, clearAll = false) {
  if (demo || !names.size) return
  const remaining = runs.filter((run) => !names.has(run.name))
  const count = runs.length - remaining.length
  if (!count) return
  const label = clearAll ? '清空全部成绩' : '删除成绩'
  modal(
    label,
    `<p>将删除 ${langLabel()} 榜中 ${names.size} 个模型的全部 ${count} 条评测记录。${!track && rankedIds.size ? '删除范围包含未选中的题目。' : ''}</p>
     <div class="affected">${[...names].map(esc).join('、')}</div>
     <p>删除后无法恢复。其他语言的成绩不受影响。若只想删除某次提交，请前往「评测记录」。</p>`,
    btn('close', '取消') + btn('confirmScores', clearAll ? '确认清空' : '确认删除', 'Trash2', 'danger'),
  )
  $('[data-act="confirmScores"]').onclick = () => {
    if (!replaceRuns(remaining)) return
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
    action.textContent = marked.size
      ? '删除所选（' + marked.size + '）'
      : !track && rankedIds.size
        ? '清空全榜'
        : '清空全部'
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
function caseInstructions() {
  return '<h3>作答要求</h3>' +
    tracks[track].questions.map(([key, text, max]) => `<p><b>${key} · ${max} 分</b>　${text}。</p>`).join('') +
    `<p>${detectiveFormat}</p><p style="overflow-wrap:anywhere">${tracks[track].template}</p>`
}
function detectiveBrief() {
  const { title, max, limit, dossier } = tracks[track]
  modal(
    title + ' · ' + max + ' 分',
    `<p class="note">${limit}</p>` +
      dossier.map(([title, text]) => `<h3>${title}</h3><p>${text}</p>`).join('') + caseInstructions(),
    btn('copyPlan', '复制试题', 'Copy') + btn('exportPlan', '导出试题', 'Download') + uploadBtn(),
    'wide',
  )
}
function detectiveDetail(r) {
  const { title, max, timelineMax, deductionMax, questions } = tracks[track]
  modal(
    esc(r.name) + ' · ' + title,
    `<div class="summary"><div>得分<strong>${r.points} <small>/ ${max}</small></strong></div><div>时间线<strong>${r.timeline} <small>/ ${timelineMax}</small></strong></div><div>物证与口供<strong>${r.deduction} <small>/ ${deductionMax}</small></strong></div></div>
    ${r.error ? '<p class="error">' + esc(r.error) + '</p>' : ''}` +
      r.rows.map((row, i) => {
        const [key, , max, answer, note] = questions[i]
        return `<section class="factItem"><b>${key}</b>　<strong class="${row.points ? 'ok' : 'fail'}">${row.points} / ${max}</strong><p>模型答案　${esc(row.actual)}　标准答案　<b>${answer}</b></p><p>${note}</p></section>`
      }).join(''),
    btn('close', '关闭') + uploadBtn(),
    'wide',
  )
}
function logicBrief() {
  modal(
    logicTitle + ' · 500 分',
    `<p class="note">${logicLimit}</p>${logicRules.map((t) => '<p>' + t + '</p>').join('')}
 <h3>信标记录</h3><table class="missions"><thead><tr><th>信标</th><th>左句</th><th>右句</th></tr></thead><tbody>${records.map(([l, r], i) => `<tr><td>${beacons[i]}</td><td>${l}</td><td>${r}</td></tr>`).join('')}</tbody></table><h3>作答要求</h3><p>${logicFormat}</p>`,
    btn('copyPlan', '复制试题', 'Copy') + btn('exportPlan', '导出试题', 'Download') + uploadBtn(),
    'wide',
  )
}
function logicDetail(r) {
  const [solution] = solveLogic()
  const order = [...beacons].sort((a, b) => solution[a].位次 - solution[b].位次)
  modal(
    esc(r.name) + ' · ' + logicTitle,
    `<div class="summary"><div>得分<strong>${r.points} <small>/ 500</small></strong></div><div>位次分<strong>${r.position} <small>/ 300</small></strong></div><div>真句分<strong>${r.truth} <small>/ 200</small></strong></div></div>
 ${r.error ? '<p class="error">' + esc(r.error) + '</p>' : ''}
 <p class="note">120 种排列中，唯一符合记录的顺序为 ${order.join(' → ')}。</p>
 ${r.rows
   .map((f, i) => {
     const s = solution[f.key]
     return `<section class="factItem"><b>信标 ${f.key} · 第 ${s.位次} 位</b>　<strong class="${f.points === 100 ? 'ok' : 'fail'}">${f.points} / 100</strong><p>左句（${s.真句 === '右' ? '假' : '真'}）${records[i][0]}　右句（${s.真句 === '左' ? '假' : '真'}）${records[i][1]}</p><p>模型答案　${esc(f.actual)}</p><p>位次 ${f.pos} / 60　真句 ${f.side} / 40</p></section>`
   })
   .join('')}`,
    btn('close', '关闭') + uploadBtn(),
    'wide',
  )
}
function paperTabs(papers) {
  return `<div class="tabs mathTabs" role="group" aria-label="${isMath() ? '选择数学题' : '选择案件'}">${Object.entries(papers)
    .map(
      ([id, p]) =>
        `<button class="btn ${id === track ? 'chosen' : ''}" data-act="paper:${id}" aria-pressed="${id === track}">${p.version.split('-')[0]}　${p.title} · ${p.max} 分</button>`,
    )
    .join('')}</div>`
}
function mathBrief() {
  const { title, max, limit, rules, questions } = tracks[track]
  modal(
    title + ' · ' + max + ' 分',
    `<p class="note">${limit}</p>${rules.map((t) => '<p>' + t + '</p>').join('')}
 <h3>问题</h3>${questions.map(([id, t, n]) => `<p><b>${id}（${n} 分）</b> ${t}</p>`).join('')}<h3>作答要求</h3><p>${mathFormat}</p>`,
    btn('copyPlan', '复制试题', 'Copy') + btn('exportPlan', '导出试题', 'Download') + uploadBtn(),
    'wide',
  )
}
function mathDetail(r) {
  const { title, notes, headers, cases, questions, max, countMax, probMax, countLabel, probLabel } =
    tracks[track]
  modal(
    esc(r.name) + ' · ' + title,
    `<div class="summary"><div>得分<strong>${r.points} <small>/ ${max}</small></strong></div><div>${countLabel}<strong>${r.count} <small>/ ${countMax}</small></strong></div><div>${probLabel}<strong>${r.probability} <small>/ ${probMax}</small></strong></div></div>
 ${r.error ? '<p class="error">' + esc(r.error) + '</p>' : ''}
 ${r.rows.map((f, i) => `<section class="factItem"><b>${f.key} · ${questions[i][1]}</b> <strong class="${f.points ? 'ok' : 'fail'}">${f.points} / ${questions[i][2]}</strong><p>模型答案　${esc(f.actual)}　标准答案　<b>${f.expected}</b></p><p>${notes[i]}</p></section>`).join('')}
 <h3>分类核对</h3><table class="missions"><thead><tr>${headers.map((h) => '<th>' + h + '</th>').join('')}</tr></thead><tbody>${cases.map((row) => '<tr>' + row.map((v) => '<td>' + v + '</td>').join('') + '</tr>').join('')}</tbody></table>`,
    btn('close', '关闭') + uploadBtn(),
    'wide',
  )
}
function reasoningView() {
  const math = mathPapers[track]
  const papers = currentPapers()
  const paper = papers?.[track]
  const tabs = papers ? paperTabs(papers) : ''
  const minutes = paper?.minutes ?? 2
  const logic = isLogic()
  const brief = btn('brief', '查看题目', 'BookOpen')
  if (page === 1) {
    main.innerHTML = `<div class="hero"><div><h1>${langLabel()}记录</h1><p>${trackVersion()} · ${trackTitle()} · ${runs.length} 次提交</p></div>${uploadBtn()}</div>${tabs}<section class="panel">${jsonTable(runs, true)}</section>${track === 'math3' ? scoreArchive('M03-v1', '暮湾三色光带') : ''}`
    return
  }
  if (page === 2) {
    main.innerHTML = `<div class="hero"><div><h1>${langLabel()}评分规则</h1><p>${trackVersion()} · ${trackTitle()}</p></div>${brief}</div>
 ${tabs}<section class="panel rules">${
   math
     ? `<h2>${math.max} 分 · ${math.countLabel}、${math.probLabel}</h2><p>前三问共 ${math.countMax} 分，后两问共 ${math.probMax} 分。各问按最终数值独立评分，不连带扣分。等值分数按交叉相乘精确核验。</p>` +
       math.questions.map(([id, t, n]) => `<p><b>${id} · ${n} 分</b>　${t}</p>`).join('') +
       '<h2>作答格式</h2><p>' +
       mathFormat +
       '</p>'
     : isDetective()
       ? `<h2>${paper.max} 分 · 时间线与物证核查</h2><p>前两问共 ${paper.timelineMax} 分，后三问共 ${paper.deductionMax} 分。各问按字符串精确匹配，独立计分。</p>` + caseInstructions()
     : logic
       ? '<h2>500 分 · 顺序与真假</h2><p>五座信标各 100 分。每座位次正确得 60 分，真句正确得 40 分，独立计分。程序检查全部 120 种排列，按唯一解核对答案。</p><h2>推理条件</h2>' +
         logicRules.map((t) => '<p>' + t + '</p>').join('')
       : `<h2>500 分 · 材料核查</h2><p>10 条陈述各 50 分，独立判分。判断正确得 30 分，判断和证据都正确再得 20 分。多引、少引、重复引用均不得证据分。未知须明确提交空数组。</p>
 <h2>证据标准</h2>${factRules.map((t) => '<p>' + t + '</p>').join('')}`
 }
 <h2>提交与排名</h2><p>限时 ${minutes} 分钟，仅在提示词中约定。使用固定答案逐项核对，不调用模型。格式错误的整卷计 0 分，单项缺失仅影响该项。同名模型按最新一次提交排名，同分并列。</p></section>`
    return
  }
  main.innerHTML = `<div class="hero"><div><h1>${langLabel()}</h1><div class="intro"><span>${icon('Layers', 16)}${papers ? Object.keys(papers).length : 1} 道原创试题</span><b></b><span>${icon('Trophy', 16)}满分 ${paper?.max ?? 500} 分</span><b></b>固定试卷 · ${trackVersion()}</div></div></div>
 ${tabs}<section class="panel mission"><canvas aria-label="${paper ? paper.title : logic ? '霜谷信标' : '雾岬灯塔'}"></canvas><div class="missionText"><div class="line"><span class="tag" data-num="3">${trackVersion().split('-')[0]}</span><h2>${trackTitle()}</h2><span class="muted">限时 ${minutes} 分钟</span></div>
 <p>${paper ? paper.description : logic ? '五座信标依次亮起，只有排在第三的信标留下两句真话。根据十句记录，还原亮灯顺序，找出每座信标的真句。' : '对照 9 份排班、回执和观测记录，核查夜航简报中的 10 条陈述。逐条判断支持、矛盾或未知，并给出最少的证据编号。'}</p>
 <div class="actions">${brief + btn('copyPlan', '复制试题', 'Copy') + btn('exportPlan', '导出试题', 'Download') + uploadBtn()}</div></div></section><section id="board" class="panel"></section>`
  paint($('.mission canvas'), paper ? paper.scene : logic ? 7 : 6)
  board()
}
const factSources = () => sources.map((t, i) => `<p><b>[${i + 1}]</b> ${t}</p>`).join('')
function factBrief() {
  modal(
    factTitle + ' · 500 分',
    `<p class="note">${factLimit}</p>${factRules.map((t) => '<p>' + t + '</p>').join('')}
 <h3>核查材料</h3>${factSources()}<h3>待核查陈述</h3>${claims.map((c) => `<p><b>${c.id}</b> ${c.text}</p>`).join('')}<h3>作答要求</h3><p>${factFormat}</p>`,
    btn('copyPlan', '复制试题', 'Copy') + btn('exportPlan', '导出试题', 'Download') + uploadBtn(),
    'wide',
  )
}
function factDetail(r) {
  modal(
    esc(r.name) + ' · ' + factTitle,
    `<div class="summary"><div>得分<strong>${r.points} <small>/ 500</small></strong></div><div>判断分<strong>${r.verdict} <small>/ 300</small></strong></div><div>证据分<strong>${r.evidence} <small>/ 200</small></strong></div></div>
 ${r.error ? '<p class="error">' + esc(r.error) + '</p>' : ''}
 <details><summary>查看核查材料</summary>${factSources()}</details>
 ${r.rows
   .map((f, i) => {
     const c = claims[i]
     return `<section class="factItem"><b>${c.id} · ${c.text}</b> <strong class="${f.points === 50 ? 'ok' : 'fail'}">${f.points} / 50</strong><p>模型答案　${esc(f.actual)}</p><p>标准判断　<b>${c.label}</b> [${c.refs.join(', ')}]　${c.reason}</p></section>`
   })
   .join('')}`,
    btn('close', '关闭') + uploadBtn(),
    'wide',
  )
}

function scoreArchive(version, title) {
  try {
    const old = JSON.parse(localStorage.getItem('codebench-' + version + '-runs') || '[]')
    if (!old.length) return ''
    return `<details class="panel rules"><summary>旧版 ${version} · ${title} · ${old.length} 次提交（只读，不参与新版排名）</summary>
      ${old.map((r) => `<p>${date(r.time)} · ${esc(r.name)} · ${Number(r.points)} 分</p>`).join('')}</details>`
  } catch {
    return ''
  }
}
function dataView() {
  const actions =
    btn('brief', '查看题目', 'BookOpen') +
    btn('copyPlan', '复制试题', 'Copy') +
    btn('exportPlan', '导出试题', 'Download') +
    uploadBtn()
  if (page === 1) {
    main.innerHTML = `<div class="hero"><div><h1>数据分析记录</h1><p>${dataVersion} · ${dataTitle} · ${runs.length} 次提交</p></div>${uploadBtn()}</div><section class="panel">${jsonTable(runs, true)}</section>${scoreArchive('D01-v1', '晚潮书箱结算')}`
    return
  }
  if (page === 2) {
    main.innerHTML = `<div class="hero"><div><h1>数据分析评分规则</h1><p>${dataVersion} · ${dataTitle}</p></div>${btn('brief', '查看题目', 'BookOpen')}</div>
    <section class="panel rules"><h2>1000 档如何确定</h2><p>本站按任务复杂度预估难度。500 档以单表直接查数为主，1000 档要求按明确规则还原跨轮库存并核对资金，1500 档进一步要求从不完整记录反推缺失交易。难度未经模型实测校准，与竞赛等级分不能直接换算。</p>
    <p>本题有 9 个批次和 34 笔流水。需要区分在途与现货，追溯退票批次，核对两个期末的货值和六轮净收入。限时 3 分钟，仅写入提示词。</p>
    <h2>按字段独立判分</h2><p>满分 1000。驳回单号数组须按顺序完全匹配，得 200 分。其余 8 项各 100 分。缺失、类型错误或数值错误只影响该项。无法识别为 JSON 对象计 0 分，可接受单个 JSON 代码块。无速度加减分。按同名模型最后一次提交排名，同分并列。</p>
    <h2>核算口径</h2>${dataRules
      .slice(1)
      .map((r) => '<p>' + r + '</p>')
      .join('')}</section>`
    return
  }
  main.innerHTML = `<div class="hero"><div><h1>数据分析</h1><div class="intro"><span>${icon('Layers', 16)}1 道原创试题</span><b></b><span>${icon('Trophy', 16)}满分 1000 分</span><b></b>固定试卷 · ${dataVersion}</div></div></div>
  <section class="panel mission"><canvas aria-label="晚潮中的渡站"></canvas><div class="missionText">
    <div class="line"><span class="tag" data-num="3">D01</span><h2>${dataTitle}</h2><span class="muted">限时 3 分钟</span></div>
    <p>追踪三站 9 个批次的 34 笔流水，处理跨轮调拨、逆序退票和过期报废。核对两次期末货值与各站净收入，提交 JSON。</p>
    <div class="actions">${actions}</div></div></section><section id="board" class="panel"></section>`
  paint($('.mission canvas'), 5)
  board()
}
function dataBrief() {
  const table = (heads, rows) =>
    `<div class="scroll"><table class="missions"><thead><tr>${heads.map((h) => '<th>' + h + '</th>').join('')}</tr></thead><tbody>${rows.map((row) => '<tr>' + row.map((v) => '<td>' + v + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`
  modal(
    dataTitle + ' · 1000 分',
    `<p class="note">${dataVersion} · 3 分钟 · 禁止外部工具</p>${dataRules.map((r) => '<p>' + r + '</p>').join('')}
  <h3>表一 · 初始票仓</h3>${table(orderHeaders, orders)}<h3>表二 · 六轮流水</h3>${table(slipHeaders, slips)}
  <h3>交卷格式</h3><p>只提交一个 JSON 对象。除 rejected 外，值均为整数。未算出的字段可填 null。</p>
  ${dataFields.map(([k, l, n]) => `<p><b>${k}</b> · ${l}（${n} 分）</p>`).join('')}`,
    btn('copyPlan', '复制试题', 'Copy') + btn('exportPlan', '导出试题', 'Download') + uploadBtn(),
    'wide',
  )
}
function dataDetail(r) {
  modal(
    esc(r.name) + ' · ' + dataTitle,
    `<div class="summary"><div>得分<strong>${r.points} <small>/ 1000</small></strong></div><div>正确字段<strong>${r.correct} <small>/ 9</small></strong></div></div>
   ${r.error ? '<p class="error">' + esc(r.error) + '</p>' : ''}
   <div class="scroll"><table class="missions audit"><thead><tr><th>字段</th><th>模型答案</th><th>标准答案</th><th>得分</th></tr></thead><tbody>
   ${r.rows.map((f) => `<tr><td>${esc(f.key)}</td><td class="${f.points ? 'ok' : 'fail'}">${esc(f.actual)}</td><td>${esc(f.expected)}</td><td>${f.points} / ${f.max}</td></tr>`).join('')}</tbody></table></div>`,
    btn('close', '关闭') + uploadBtn(),
    'wide',
  )
}
const dataGroups = (r) => [
  r.rows[0].points,
  r.rows.slice(1, 4).reduce((sum, x) => sum + x.points, 0),
  r.rows.slice(4).reduce((sum, x) => sum + x.points, 0),
]

function planHome() {
  main.innerHTML = `<div class="hero"><div><h1>规划决策</h1><div class="intro"><span>${icon('Layers', 16)}1 道原创试题</span><b></b><span>${icon('Trophy', 16)}基准 1000 分</span><b></b>固定试卷 · ${planVersion}</div></div></div>
  <section class="panel mission">
   <canvas aria-label="潮灯接驳站的港口与救援艇"></canvas>
   <div class="missionText">
    <div class="line"><span class="tag" data-num="3">R01</span><h2>${planTitle}</h2><span class="muted">限时 3 分钟</span></div>
    <p>风暴将在 8 轮后封港。调度两艘救援艇，共用 26 格电量，从 14 个任务中选择救援路线。让两艇在同一航道接力，争取更高得分。</p>
    <div class="actions">${btn('brief', '查看题目', 'BookOpen')}${btn('copyPlan', '复制试题', 'Copy')}${btn('exportPlan', '导出试题', 'Download')}${btn('upload', '上传方案', 'Upload', 'primary')}</div>
   </div>
  </section>
  <section class="panel" id="board"></section>`
  paint($('.mission canvas'), 4)
  board()
}
function planBrief() {
  modal(
    planTitle + ' · 1000 分',
    `<p class="note">${planVersion} · 作答限时 3 分钟 · 只提交 JSON 方案</p>
   ${planRules.map((rule) => '<p>' + rule + '</p>').join('')}
   <div class="scroll"><table class="missions"><thead><tr><th>任务</th><th>航道</th><th>轮次</th><th>艇 1 耗电</th><th>艇 2 耗电</th><th>人数</th><th>前置</th></tr></thead>
   <tbody>${tasks.map((t) => `<tr><td>${t.id}</td><td>${t.lane}</td><td>${t.first}–${t.last}</td><td>${t.cost[0]}</td><td>${t.cost[1]}</td><td>${t.people}</td><td>${t.needs}</td></tr>`).join('')}</tbody></table></div>
   <h3>交卷格式</h3><p>${planPrompt.split('## 交卷格式')[1]}</p>`,
    btn('copyPlan', '复制试题', 'Copy') +
      btn('exportPlan', '导出试题', 'Download') +
      btn('upload', '上传方案', 'Upload', 'primary'),
    'wide',
  )
}
function jsonRanking() {
  const latest = new Map()
  for (const run of runs) if (!latest.has(run.name)) latest.set(run.name, run)
  if (isMarked()) return [...latest.values()].sort((a, b) => b.points - a.points)
  return [...latest.values()].sort(
    (a, b) => b.points - a.points || a.faults - b.faults || b.rescued - a.rescued || b.left - a.left,
  )
}
function jsonTable(list, history = false) {
  let rank = 0
  if (!list.length && isMath())
    return `<div class="empty">${icon('Calculator', 34)}<h3>还没有数学成绩</h3><p>提交模型的 JSON 答案，查看各问得分和分类计算过程。</p>${uploadBtn()}</div>`
  if (!list.length && isDetective())
    return `<div class="empty">${icon('Search', 34)}<h3>还没有破案成绩</h3><p>提交模型的 JSON 答案，查看五项得分和案件推理过程。</p>${uploadBtn()}</div>`
  if (!list.length && isLogic())
    return `<div class="empty">${icon('Puzzle', 34)}<h3>还没有推理成绩</h3><p>提交模型的 JSON 答案，查看每座信标的位次和真句得分。</p>${uploadBtn()}</div>`
  if (!list.length && isFacts())
    return `<div class="empty">${icon('ListChecks', 34)}<h3>还没有核查成绩</h3><p>提交模型的 JSON 答案，查看每条判断和证据的得分。</p>${uploadBtn()}</div>`
  if (!list.length && isData())
    return `<div class="empty">${icon('Table2', 34)}<h3>还没有分析成绩</h3><p>粘贴模型返回的 JSON，查看 9 项核算结果和得分。</p>${uploadBtn()}</div>`
  if (!list.length)
    return `<div class="empty">${icon('FileCode2', 34)}<h3>还没有规划成绩</h3><p>复制试题发给模型，再粘贴它返回的 JSON。每一轮都由本地规则判定。</p>${btn('upload', '上传方案', 'Upload', 'primary')}</div>`
  return `<div class="scroll"><table class="ranking"><thead><tr><th>${history ? '提交时间' : '排名'}</th><th><div class="modelCell">${history ? '' : '<input type="checkbox" id="selectModels" aria-label="全选模型">'}模型名称</div></th><th>得分</th>${isMath() ? `<th>${tracks[track].countLabel} · ${tracks[track].countMax}</th><th>${tracks[track].probLabel} · ${tracks[track].probMax}</th><th>答对题数</th>` : isDetective() ? `<th>时间线 · ${tracks[track].timelineMax}</th><th>物证与口供 · ${tracks[track].deductionMax}</th><th>答对题数</th>` : isLogic() ? '<th>位次分 · 300</th><th>真句分 · 200</th><th>完全正确</th>' : isFacts() ? '<th>判断分 · 300</th><th>证据分 · 200</th><th>完全正确</th>' : isData() ? '<th>驳回识别 · 200</th><th>库存核算 · 300</th><th>期末结算 · 500</th><th>正确字段</th>' : '<th>救援值</th><th>获救人数</th><th>接力次数</th><th>剩余电量</th><th>执行结果</th>'}<th></th></tr></thead><tbody>
  ${list
    .map((r, i) => {
      if (i === 0 || r.points !== list[i - 1].points) rank = i
      const action = (history ? 'planRun:' : 'planRank:') + i
      return `<tr data-act="${action}"><td>${history ? date(r.time) : medal(isMarked() ? rank : i)}</td><td><div class="modelCell">
    ${history ? '' : '<input type="checkbox" class="selectModel" aria-label="选择 ' + esc(r.name) + '">'}
    <button class="model" data-act="${action}">${brand(r.name)}</button>
    ${history ? '' : tool('rename:' + i, 'Pencil', '重命名 ' + esc(r.name))}</div></td>
    <td><div class="points">${r.points} ${bonusBadge(Math.max(0, r.points - 1000))}</div></td>${
      isMath()
        ? `<td>${r.count}</td><td>${r.probability}</td><td>${r.error ? '格式错误' : r.correct + ' / 5'}</td>`
        : isDetective()
          ? `<td>${r.timeline}</td><td>${r.deduction}</td><td>${r.error ? '格式错误' : r.correct + ' / 5'}</td>`
        : isLogic()
          ? `<td>${r.position}</td><td>${r.truth}</td><td>${r.error ? '格式错误' : r.correct + ' / 5'}</td>`
          : isFacts()
            ? `<td>${r.verdict}</td><td>${r.evidence}</td><td>${r.error ? '格式错误' : r.correct + ' / 10'}</td>`
            : isData()
              ? dataGroups(r)
                  .map((n) => '<td>' + n + '</td>')
                  .join('') +
                '<td>' +
                (r.error ? '格式错误' : r.correct + ' / 9') +
                '</td>'
              : `<td>${r.value}</td><td>${r.rescued}</td><td>${r.links}</td><td>${r.left}</td>
    <td class="${r.error || r.faults ? 'fail' : 'ok'}">${planState(r)}</td>`
    }<td>${history ? tool('delete:' + i, 'Trash2', '删除记录') : tool('erase:' + i, 'Trash2', '删除 ' + esc(r.name) + ' 的成绩')}</td></tr>`
    })
    .join('')}</tbody></table></div>`
}
const planState = (r) => (r.error ? '格式错误' : r.faults ? r.faults + ' 轮作废' : '全部合法')
function jsonBoard() {
  const list = jsonRanking()
  $('#board').innerHTML =
    `<div class="bar"><div class="line">${icon('Trophy', 21)}<h2>${isMarked() ? langLabel() : '规划'}排行榜</h2><span class="muted">同名取最近一次</span></div>
   <div class="tools">${btn('page:1', '评测记录', 'History')}${list.length ? tool('csv', 'Download', '导出排行榜 CSV') + '<button class="toggleBonus erase" data-act="removeScores">清空全部</button>' : ''}</div></div>
   ${jsonTable(list)}<div class="foot">${icon('Info', 14)}${isMarked() ? '点击模型查看逐项答案与得分，同分并列。' : `基准救援值 ${baseline} · 点击模型查看逐轮判定。同分依次优先作废轮少、获救人数多、剩余电量多的方案。`}</div>`
  if (list.length) bindScoreSelection(list)
}
function jsonDetail(r) {
  if (isMath()) return mathDetail(r)
  if (isDetective()) return detectiveDetail(r)
  if (isLogic()) return logicDetail(r)
  if (isFacts()) return factDetail(r)
  if (isData()) return dataDetail(r)
  modal(
    esc(r.name) + ' · ' + planTitle,
    `
    <div class="summary"><div>得分<strong>${r.points} <small>基准 1000</small></strong></div><div>获救人数<strong>${r.rescued}</strong></div><div>接力次数<strong>${r.links}</strong></div></div>
    ${
      r.error
        ? '<p class="error">' + esc(r.error) + '</p>'
        : `<p>救援值 ${r.rescued} + ${r.links} × ${relay} = <b>${r.value}</b>，参考值 ${baseline}。作废 ${r.faults} 轮，扣减 ${r.faults * 10}%。${r.faults ? '存在作废轮，得分上限为 1000。' : ''}</p>
    <p class="note">每轮按 1 号艇、2 号艇的顺序显示指令。</p>
    ${r.rows.map((row) => `<div class="planStep"><b>第 ${row.round} 轮</b><code>${esc(JSON.stringify(row.pair))}</code><span class="${row.issues.length ? 'fail' : ''}">${row.issues.length ? '作废 · ' + row.issues.join('，') : '救援 ' + row.people + ' 人 · 接力 ' + row.handoffs + ' 次 · 耗电 ' + row.cost}</span><span>余电 ${row.left}</span></div>`).join('')}`
    }`,
    btn('close', '关闭') + btn('upload', '上传方案', 'Upload', 'primary'),
    'wide',
  )
}
function gradeJson() {
  const entries = mode === 'files' ? files : [pasted]
  const names = new Set()
  const batch = []
  for (const entry of entries) {
    const name = entry.name.trim()
    if (!name || !entry.text.trim()) return ($('.error').textContent = '请填写模型名称和答案。')
    if (names.has(name)) return ($('.error').textContent = '同一批次不能重复使用模型名。')
    if (new Blob([entry.text]).size > 262144) return ($('.error').textContent = '答案超过 256 KB。')
    names.add(name)
    batch.push({
      name,
      time: Date.now(),
      ...tracks[track].grade(entry.text),
    })
  }
  if (!batch.length) return ($('.error').textContent = '请选择答案文件。')
  if (!replaceRuns([...batch, ...runs])) return
  rememberNames(batch.map((r) => r.name))
  page = 0
  render()
  if (batch.length === 1) jsonDetail(batch[0])
  else {
    dlg.close()
    toast('已评测 ' + batch.length + ' 份答案')
  }
}

function board() {
  if (track) return jsonBoard()
  const list = leaderboard()
  const editable = !demo && list.length > 0
  const scope = rankedProblems()
  const columns = scope.length === 1 ? [] : scope
  const base = scope.reduce((n, p) => n + p.points, 0)
  const scale = list.reduce((n, r) => Math.max(n, r.points), base)
  $('#board').innerHTML =
    `<div class="bar"><div class="line">${icon('Trophy', 21)}<h2>模型排行榜</h2><label class="dataMode ${demo ? 'demo' : ''}">${demo ? '示例数据' : '我的评测'}${icon('ChevronDown', 13)}${select('mode', ['我的评测', '示例数据'], +demo)}</label></div>
  <div class="tools">${list.length ? '<button data-act="rewardView" class="toggleBonus" aria-pressed="' + rewardView + '">' + (rewardView ? '查看成绩' : '加减分明细') + '</button>' : ''}<label class="sort">${icon('ArrowDownWideNarrow', 16)}${sortOptions[sort]}${icon('ChevronDown', 14)}${select('sort', sortOptions, sort)}</label>${list.length ? tool('csv', 'Download', '导出排行榜 CSV') : ''}${editable ? '<button class="toggleBonus erase" data-act="removeScores">清空全部</button>' : ''}</div></div>
  ${rankFilter()}
  ${!list.length ? (runs.length ? '<div class="empty"><h3>所选题目暂无成绩</h3><p>请选择其他题目，或上传对应答案。</p>' + uploadBtn() + '</div>' : empty()) : `<div class="scroll"><table class="ranking ${rewardView ? 'dimensionTable' : ''}"><thead><tr><th>排名</th><th><div class="modelCell">${editable ? '<input type="checkbox" id="selectModels" aria-label="全选模型">' : ''}模型名称</div></th><th>${scope.length === 1 ? scope[0].id + ' 得分' : rankedIds.size ? '所选总分' : '总分'} <span>含加减分</span></th>${rewardView ? '<th>速度加减分</th><th>内存加减分</th><th>简洁度奖励</th><th>峰值内存</th><th>代码量</th>' : `${columns.map((p) => `<th><i data-num="${ps.indexOf(p)}"></i>${p.id} <span>· ${p.points}</span></th>`).join('')}<th>通过率</th><th>运行耗时</th>`}<th></th></tr></thead><tbody>${list.map((r, i) => `<tr data-act="rank:${i}"><td>${medal(i)}</td><td><div class="modelCell">${editable ? `<input type="checkbox" class="selectModel" aria-label="选择 ${esc(r.name)}">` : ''}<button class="model" data-act="rank:${i}">${brand(r.name)}</button>${editable ? tool('rename:' + i, 'Pencil', '重命名 ' + esc(r.name)) : ''}</div></td><td><div class="points">${r.points}<div><i style="width:${(100 * r.points) / scale}%"></i></div>${bonusBadge(r.bonus)}</div></td>${rewardView ? `${dimensions.map((k) => '<td>' + plus(r.rewards[k]) + '</td>').join('')}<td>${mib(r.peak)}</td><td>${r.units ?? '—'}</td>` : `${columns.map((p) => '<td>' + (r.items[p.id]?.points ?? '—') + '</td>').join('')}<td>${rate(r)}</td><td>${ms(r.ms)}</td>`}<td>${editable ? tool('erase:' + i, 'Trash2', '删除 ' + esc(r.name) + ' 的成绩') : icon('ChevronRight', 16)}</td></tr>`).join('')}</tbody></table></div><div class="foot">${icon('Info', 14)}${demo ? '示例分数为模拟数据，仅用于预览。上传答案后自动显示实测排名。' : rewardView ? '加减分已计入总分。峰值取各题最大值，代码量按已交题目求和。缺少测量值时显示 —。' : '每个模型按单题最近一次得分汇总。未交题目计 0 分，通过率仅统计已交题目。'}</div>`}`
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
  const scope = rankedProblems()
  const quote = (v) =>
    Number.isFinite(v) ? '"' + v + '"' :
    '"' +
    String(v)
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"'
  const data = isMath()
    ? [
        [
          '版本',
          '模型',
          '得分',
          tracks[track].countLabel,
          tracks[track].probLabel,
          '答对题数',
          ...tracks[track].questions.map(([id]) => id + ' 得分'),
        ],
        ...jsonRanking().map((r) => [
          trackVersion(),
          r.name,
          r.points,
          r.count,
          r.probability,
          r.correct,
          ...r.rows.map((f) => f.points),
        ]),
      ]
    : isDetective()
      ? [
          ['版本', '模型', '得分', '时间线', '物证与口供', '答对题数', ...tracks[track].questions.map(([key]) => key + ' 得分')],
          ...jsonRanking().map((r) => [
            trackVersion(), r.name, r.points, r.timeline, r.deduction, r.correct, ...r.rows.map((f) => f.points),
          ]),
        ]
    : isLogic()
      ? [
          ['版本', '模型', '得分', '位次分', '真句分', '完全正确', ...beacons.map((c) => c + ' 得分')],
          ...jsonRanking().map((r) => [
            logicVersion,
            r.name,
            r.points,
            r.position,
            r.truth,
            r.correct,
            ...r.rows.map((f) => f.points),
          ]),
        ]
      : isFacts()
        ? [
            ['版本', '模型', '得分', '判断分', '证据分', '完全正确', ...claims.map((c) => c.id + ' 得分')],
            ...jsonRanking().map((r) => [
              factVersion,
              r.name,
              r.points,
              r.verdict,
              r.evidence,
              r.correct,
              ...r.rows.map((f) => f.points),
            ]),
          ]
        : isData()
          ? [
              [
                '版本',
                '模型',
                '得分',
                '驳回识别',
                '库存核算',
                '期末结算',
                '正确字段',
                ...dataFields.map((f) => f[0] + ' 得分'),
              ],
              ...jsonRanking().map((r) => [
                dataVersion,
                r.name,
                r.points,
                ...dataGroups(r),
                r.correct,
                ...r.rows.map((f) => f.points),
              ]),
            ]
          : track
            ? [
                ['版本', '模型', '得分', '救援值', '获救人数', '接力次数', '剩余电量', '执行结果'],
                ...jsonRanking().map((r) => [
                  planVersion,
                  r.name,
                  r.points,
                  r.value,
                  r.rescued,
                  r.links,
                  r.left,
                  planState(r),
                ]),
              ]
            : [
                [
                  '语言',
                  '数据类型',
                  '模型',
                  '总分',
                  '净加减分',
                  '速度加减分',
                  '内存加减分',
                  '简洁度奖励',
                  '峰值内存(bytes)',
                  '代码量(单位)',
                  ...scope.map((p) => p.id + ' ' + p.title),
                  '通过率',
                  '运行耗时(ms)',
                  ...scope.flatMap((p) =>
                    [
                      '峰值(bytes)',
                      '参考峰值(bytes)',
                      '代码量',
                      '参考代码量',
                      '速度加减分',
                      '内存加减分',
                      '简洁度奖励',
                    ].map((col) => p.id + ' ' + col),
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
                  ...scope.map((p) => r.items[p.id]?.points ?? ''),
                  rate(r),
                  fmt(r.ms),
                  ...scope.flatMap((p) => {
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
    track ? 'CodeBench-' + trackVersion() + '.csv' : demo ? 'CodeBench-示例.csv' : 'CodeBench-实测.csv',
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
  const memory = localJudge()
    ? '比较单题进程的峰值常驻内存（RSS），包括输入和语言运行时。'
    : '取 4 个压力用例各轮中，单个 WebAssembly 实例的最大线性内存容量，按 64 KiB 页计量。包含输入、运行库、预留栈与动态分配，无法区分同一页内的细小差异。浏览器、编译器与其他实例的内存不计入。'
  const runtime = {
    cpp: '使用 C++17（Clang 22，-O2，libc++），每例在独立的 WebAssembly 实例中运行。短于 1 ms 的压力用例会分批重复运行，按单次平均耗时计时。',
    js: '使用 JavaScript，每例在独立的 QuickJS WebAssembly 实例中运行。',
    python: '使用 Python 3.9 或更高版本，进程内存上限 512 MiB。',
    java: '使用 Java 17，JVM 堆上限 256 MiB，进程内存上限 512 MiB。',
  }[language]
  const limits = localJudge()
    ? '每题启动独立进程，同一题多次调用。每次调用限时 2 秒，单题进程限时 15 秒。'
    : '每例限制 64 MiB 和 800 ms。单题累计执行预算 4 秒，包含加载答案与重复执行。'

  main.innerHTML = `<div class="hero"><div><h1>评分规则</h1><p>CodeBench v1.7 · ${langLabel()} · 单题独立计分，${ps.length} 题基准 ${basePoints} 分，另计速度与内存加减分、简洁度奖励。</p></div>${btn('export', '导出全部试题', 'Download')}</div>
    <section class="panel rules"><h2>每题如何计分</h2>
    <p>未全通过只计通过率和边界分。全对再得 10% 的全对分，合计达到基准分。随后与同语言参考解比较，速度和内存分别加减分，简洁度只加分。持平或缺少有效测量的项目按 0 调整，单题合计后四舍五入。</p>
    ${language === 'cpp' ? '<div class="tryOptimal">' + btn('optimal', '试评《沙海双印》优化解', 'Play', 'primary') + '<span>本机实测，不计入排行榜</span></div>' : ''}
    <div class="weights"><i></i><i></i><i></i></div>
    <h3>75%　用例通过率</h3><p>每题有 12 个常规、8 个边界、4 个压力用例。正确返回预期整数才算通过。通过数除以 24，乘以本项满分。</p>
    <h3>15%　边界处理</h3><p>对极值、重复、相等或恰好到期等 8 个边界用例额外加权。通过数除以 8，乘以本项满分。</p>
    <h3>运行速度　更快加分，更慢扣分</h3>
    <p>耗时每减半，加基准分的 10%，奖励不设上限。令 r 为实测耗时除以参考耗时。r 小于 1 时，加基准分 × 10% × log₂(1/r)。r 大于 1 时，扣基准分 × 8% × (1 − 1/r)。</p>
    <div class="scaleExamples">${['4 倍', '2 倍', '同速', '1/2', '1/4'].map((v, i) => '<div><small>' + v + '</small><strong>' + [94, 96, 100, 110, 120][i] + ' 分</strong></div>').join('')}</div>
    <p>上图以基准 100 分且全部通过为例，只比较耗时，内存和代码量均与参考解相同。</p>
    <h3>如何测量耗时</h3><p>每个压力用例测量答案和同语言参考解各 3 轮，分别取中位耗时，再把 4 个用例的耗时相加。仅比较函数运行时间，生成答案、编译与输入准备均不计分。若总耗时低于时钟可分辨的精度，按同速计分，不额外奖励。请在同一设备、同一浏览器前台比较。</p>
    <h3>峰值内存　更省加分，超出扣分</h3>
    <p>${memory}令 m 为实测峰值除以参考峰值。m 小于 1 时，加基准分 × 10% × (1 − m)。m 大于 1 时，扣基准分 × 5% × (1 − 1/m)。两项性能扣分合计最多为基准分的 13%，保证同一道题全对优先。</p>
    <h3>简洁度奖励　基准分 × 5% × 代码量节省比例</h3>
    <p>按语法树统计题目函数体、引用的辅助函数和公共声明。有效词元包括标识符、关键字、运算符与常量，长字面量每 16 个字符计一个单位。每个循环、分支等控制结构每多嵌套一层加 2 个单位。忽略注释、排版、标识符长度和常规头文件。保留清晰的变量名和必要注释不会少拿分。</p>
    <p>代码量节省比例按（参考值 − 实测值）÷ 参考值计算，最低为 0。未通过全部用例、测量缺失或语法无法可靠分析时，对应项不加分。简洁度只衡量代码量和嵌套，无法直接判断可读性和设计质量。</p>
    <h3>综合示例</h3><p>基准 1000 分的题全部通过，耗时减半、峰值内存节省 30%、代码量减少 20%，分别加 100、30 和 10 分，最终得到 1140 分。若耗时和内存均为参考解的 2 倍，代码量持平，则扣 40 分和 25 分，最终得到 935 分。</p>
    <h3>部分通过示例</h3><p>基准 1000 分的题通过 20 例，其中边界通过 7 例。总得分为 750 × 20/24 + 150 × 7/8 + 0 = 756.25，四舍五入后为 756 分。</p>
    <h2>执行环境与排名</h2><p>${runtime}${limits}压力用例须每轮都正确，出现错误即停止该例。耗尽预算的剩余用例计为未通过。排行榜耗时是各用例记录耗时之和，压力用例取中位数。</p>
    <p>C++17、JavaScript、Python 和 Java 分榜统计，可在评测台切换语言。上传同名模型时，按每道题最新结果汇总，未交的题记 0 分。通过率仅统计已交题目。默认总分降序，同分依次比较通过用例数和耗时。示例数据与实测成绩独立存放。历史成绩按保存的用例耗时和当前规则重新计算，旧版没有采集的指标不补分，重新提交后即可获得完整评估。</p>
    <h2>本地数据</h2><p>C++17 和 JavaScript 在浏览器内评测。Python 和 Java 将代码提交给 macOS 本机服务执行，请只运行可信代码。无需模型密钥。本地记录保存模型名、时间和成绩详情，不保存完整源文件。编译错误信息可能包含报错位置附近的代码。清除网站数据会清空记录，请及时导出排行榜。此版本用于个人自测，试题包不含隐藏用例，浏览器内的判题逻辑可被查看。</p></section>`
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
    <h3>${langLabel()} 函数</h3><pre>${esc(signatureFor(p, language))}</pre>${p.examples.map(([args, out, why], j) => `<h3>示例 ${j + 1}</h3><pre>${p.fn}(${args.map((a) => JSON.stringify(a)).join(', ')}) → ${out}</pre><p>${why}</p>`).join('')}
    <p class="note">复制和导出均包含题面、示例、函数签名、运行限制和作答要求。</p>`,
    problemActions(i),
  )
}
function detail(r, isDemo = false, trial = false, aggregate = false) {
  const scope = aggregate ? rankedProblems() : ps
  const base = scope.reduce((sum, p) => sum + (aggregate || r.items[p.id] ? p.points : 0), 0)
  modal(
    esc(r.name),
    `
  ${trial ? '<div class="notice">内置答案已在本机运行。耗时受设备负载影响，本次试评不计入排行榜。</div>' : ''}
  ${isDemo ? '<div class="notice">示例数据仅展示界面，不代表模型的实际能力。</div>' : ''}
  <div class="summary"><div>得分<strong>${r.points} <small>基准 ${base}</small></strong></div><div>通过用例<strong>${r.passed} <small>/ ${r.n}</small></strong></div><div>运行耗时<strong>${ms(r.ms)}</strong></div></div>
  ${r.bonus ? '<div class="reward' + (r.bonus < 0 ? ' penalty' : '') + '">净加减分 <b>' + plus(r.bonus) + ' 分</b></div>' : ''}
  ${scope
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
        <p>通过率 ${fmt(t.parts[0])} 分　·　边界 ${fmt(t.parts[1])} 分　·　全对分 ${fmt(t.parts[2] - t.rewards.speed)} 分</p>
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
  mode = 'paste',
  pasted = { name: '', text: '' },
  worker,
  abort
const recentKey = 'codebench-recent-models-v1'
function recentNames() {
  try {
    const saved = JSON.parse(localStorage.getItem(recentKey) || 'null')
    if (Array.isArray(saved)) return saved.filter((n) => typeof n === 'string' && n.trim())
  } catch {}
  // Import existing names once, excluding the built-in example leaderboard.
  const history = []
  for (const k of [
    ...Object.keys(languageNames).map(runKey),
    'codebench-D01-v1-runs',
    'codebench-M03-v1-runs',
    ...Object.values(mathPapers).map((p) => 'codebench-' + p.version + '-runs'),
    ...Object.values(detectivePapers).map((p) => 'codebench-' + p.version + '-runs'),
    'codebench-' + logicVersion + '-runs',
    'codebench-' + factVersion + '-runs',
    'codebench-' + dataVersion + '-runs',
    'codebench-' + planVersion + '-runs',
  ]) {
    try {
      for (const r of JSON.parse(localStorage.getItem(k) || '[]')) {
        if (typeof r.name === 'string' && r.name.trim()) history.push(r)
      }
    } catch {}
  }
  const names = [...new Set(history.sort((a, b) => b.time - a.time).map((r) => r.name.trim()))]
  storeNames(names)
  return names
}
function storeNames(names) {
  try {
    localStorage.setItem(recentKey, JSON.stringify(names))
  } catch {
    toast('浏览器无法保存常用模型名称')
  }
}
function rememberNames(names, remove) {
  storeNames([...new Set([...names, ...recentNames().filter((n) => n !== remove)])])
}
function modelPicker(id, name) {
  return `<div class="modelPicker">
    <input id="${id}" maxlength="60" autocomplete="off" role="combobox" aria-label="模型名称" aria-expanded="false" aria-autocomplete="list" aria-controls="${id}-choices" placeholder="输入或选择模型名称" value="${esc(name)}">
    <button class="pickerArrow" type="button" tabindex="-1" aria-label="选择最近使用的模型">${icon('ChevronDown', 16)}</button>
    <div class="recentList" id="${id}-choices" role="listbox" aria-label="最近使用" hidden></div>
  </div>`
}
function bindPicker(input, entry) {
  const wrap = input.parentElement
  const list = wrap.querySelector('.recentList')
  const arrow = wrap.querySelector('.pickerArrow')
  let names = recentNames(),
    matches = [],
    active = -1
  arrow.hidden = !names.length
  function close() {
    list.hidden = true
    input.setAttribute('aria-expanded', 'false')
    input.removeAttribute('aria-activedescendant')
    active = -1
  }
  function show(filter = '') {
    close()
    matches = names.filter((n) => n.toLowerCase().includes(filter.trim().toLowerCase()))
    if (!matches.length) return
    list.innerHTML = matches
      .map(
        (name, i) =>
          `<div class="recentRow"><button type="button" tabindex="-1" role="option" aria-selected="false" id="${input.id}-opt-${i}" data-choice="${i}">${brand(name)}</button>
      <button type="button" tabindex="-1" class="forget" data-forget="${i}" title="从最近使用中移除，不删除成绩" aria-label="移除 ${esc(name)}">${icon('X', 14)}</button></div>`,
      )
      .join('')
    const bounds = wrap.closest('.body').getBoundingClientRect()
    const rect = wrap.getBoundingClientRect()
    const above = rect.top - bounds.top,
      below = bounds.bottom - rect.bottom
    list.classList.toggle('above', below < 190 && above > below)
    list.style.maxHeight = Math.max(60, Math.min(218, Math.max(above, below) - 12)) + 'px'
    list.hidden = false
    list.scrollTop = 0
    input.setAttribute('aria-expanded', 'true')
  }
  function choose(i) {
    input.value = entry.name = matches[i]
    close()
  }
  input.onfocus = () => show()
  input.onclick = () => {
    if (list.hidden) show()
  }
  input.onblur = close
  input.oninput = () => {
    entry.name = input.value
    show(input.value)
  }
  arrow.onmousedown = list.onmousedown = (e) => e.preventDefault()
  arrow.onclick = () => {
    if (!list.hidden) return close()
    input.focus()
    show()
  }
  list.onclick = (e) => {
    const btn = e.target.closest('button')
    if (!btn) return
    if (btn.dataset.choice != null) return choose(+btn.dataset.choice)
    rememberNames([], matches[+btn.dataset.forget])
    names = recentNames()
    arrow.hidden = !names.length
    show()
  }
  input.onkeydown = (e) => {
    if (e.isComposing || e.keyCode === 229) return
    if (e.key === 'Escape' && !list.hidden) {
      e.preventDefault()
      close()
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault()
      choose(active)
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (list.hidden) show()
      if (!matches.length) return
      e.preventDefault()
      const options = list.querySelectorAll('[role=option]')
      if (active >= 0) options[active].setAttribute('aria-selected', 'false')
      active =
        e.key === 'ArrowDown' ? (active + 1) % matches.length : active <= 0 ? matches.length - 1 : active - 1
      options[active].setAttribute('aria-selected', 'true')
      input.setAttribute('aria-activedescendant', options[active].id)
      options[active].scrollIntoView({ block: 'nearest' })
    }
  }
}

function upload(i = -1) {
  target = Number(i)
  files = []
  mode = 'paste'
  pasted = { name: '', text: '' }
  uploadView()
}
function extensions() {
  return track ? ['.json'] : { cpp: ['.cpp', '.cc', '.cxx'], js: ['.js', '.mjs'], python: ['.py'], java: ['.java'] }[language]
}
function uploadView() {
  modal(
    isMarked()
      ? '上传答案 · ' + trackTitle()
      : track
        ? '上传方案 · ' + planTitle
        : '上传答案 · ' + langLabel(),
    (isMath()
      ? `<div class="note">${trackVersion()} · 提交含 Q1 至 Q5 的 JSON 对象。前三问填整数，后两问填分数字符串。</div>`
      : isDetective()
        ? `<div class="note">${trackVersion()} · 提交一个 JSON 对象，包含${tracks[track].questions.map(([key]) => key).join('、')}。</div>`
      : isLogic()
        ? '<div class="note">L01 · 提交以 A 至 E 为键的 JSON 对象，每项包含位次和真句。同名模型按最近一次成绩排名。</div>'
        : isFacts()
          ? '<div class="note">F01 · 提交含 Q1 至 Q10 的 JSON 对象，每项包含判断和证据。同名模型按最近一次成绩排名。</div>'
          : isData()
            ? '<div class="note">D01 · 提交一个含 9 个字段的 JSON 对象。同名模型按最近一次成绩排名。</div>'
            : track
              ? '<div class="note">R01 · 每轮两个指令，共 8 轮。格式错误计 0 分，同名模型按最近一次成绩排名。</div>'
              : `<div class="line between"><b>评测范围</b>${select('target', ['自动识别题目', ...ps.map((p) => p.id + '　' + p.title)], target + 1)}</div>`) +
      `<div class="tabs">${btn('files', '上传文件', 'FileCode2', mode === 'files' ? 'chosen' : '')}${btn('paste', isMarked() ? '粘贴答案' : track ? '粘贴方案' : '粘贴代码', 'Terminal', mode === 'paste' ? 'chosen' : '')}</div>
    ${
      mode === 'files'
        ? `<button id="drop" data-act="pick">${icon('CloudUpload', 30)}<b>点击选择或拖入答案文件</b><span>支持 ${extensions().join('、')}、.md、.txt，可多选，单文件 ≤ 256 KB</span></button>
      <input id="pick" type="file" hidden multiple accept="${extensions().join(',')},.txt,.md"><div id="files"></div>
      <p class="note">每个文件对应一个模型。文件名将作为模型名，可在评测前修改。</p>`
        : `<div class="field"><label for="name">模型名称</label>${modelPicker('name', pasted.name)}</div>
      <label class="field">模型答案 <span class="muted">Enter 开始评测，Shift + Enter 换行</span><textarea id="pasted" rows="9" placeholder="${isMarked() ? '粘贴模型返回的 JSON 对象' : track ? '粘贴模型返回的 JSON 数组' : '粘贴 ' + langLabel() + ' 代码，或包含代码块的完整回复'}">${esc(pasted.text)}</textarea></label>`
    }
    ${localJudge() ? '<p class="notice">' + (location.protocol === 'file:' ? localNotice : '代码将在 macOS 本机服务中执行。请只提交已检查且可信的代码。') + '</p>' : ''}
    <div class="note" id="funcs"></div><div class="error" role="alert"></div>`,
    (track ? '' : btn('trial', '试评示例', '', 'trial')) +
      btn('close', '取消') +
      btn('judge', '开始评测', 'Play', 'primary'),
  )
  dlg.querySelector('.body').onkeydown = (e) => {
    if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing || e.keyCode === 229) return
    if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || !e.target.matches('#pasted, .modelPicker input')) return
    e.preventDefault()
    if (!busy && !e.repeat) dlg.querySelector('[data-act="judge"]').click()
  }
  if (!track)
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
    bindPicker($('#name'), pasted)
    $('#pasted').oninput = (e) => (pasted.text = e.target.value)
  }
  funcs()
}
function funcs() {
  if (track) return
  $('#funcs').textContent =
    {
      cpp: 'C++17 全局函数，无需 main　',
      js: '函数名　',
      python: 'Python 顶层函数　',
      java: 'Solution 类的 public static long 方法　',
    }[language] +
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
        const allowed = [...extensions(), '.md', '.txt']
        if (!allowed.some((ext) => f.name.toLowerCase().endsWith(ext)) || f.size > 262144)
          throw Error('请检查文件类型和大小 · ' + f.name)
        return { name: f.name.replace(/\.[^.]+$/, '').slice(0, 60), filename: f.name, text: await f.text() }
      }),
    )
    list.push(...batch)
    if (list === files && $('#files')) {
      fileList()
      if (batch.length) dlg.querySelector('[data-act="judge"]').focus()
    }
  } catch (e) {
    if ($('.error')) $('.error').textContent = e.message
  }
}
function fileList() {
  $('#pick').value = ''
  $('#files').innerHTML = files
    .map(
      (f, i) =>
        `<div class="file">${icon('FileCode2')}<span>${esc(f.filename)}</span>${modelPicker('fileName' + i, f.name)}${tool('remove:' + i, 'X', '移除')}</div>`,
    )
    .join('')
  all('.file input').forEach((el, i) => bindPicker(el, files[i]))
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
    if (localJudge() && location.protocol === 'file:') throw Error(localNotice)
    const input =
      trial === 'optimal'
        ? [{ name: '沙海双印 · 优化解', text: OPTIMIZED }]
        : trial
          ? [{ name: '示例试评', text: { cpp: CPP_SAMPLE, js: SAMPLE, python: PYTHON_SAMPLE, java: JAVA_SAMPLE }[language] }]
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
      if (language === 'cpp' || localJudge()) {
        const controller = new AbortController()
        abort = () => controller.abort()
        let compiled
        if (language === 'cpp') {
          $('#status').textContent = job.name + ' · 正在编译 C++17…'
          compiled = await compileCpp(job, controller.signal)
        }
        for (const p of job.list) {
          const progress = (label, n) => {
            $('progress').value = (index + n / 24) / seen.size
            $('#status').textContent = `${job.name} · ${p.id} ${p.title} · ${label}　(${index + 1}/${seen.size})`
          }
          progress('准备评测', 0)
          items[p.id] = localJudge()
            ? await judgeLocal(language, job.code, p, controller.signal, progress)
            : await judgeCpp(compiled, p, controller.signal, progress)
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
    rememberNames(batch.map((r) => r.name))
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
    $('.error').textContent = e.name === 'AbortError' ? '已取消评测' : e.message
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
  function openTrack() {
    if (track !== a) switchMode(a)
    page = 0
    render()
    window.scrollTo(0, 0)
  }
  const actions = {
    paper: () => {
      if (Object.hasOwn(currentPapers() ?? {}, i) && i !== track) {
        switchMode(i)
        render()
      }
    },
    ...Object.fromEntries(Object.keys(mathPapers).map((id) => [id, openTrack])),
    ...Object.fromEntries(Object.keys(detectivePapers).map((id) => [id, openTrack])),
    logic: openTrack,
    facts: openTrack,
    analysis: openTrack,
    planning: openTrack,
    brief: tracks[track]?.brief,
    copyPlan: () => copyExam(),
    exportPlan: () =>
      download('CodeBench-' + trackVersion() + '-' + trackTitle() + '.md', trackPrompt(), 'text/markdown'),
    planRank: () => jsonDetail(jsonRanking()[i]),
    planRun: () => jsonDetail(runs[i]),
    page: () => {
      if (+i === 0 && track) switchMode('')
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
    filter: () => {
      if (i === 'all') rankedIds.clear()
      else if (!rankedIds.delete(i)) rankedIds.add(i)
      if (rankedIds.size === ps.length) rankedIds.clear()
      marked.clear()
      sort = 0
      board()
      $('[data-act="filter:' + i + '"]').focus({ preventScroll: true })
    },
    rewardView: () => {
      rewardView = !rewardView
      board()
    },
    csv,
    rename: () => renameModel(leaderboard()[i].name),
    erase: () => removeScores(new Set([leaderboard()[i].name])),
    removeScores: () =>
      removeScores(marked.size ? new Set(marked) : new Set(runs.map((r) => r.name)), !marked.size),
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
    judge: () => (track ? gradeJson() : start()),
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
