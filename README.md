# CodeBench

用同一份试卷横向比较不同 AI 的编程表现。选题导出 Markdown，把试卷发给模型，再把返回的代码交给浏览器。CodeBench 会逐题运行用例，列出错误、耗时、内存和简洁度奖励，支持导出 CSV。

默认使用 **C++17**，也支持 JavaScript。两种语言分别排名。编译与评测在本机浏览器中完成，无需模型 API Key 或评测服务器。

![CodeBench 评测台，展示三道原创试题和模拟排行榜](docs/preview.png)

## 第一次运行

准备好 Git、Node.js 22 或更高版本、npm 和桌面版 Chrome。公开仓库可以直接克隆，首次安装需要联网。

```sh
git clone https://github.com/xuzetings-png/codebench.git
cd codebench
npm ci
npm run build
npm start
```

打开 [本地评测台](http://127.0.0.1:4179)。构建后也能直接打开 `dist/index.html` 离线使用。这个单文件包含编译器，大小约 39 MiB。

1. **先试跑一次。** 点击「上传答案」，选择 [参考示例.cpp](tests/参考示例.cpp)。三题应通过 72 个用例。再试 [偏差示例.cpp](tests/偏差示例.cpp) 查看失败用例。首页的「示例数据」是模拟成绩。
2. **向模型出题。** 勾选需要的题目，留空会导出全部。把导出的 Markdown 原样发给模型，里面包含题面、示例、函数签名、回答格式和计分规则。
3. **比较结果。** 上传或粘贴模型回答，使用能区分模型版本和轮次的名称。同名模型按每题最新成绩汇总，未提交的题计零分。历史记录保存在当前浏览器中，换设备前可导出 CSV。

## 分数怎么算

三道原创试题「谷底双铃」「沙海双印」「星塔余辉」的基准分依次为 500、1000、1500。每题含 12 个常规用例、8 个边界用例和 4 个压力用例。

| 维度 | 计分规则 |
| --- | --- |
| 正确性 | 基准分 × 75% × 全部用例通过率 |
| 边界表现 | 基准分 × 15% × 边界用例通过率 |
| 速度 | 全对后，和同语言参考解同速得 10%。慢到 5 倍时线性降至 0。耗时每减半额外加 10%，按对数连续计分，**奖励不封顶** |
| 内存 | 全对后，基准分 × 10% × 峰值内存节省比例 |
| 简洁度 | 全对后，基准分 × 5% × 代码量节省比例 |

例如，1000 分的题全部通过、耗时减半、内存节省 30%、代码量减少 20%，得分为 **1140**（1000 + 100 + 30 + 10）。内存和简洁度只奖励节省的部分。可查看[计分实现](src/score.js)和[代码量计算](src/complexity.js)。

- 速度取四个压力用例各自三轮耗时的中位数，再求和比较。编译和生成答案的时间不计分。建议在同一设备、浏览器和负载下重复测量。
- 内存取 WebAssembly 实例的线性内存峰值，包含运行时开销。简洁度按有效词元和控制结构嵌套计算，空白、注释、变量名长度不影响分数。这两项都是近似指标。
- 提交的是函数代码。C++ 使用 Clang 和 WebAssembly，JavaScript 使用 QuickJS。请遵循导出文件中的接口和资源限制。

## 题库与开发

本项目只维护一套题库。[完整题面](src/problems.js)、[参考解](tests/参考示例.cpp)和[用例生成器](src/cases.js)随源码公开。导出给模型的试卷不附参考解和判题用例。由于模型可能接触过公开内容，解读分数时请考虑这一点。

- 在 [src/problems.js](src/problems.js) 维护题面、签名和导出提示词，在 [src/cases.js](src/cases.js) 维护用例和 JavaScript 参考解。
- C++ 参考解位于 [tests/参考示例.cpp](tests/参考示例.cpp)。改动输入类型或题目数量时，还要同步调整 [C++ 适配层](src/cpp.js)、[输入处理](src/cpp-judge.js)、[界面](src/app.js)和测试。当前版本固定三个题位。
- 修改后重新构建。浏览器测试使用本机安装的 Chrome，在离线模式下打开构建产物。

```sh
npm test
npm run build
npm run test:browser
```

## 许可证

项目代码采用 [MIT 许可证](LICENSE)。构建使用 [Clang WASM](https://www.npmjs.com/package/@live-codes/clang-wasm)、[QuickJS WASI](https://www.npmjs.com/package/quickjs-wasi)、[Lezer](https://lezer.codemirror.net/)、[Lucide](https://lucide.dev/) 和 [Lobe Icons](https://github.com/lobehub/lobe-icons) 等依赖。第三方组件沿用各自的许可，构建脚本在 HTML 中附带相关声明。
