// Count parsed code, not characters or lines. Keep only numeric summaries in history.
import { parser as cpp } from '@lezer/cpp'
import { parser as js } from '@lezer/javascript'
import { problems } from './problems.js'
const control = new Set([
  'ForStatement',
  'ForRangeLoop',
  'WhileStatement',
  'DoStatement',
  'SwitchStatement',
  'IfStatement',
  'ConditionalExpression',
  'CatchClause',
])
const ignored = new Set(['LineComment', 'BlockComment', 'Comment', '{', '}', ';', ',', '(', ')', '.', '::'])
const read = (code, node) => code.slice(node.from, node.to)
const identifier = /^(?:Identifier|TypeIdentifier|VariableName|VariableDefinition|TypeDefinition)$/

function unit(code, node, lang) {
  const cppFn = node.name === 'FunctionDefinition'
  const jsFn = node.name === 'FunctionDeclaration'
  const nameNode = cppFn
    ? node.getChild('FunctionDeclarator')?.getChild('Identifier')
    : jsFn || node.name === 'VariableDeclaration'
      ? node.getChild('VariableDefinition')
      : null
  const name = nameNode && read(code, nameNode)
  const task = problems.find((p) => p.fn === name)
  const body = task
    ? cppFn
      ? node.getChild('CompoundStatement')
      : jsFn
        ? node.getChild('Block')
        : node.getChild('ArrowFunction')?.lastChild
    : null
  const info = { name, task: task?.id, refs: new Set(), tokens: 0, nesting: 0 }
  let depth = 0
  const cursor = (body || node).cursor()
  cursor.iterate(
    (n) => {
      if (n.type.isError) throw Error('存在无法解析的语法')
      if (ignored.has(n.name)) return false
      if (n.name === 'PreprocDirective') {
        if (n.node.getChild('#include')) return false
        throw Error('含预处理指令，无法可靠比较')
      }
      if (n.name === 'UsingDeclaration' && /^using\s+namespace\s+std\s*;?$/.test(read(code, n))) return false
      if (control.has(n.name)) {
        info.nesting += depth * 2
        depth++
      }
      if (n.node.firstChild || n.from === n.to) return
      const text = read(code, n)
      if (lang === 'cpp' && n.name === 'NamespaceIdentifier' && text === 'std') return
      if (identifier.test(n.name)) {
        info.refs.add(text)
        if (lang === 'js' && ['eval', 'Function'].includes(text)) throw Error('含动态代码，无法可靠比较')
      }
      // Long literal tables should not be cheaper than their equivalent expressions.
      info.tokens += /String|Number|RegExp/.test(n.name) ? Math.ceil(text.length / 16) : 1
    },
    (n) => {
      if (control.has(n.name)) depth--
    },
  )
  return info
}

export function analyze(code, lang) {
  try {
    const tree = (lang === 'cpp' ? cpp : js).parse(code)
    const units = []
    for (let n = tree.topNode.firstChild; n; n = n.nextSibling) {
      if (ignored.has(n.name)) continue
      units.push(unit(code, n, lang))
    }
    const named = new Map()
    for (const u of units)
      if (u.name) {
        if (!named.has(u.name)) named.set(u.name, [])
        named.get(u.name).push(u)
      }
    const metrics = {}
    for (const p of problems) {
      const roots = units.filter((u) => u.task === p.id)
      if (!roots.length) continue
      // Include referenced helpers transitively plus shared declarations without a unique name.
      const used = new Set([...roots, ...units.filter((u) => !u.name)])
      for (const u of used)
        for (const ref of u.refs) for (const helper of named.get(ref) || []) used.add(helper)
      const sum = (k) => [...used].reduce((s, u) => s + u[k], 0)
      const tokens = sum('tokens'),
        nesting = sum('nesting')
      metrics[p.id] = { tokens, nesting, units: tokens + nesting }
    }
    return metrics
  } catch (e) {
    return { reason: e instanceof RangeError ? '代码结构过深' : e.message }
  }
}
