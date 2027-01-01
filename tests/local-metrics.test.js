import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { problems } from '../src/problems.js'
import assert from 'node:assert/strict'
import { analyzeLocal } from '../src/local-metrics.js'

test('Python 代码量忽略签名和排版，按题追踪递归辅助函数与装饰器', () => {
  const grade = (s) => analyzeLocal(s, 'python').P01
  const code = 'def valleyBells(a): return helper(a)'
  const plain = grade(code)
  assert.ok(plain.tokens > 0)
  assert.deepEqual(
    grade('import sys\ndef valleyBells(values: list[int]) -> int:\n  return helper(values) # 说明'),
    plain,
  )
  const helper = code + '\ndef helper(a): return solve(a)'
  const chain = helper + '\ndef solve(x): return helper(x) if x else 0'
  assert.ok(grade(helper).tokens > plain.tokens)
  assert.ok(grade(chain).tokens > grade(helper).tokens)
  assert.ok(grade('@cache\n' + code).tokens > plain.tokens)
  const both = analyzeLocal(
    chain + '\ndef sandSeals(a,b):\n for x in a:\n  if x: return x\n return b',
    'python',
  )
  assert.deepEqual(both.P01, grade(chain))
  assert.equal(both.P02.nesting, 2)
  assert.ok(analyzeLocal('def valleyBells(x): return eval(x)', 'python').reason)
  assert.ok(analyzeLocal('def valleyBells(', 'python').reason)
})

test('Java 代码量按题追踪方法与内部类，忽略注释、导入、无关方法', () => {
  const fn = 'public static long valleyBells(int[] a){return helper(a);}'
  const grade = (members) =>
    analyzeLocal('import java.util.*; public class Solution {' + members + '}', 'java').P01
  const plain = grade(fn)
  assert.ok(plain.tokens > 0)
  assert.deepEqual(plain, grade(fn + ' /* comment */ static long sandSeals(int[] a,int b){return b;}'))
  const helper = fn + ' static long helper(int[] a){return Inner.sum(a);}'
  const chain =
    helper + ' static class Inner{static long sum(int[] a){for(int x:a) if(x>0) return x; return 0;}}'
  assert.ok(grade(helper).tokens > plain.tokens)
  assert.ok(grade(chain).tokens > grade(helper).tokens)
  assert.equal(grade(chain).nesting, 2)
  assert.ok(analyzeLocal('class Solution { static long valleyBells(', 'java').reason)
})

test('Java 多维数组保留第二维，其他语法错误不计分', () => {
  const measure = (size) =>
    analyzeLocal(
      'class Solution { static long valleyBells(int[] a){ int[][] next = new int[a.length][' +
        size +
        ']; return 1; } }',
      'java',
    )
  assert.equal(measure('5').P01.tokens, measure('').P01.tokens + 1)
  assert.equal(measure('m').P01.tokens, measure('5').P01.tokens)
  assert.ok(measure('+').reason)
})

test('本地语言参考解按题提供简洁度基准', async () => {
  for (const [lang, ext] of [
    ['java', 'java'],
    ['python', 'py'],
  ]) {
    const code = await readFile('tests/参考示例.' + ext, 'utf8')
    const metrics = analyzeLocal(code, lang)
    for (const p of problems) assert.ok(metrics[p.id]?.units > 0, lang + ' ' + p.id + ' ' + metrics.reason)
  }
})

test('本机语言识别、代码块与所有非空选题组合', async () => {
  const { detect, extract, promptFor, signatureFor } = await import('../src/problems.js')
  for (const [lang, ext] of [
    ['python', 'py'],
    ['java', 'java'],
  ]) {
    const code = await readFile('tests/参考示例.' + ext, 'utf8')
    const answer = extract('答案\n```' + lang + '\n' + code + '\n```', lang)
    assert.deepEqual(
      detect(answer, lang),
      problems.map((p) => p.id),
    )
    for (let mask = 1; mask < 1 << problems.length; mask++) {
      const list = problems.filter((_, i) => mask & (1 << i))
      const prompt = promptFor(list, lang)
      assert.match(prompt, /峰值常驻内存/)
      assert.doesNotMatch(prompt, /WebAssembly|C\+\+17|QuickJS/)
      for (const p of problems) assert.equal(prompt.includes(signatureFor(p, lang)), list.includes(p))
    }
  }
})
