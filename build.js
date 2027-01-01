import { detectivePapers } from './src/detective.js'
import { mathPapers } from './src/math.js'
import { logicPrompt, logicVersion, logicTitle } from './src/logic.js'
import { factPrompt, factVersion, factTitle } from './src/facts.js'
import { dataPrompt, dataTitle, dataVersion } from './src/analysis.js'
import { brandPatterns } from './src/brands.js'
import { planPrompt } from './src/planning.js'
import { analyze } from './src/complexity.js'
import { refs } from './src/cases.js'
import { createToolchain } from '@live-codes/clang-wasm/toolchain'
import { compile } from './src/cpp.js'
import { problems, promptFor } from './src/problems.js'
import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const read = (p) => readFile(p, 'utf8')
const bundle = async (entry, opts = {}) =>
  (
    await build({
      entryPoints: [entry],
      bundle: true,
      write: false,
      minify: true,
      target: 'es2022',
      loader: { '.wasm': 'binary' },
      ...opts,
    })
  ).outputFiles[0].text
const cppSource = await read('tests/参考示例.cpp')
const worker = await bundle('src/worker.js', {
  define: { JS_REFERENCE: JSON.stringify(Object.values(refs).join('\n')) },
})
const tool = await createToolchain()
const { bytes, diagnostic } = await compile(
  tool,
  cppSource,
  problems.map((p) => p.id),
)
tool.dispose()
if (!bytes) throw Error(diagnostic)
const assets = {}
for (const path of [
  'runtime-manifest.v1.json',
  'bin/clang.wasm.gz',
  'bin/lld.wasm.gz',
  'bin/memfs.wasm.gz',
  'bin/sysroot.tar.gz',
]) {
  assets[path] = (await readFile('node_modules/@live-codes/clang-wasm/assets/' + path)).toString('base64')
}
const brands = {}
for (const icon of Object.keys(brandPatterns)) {
  brands[icon] = await read('node_modules/@lobehub/icons-static-svg/icons/' + icon + '.svg')
}
const app = await bundle('src/app.js', {
  define: {
    CPP_METRICS: JSON.stringify(analyze(cppSource, 'cpp')),
    OPTIMIZED: JSON.stringify(await read('tests/精简示例.cpp')),
    CPP_SAMPLE: JSON.stringify(await read('tests/偏差示例.cpp')),
    PYTHON_SAMPLE: JSON.stringify(await read('tests/偏差示例.py')),
    JAVA_SAMPLE: JSON.stringify(await read('tests/偏差示例.java')),
    RUNNER: JSON.stringify(await bundle('src/cpp-runner.js')),
    COMPILER: JSON.stringify(await bundle('src/cpp-compiler.js')),
    REFERENCE: JSON.stringify(Buffer.from(bytes).toString('base64')),
    SAMPLE: JSON.stringify(await read('tests/偏差示例.md')),
    WORKER_SOURCE: JSON.stringify(worker),
    BRANDS: JSON.stringify(brands),
  },
})
const licenses = await Promise.all(
  [
    ...['common', 'cpp', 'lr', 'highlight', 'javascript'].map((name) => '@lezer/' + name + '/LICENSE'),
    '@bjorn3/browser_wasi_shim/LICENSE-MIT',
    'lucide/LICENSE',
    'quickjs-wasi/LICENSE',
    'fflate/LICENSE',
    '@wasm-idle/core/LICENSE.txt',
    '@live-codes/clang-wasm/LICENSE',
    '@live-codes/clang-wasm/THIRD-PARTY-NOTICES.md',
    '@wasm-idle/llvm-core/LICENSE.txt',
    '@wasm-idle/llvm-core/LICENSE.llvm.txt',
    '@wasm-idle/llvm-core/LICENSE.emscripten.txt',
  ].map((p) => read('node_modules/' + p)),
)
await mkdir('dist', { recursive: true })
const html = `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>CodeBench · 编程评测台</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ctext y='26' font-size='28'%3E👾%3C/text%3E%3C/svg%3E">
<style>${await read('src/style.css')}</style>
<body><header></header><main></main><dialog></dialog><div id="toast" role="status"></div>
<script id="clang" type="application/json">${JSON.stringify(assets)}</script>
<script>${app.replaceAll(/<\/script/gi, '<\\/script')}</script>
<!-- ${await read('LICENSE')}
${licenses.join('\n').replaceAll('-->', '-- >')}\nModel icons © 2023 LobeHub, MIT.\n${licenses[1].slice(licenses[1].indexOf('Permission is hereby'))} --></body></html>`
await writeFile('dist/index.html', html)

await writeFile('dist/CodeBench-原创编程试卷.md', promptFor(problems))
await writeFile('dist/CodeBench-Python-原创编程试卷.md', promptFor(problems, 'python'))
await writeFile('dist/CodeBench-Java-原创编程试卷.md', promptFor(problems, 'java'))
for(const p of problems) await writeFile('dist/CodeBench-'+p.id+'-'+p.title+'.md',promptFor([p]))

await writeFile('dist/CodeBench-R01-v1-潮灯接驳站.md', planPrompt)

await writeFile('dist/CodeBench-' + dataVersion + '-' + dataTitle + '.md', dataPrompt)

await writeFile('dist/CodeBench-' + factVersion + '-' + factTitle + '.md', factPrompt)

await writeFile('dist/CodeBench-' + logicVersion + '-' + logicTitle + '.md', logicPrompt)

for (const { version, title, prompt } of [...Object.values(mathPapers), ...Object.values(detectivePapers)]) {
  await writeFile('dist/CodeBench-' + version + '-' + title + '.md', prompt)
}
