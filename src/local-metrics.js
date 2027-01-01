// Native-language scoring runs on the local server. Never persist source text.
import { parser as java } from '@lezer/java'
import { parser as python } from '@lezer/python'
import { problems } from './problems.js'

const ignored = new Set([
  'Comment',
  'LineComment',
  'BlockComment',
  'ImportStatement',
  'ImportDeclaration',
  '{',
  '}',
  '(',
  ')',
  ',',
  ';',
  '.',
  ':',
  '::',
])
const controls = new Set([
  'IfStatement',
  'ForStatement',
  'EnhancedForStatement',
  'WhileStatement',
  'DoStatement',
  'CatchClause',
  'TernaryExpression',
  'ConditionalExpression',
  'MatchStatement',
  'SwitchStatement',
  'SwitchExpression',
  'ArrayComprehensionExpression',
  'DictionaryComprehensionExpression',
  'SetComprehensionExpression',
  'ComprehensionExpression',
])
const identifiers = new Set(['VariableName', 'Identifier', 'TypeName', 'PropertyName'])
const text = (code, node) => node && code.slice(node.from, node.to)

function* declarations(code, parent) {
  for (let node = parent.firstChild; node; node = node.nextSibling) {
    if (ignored.has(node.name)) continue
    if (node.name === 'ClassDeclaration' && text(code, node.getChild('Definition')) === 'Solution') {
      yield* declarations(code, node.getChild('ClassBody'))
    } else yield node
  }
}

function measure(code, node, lang) {
  const decl = node.name === 'DecoratedStatement' ? node.getChild('FunctionDefinition') || node : node
  const callable = decl.name === 'FunctionDefinition' || decl.name === 'MethodDeclaration'
  const name = text(code, decl.getChild(lang === 'python' ? 'VariableName' : 'Definition'))
  const task = callable && problems.find((p) => p.fn === name)
  const body = task && decl.getChild(lang === 'python' ? 'Body' : 'Block')
  const refs = new Set()
  let depth = 0,
    tokens = 0,
    nesting = 0
  function count(root) {
    root.cursor().iterate(
      (n) => {
        if (ignored.has(n.name)) return false
        if (controls.has(n.name)) nesting += 2 * depth++
        if (n.node.firstChild || n.to === n.from) return
        const value = text(code, n)
        if (identifiers.has(n.name)) {
          if (lang === 'python' && ['exec', 'eval', 'globals', 'getattr'].includes(value))
            throw Error('含动态代码，无法可靠比较')
          refs.add(value)
        }
        tokens += /String|Number|Literal/.test(n.name) ? Math.ceil(value.length / 16) : 1
      },
      (n) => {
        if (controls.has(n.name)) depth--
      },
    )
  }
  if (body && node !== decl) for (const decorator of node.getChildren('Decorator')) count(decorator)
  count(body || node)
  // Unnamed statements and mutable initializers are shared across the submission.
  const named = callable || ['ClassDefinition', 'ClassDeclaration', 'RecordDeclaration'].includes(decl.name)
  return { name: named ? name : null, task: task?.id, refs, tokens, nesting }
}

export function analyzeLocal(code, lang) {
  try {
    if (lang !== 'python' && lang !== 'java') throw Error('不支持的评测语言')
    const tree = (lang === 'python' ? python : java).parse(code)
    tree.iterate({
      enter(n) {
        if (!n.type.isError) return
        // Lezer Java treats a second sized dimension (new int[n][5]) as
        // recovery. Keep its literal/identifier token, but reject other errors.
        const dim = n.node.parent
        if (
          lang === 'java' &&
          dim?.name === 'Dimension' &&
          dim.parent?.name === 'ArrayCreationExpression' &&
          dim.prevSibling?.name === 'Dimension' &&
          /^\[\s*(?:[0-9]+|[a-zA-Z_$][\w$]*)\s*\]$/.test(text(code, dim))
        )
          return
        throw Error('存在无法解析的语法')
      },
    })
    const units = Array.from(declarations(code, tree.topNode), (node) => measure(code, node, lang))
    const named = new Map()
    for (const unit of units) {
      if (!named.has(unit.name)) named.set(unit.name, [])
      named.get(unit.name).push(unit)
    }
    const result = {}
    for (const p of problems) {
      const roots = units.filter((u) => u.task === p.id)
      if (!roots.length) continue
      const used = new Set([...roots, ...(named.get(null) || [])])
      let tokens = 0,
        nesting = 0
      // Iterating the growing set visits transitive helpers once, even for recursive calls.
      for (const unit of used) {
        tokens += unit.tokens
        nesting += unit.nesting
        for (const ref of unit.refs) for (const helper of named.get(ref) || []) used.add(helper)
      }
      result[p.id] = { tokens, nesting, units: tokens + nesting }
    }
    return result
  } catch (e) {
    return { reason: e instanceof RangeError ? '代码结构过深' : e.message }
  }
}
