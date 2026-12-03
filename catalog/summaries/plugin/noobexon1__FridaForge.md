# noobexon1/FridaForge

- 链接：https://github.com/noobexon1/FridaForge
- ★ Stars：10 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2026-10-22
- 一句话定位：在 IDA、Binary Ninja 或 Ghidra 里选中函数，直接生成可用的 Frida Hook 片段，省掉手写插桩脚本。

## 核心能力
- 三平台插件同源：IDA、Binary Ninja、Ghidra 均可安装
- 从反汇编上下文自动生成 Frida Hook 代码骨架
- 支持按函数签名与参数类型生成对应的 onEnter/onLeave 逻辑
- 生成结果为可直接运行的 JS 片段，便于二次编辑

## 适用场景
- 看中某个 native 函数想立刻 Hook 验证行为
- 批量给一组函数生成 Hook 模板
- 不熟 Frida 语法但需要快速插桩

## 使用入口
见仓库 README
