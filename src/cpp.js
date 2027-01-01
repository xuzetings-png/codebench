import { CLANG_DRIVER_DEFAULT_ARGS, compilerDiagnostics } from '@live-codes/clang-wasm/toolchain'
import { problems } from './problems.js'

const common =
  'algorithm array bitset cassert cctype climits cmath cstdint cstdio cstdlib cstring deque functional iomanip iostream limits map numeric queue set stack string tuple unordered_map unordered_set utility vector'
    .split(' ')
    .map((h) => '#include <' + h + '>')
    .join('\n')

export async function compile(tool, code, ids) {
  // Use libc++ headers for the common GCC umbrella include.
  const answer = code.replace(/^\s*#\s*include\s*[<"]bits\/stdc\+\+\.h[>"]/gm, common)
  const calls = problems
    .filter((p) => ids.includes(p.id))
    .map((p) => {
      const args = {
        P01: 'line',
        P02: 'line, param',
        P03: 'matrix, param',
        P04: 'line, param',
        P05: 'matrix, param',
        P06: 'matrix, param',
      }[p.id]
      return 'case ' + Number(p.id.slice(1)) + ': return ::' + p.fn + '(' + args + ');'
    })
  const source = `#include <vector>
#line 1 "answer.cpp"
${answer}
#line 1 "judge.cpp"
extern "C" void __wasm_call_ctors();
namespace cb_private {
int raw[50000];
std::vector<int> line;
std::vector<std::vector<int>> matrix;
__attribute__((export_name("buffer"))) int* buffer(int n){
  __wasm_call_ctors();
  if(n<=50000) return raw;
  line.resize(n);
  return line.data();
}
__attribute__((export_name("init"))) void init(int id, int n) {
  if(id == 3 || id == 5 || id == 6) {
    const int* data=n>50000 ? line.data() : raw;
    matrix.reserve(n/4);
    for (int i=0; i<n; i+=4) matrix.emplace_back(data+i, data+i+4);
  } else if(n<=50000) line.assign(raw, raw+n);
}
__attribute__((export_name("solve"))) long long solve(int id, int param){
  switch(id){${calls.join('\n')} default:__builtin_trap();}
}
}
int main(){return 0;}`
  const { error, raw, result } = await tool.captureCompilerOutput(() =>
    tool.runtime.compileArtifact(source, {
      language: 'CPP',
      fileName: 'main.cpp',
      maxWasmMemoryBytes: 64 * 1024 ** 2,
      compileArgs: [
        ...CLANG_DRIVER_DEFAULT_ARGS,
        '-std=c++17',
        '-O2',
        '-fno-finite-loops',
        '-Werror=return-type',
      ],
    }),
  )
  if (error)
    return { diagnostic: (compilerDiagnostics(raw).join('\n') || error.message || '编译失败').slice(0, 1400) }
  return { bytes: result.bytes }
}
