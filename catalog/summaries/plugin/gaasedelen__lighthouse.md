# gaasedelen/lighthouse

- 链接：https://github.com/gaasedelen/lighthouse
- ★ Stars：2,617 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2026-02-14
- 一句话定位：逆向工程师的代码覆盖率浏览器：把 fuzzing 或测试跑出来的覆盖数据贴回反汇编视图，一眼看出哪些分支没被走到。

## 核心能力
- 支持 IDA 与 Binary Ninja 双平台，加载覆盖数据后按命中率着色
- 兼容多种覆盖率格式（如 drcov），可直接接 AFL/libFuzzer 等工具的产物
- 覆盖率与反汇编/伪代码联动，便于定向补测
- IDAPython 实现，接口清晰，方便二次开发

## 适用场景
- 跑完一轮 fuzzing 想知道还有哪些代码没覆盖到
- 验证测试用例是否真的触达了关键分支
- 分析恶意样本时确认某段代码在样本运行中是否被执行

## 使用入口
见仓库 README
