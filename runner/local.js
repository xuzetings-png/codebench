import { spawn, execFile, execFileSync } from 'node:child_process'
import { realpath, mkdtemp, writeFile, readFile, rm, copyFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { cases } from '../src/cases.js'
import { score } from '../src/score.js'
import { analyzeLocal } from '../src/local-metrics.js'

const here = dirname(fileURLToPath(import.meta.url))
const profile = join(here, 'mac.sb')
async function runtime(java) {
  if (process.platform !== 'darwin' || !existsSync('/usr/bin/sandbox-exec'))
    throw Error('本机评测需要 macOS sandbox-exec。')
  if (java) {
    const homes = [
      process.env.JAVA_HOME,
      ...['/opt/homebrew/opt', '/usr/local/opt'].flatMap((root) =>
        ['openjdk@25', 'openjdk@21', 'openjdk@17', 'openjdk'].map((j) => join(root, j)),
      ),
    ]
    let home = homes.find((h) => h && existsSync(join(h, 'bin/javac')))
    if (!home)
      try {
        home = execFileSync('/usr/libexec/java_home', ['-v', '17+'], {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'ignore'],
        }).trim()
      } catch {}
    if (!home) throw Error('请安装 JDK 17 或更高版本，设置 JAVA_HOME 后重启。')
    const bin = await realpath(join(home, 'bin/java'))
    return { bin, root: dirname(dirname(bin)), compiler: await realpath(join(home, 'bin/javac')) }
  }
  try {
    const [root, exe] = JSON.parse(
      execFileSync(
        process.env.PYTHON3 || 'python3',
        ['-I', '-S', '-c', 'import json,sys; print(json.dumps([sys.base_prefix,sys.executable]))'],
        { encoding: 'utf8' },
      ),
    )
    const app = join(root, 'Resources/Python.app/Contents/MacOS/Python')
    return { bin: await realpath(existsSync(app) ? app : exe), root: await realpath(root) }
  } catch {
    throw Error('请安装 Python 3.9+ 或设置 PYTHON3 指向解释器。')
  }
}

// The parent owns the deadline, output budget and process group. Only javac can write files.
function run(env, cwd, args, input, signal, build = false) {
  const bin = build ? env.compiler : env.bin
  const opts = ['BIN=' + bin, 'RUNTIME=' + env.root, 'WORK=' + cwd, 'BUILD=' + (build ? 'yes' : 'no')]
  signal.throwIfAborted()
  return new Promise((resolve, reject) => {
    const child = spawn(
      '/usr/bin/time',
      ['-l', '/usr/bin/sandbox-exec', ...opts.flatMap((v) => ['-D', v]), '-f', profile, bin, ...args],
      {
        cwd,
        detached: true,
        env: { HOME: cwd, TMPDIR: cwd, PATH: '/usr/bin:/bin', LANG: 'en_US.UTF-8', LC_ALL: 'en_US.UTF-8' },
      },
    )
    let output = '',
      err = '',
      failure = '',
      timer,
      lines = 0,
      checking = false
    function stop(reason) {
      if (failure) return
      failure = reason
      try {
        process.kill(-child.pid, 'SIGKILL')
      } catch {}
    }
    const cancel = () => stop('已取消评测')
    signal.addEventListener('abort', cancel, { once: true })
    const deadline = setTimeout(() => stop('超时'), 15000)
    // /usr/bin/time and its child share this process group.
    const monitor = setInterval(() => {
      if (checking || build || failure) return
      checking = true
      execFile('/bin/ps', ['-axo', 'pgid=,rss='], (error, data) => {
        checking = false
        if (
          !error &&
          data.split('\n').some((line) => {
            const [group, kb] = line.trim().split(/\s+/)
            return +group === child.pid && +kb > 524288
          })
        )
          stop('内存超限')
      })
    }, 150)
    function reset() {
      clearTimeout(timer)
      if (!build) timer = setTimeout(() => stop('超时'), 2200)
    }
    reset()
    child.on('error', reject)
    child.stdin.on('error', () => {})
    child.stdin.end(input)
    child.stdout.on('data', (buf) => {
      output += buf
      if (output.length > 16384) return stop('输出过多')
      const count = output.split('\n').length - 1
      if (count > lines) {
        lines = count
        reset()
      }
    })
    child.stderr.on('data', (buf) => {
      err += buf
      if (err.length > 32768) stop('错误输出过多')
    })
    child.on('close', (status) => {
      clearTimeout(deadline)
      clearTimeout(timer)
      clearInterval(monitor)
      signal.removeEventListener('abort', cancel)
      const peakBytes = Number(err.match(/(\d+)\s+maximum resident set size/)?.[1])
      if (peakBytes > 512 * 1024 ** 2 && !build) failure = '内存超限'
      const diagnostic =
        failure || (status !== 0 ? err.split(/\s+\d+\.\d+ real/)[0].slice(0, 1500) || '进程异常退出' : '')
      resolve({ output: output.trim().split('\n'), peakBytes, diagnostic })
    })
  })
}

async function execute(env, code, p, input, signal) {
  const dir = await realpath(await mkdtemp(join(tmpdir(), 'codebench-')))
  try {
    if (!env.compiler) {
      await writeFile(join(dir, 'answer.py'), code)
      await copyFile(join(here, 'driver.py'), join(dir, 'driver.py'))
      return await run(env, dir, ['-I', '-B', '-S', 'driver.py', p.fn], input, signal)
    }
    const matrix = p.matrix
    const param = p.params.includes(',')
    const read = 'Integer.parseInt(tokens.nextToken())'
    const driver = (await readFile(join(here, 'Driver.java'), 'utf8'))
      .replace(
        'INPUT',
        (matrix
          ? `int[][] a=new int[n][4];for(int[] row:a)for(int i=0;i<4;i++)row[i]=${read};`
          : `int[] a=new int[n];for(int i=0;i<n;i++)a[i]=${read};`) + (param ? `int b=${read};` : ''),
      )
      .replace('CALL', p.fn + (param ? '(a,b)' : '(a)'))
    await writeFile(join(dir, 'Solution.java'), code)
    await writeFile(join(dir, 'Driver.java'), driver)
    const compiled = await run(
      env,
      dir,
      ['-J-Xmx256m', '-proc:none', '--release', '17', '-encoding', 'UTF-8', 'Solution.java', 'Driver.java'],
      '',
      signal,
      true,
    )
    if (compiled.diagnostic) return { ...compiled, output: [] }
    return await run(env, dir, ['-Xmx256m', '-XX:-UsePerfData', '-cp', '.', 'Driver'], input, signal)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

function evaluate(result, tests) {
  let index = 0
  return tests.map(({ args, expected, ...row }) => {
    const times = []
    for (let i = 0; i < (row.group === 2 ? 3 : 1); i++) {
      const line = result.output[index++] || ''
      const match = /^(-?\d+) (\d+)$/.exec(line)
      if (!match) {
        row.error ||= line.startsWith('error ')
          ? line.slice(6, 86)
          : result.diagnostic?.includes('超时')
            ? '超时'
            : '运行失败'
        continue
      }
      const ms = Number(match[2]) / 1e6
      times.push(ms)
      if (!row.error) {
        row.actual = Number(match[1])
        if (ms > 2000) row.error = '超时'
        else if (row.actual !== expected) row.error = '答案错误'
      }
    }
    row.ms = times.sort((a, b) => a - b)[Math.floor(times.length / 2)] ?? 0
    if (row.group === 2) row.peakBytes = result.peakBytes || null
    return { ...row, expected, ok: !row.error }
  })
}
export async function judgeNative(language, code, p, signal) {
  const java = language === 'java'
  const env = await runtime(java)
  const tests = cases(p.id)
  const input = tests
    .map(({ args, group }) =>
      ((java ? args[0].length + ',' : '') + JSON.stringify(args) + '\n').repeat(group === 2 ? 3 : 1),
    )
    .join('')
  const result = await execute(env, code, p, input, signal)
  const rows = evaluate(result, tests)
  if (result.diagnostic && rows.every((r) => r.ok))
    Object.assign(rows.at(-1), { ok: false, error: '进程异常' })
  const metrics = analyzeLocal(code, language)
  const reference = await readFile(join(here, '../tests/参考示例.' + (java ? 'java' : 'py')), 'utf8')
  if (rows.every((r) => r.ok)) {
    const ref = await execute(env, reference, p, input, signal)
    const expected = evaluate(ref, tests)
    if (ref.diagnostic || expected.some((r) => !r.ok))
      throw Error('本机参考解运行失败，请关闭高负载程序后重试。' + (ref.diagnostic || ''))
    rows.forEach((r, i) => {
      if (r.group === 2) {
        r.baseline = expected[i].ms
        r.referenceBytes = ref.peakBytes
      }
    })
  }
  return {
    ...score(p, rows, {
      measured: metrics[p.id],
      reference: analyzeLocal(reference, language)[p.id],
      reason: metrics.reason,
    }),
    diagnostic: result.diagnostic,
  }
}
