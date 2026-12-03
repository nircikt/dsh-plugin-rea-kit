# bootleg/ret-sync

- 链接：https://github.com/bootleg/ret-sync
- ★ Stars：2,418 ｜ 语言：C ｜ 许可证：GPL-3.0 ｜ 最近推送：2026-02-15
- 一句话定位：把动态调试器与静态反汇编器连起来：在 x64dbg、WinDbg、GDB、LLDB、OllyDbg2 里单步，IDA、Ghidra、Binary Ninja 里同步高亮同一处代码。

## 核心能力
- 调试器与反汇编器双向同步：断点、单步、当前指令位置实时对应
- 覆盖主流组合：x64dbg / WinDbg / GDB / LLDB / OllyDbg2 对 IDA、Ghidra、Binary Ninja
- 支持在静态界面里做注释、改名并在调试过程中保持上下文
- 插件形态，各端独立安装，C 实现，开销小
- 适合长时程动态分析，不必在两个窗口间反复对地址

## 适用场景
- 分析样本时一边动态跟踪一边看静态结构，省掉手动找地址
- 做漏洞利用开发，需要在调试器里逐步验证静态推断
- 多工具协同的逆向流程中减少窗口切换成本

## 使用入口
见仓库 README
