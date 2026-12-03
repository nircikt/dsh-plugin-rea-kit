# hugsy/gef

- 链接：https://github.com/hugsy/gef
- ★ Stars：8,452 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2026-11-26
- 一句话定位：给 GDB 装上现代调试体验：内存视图、堆分析、ROP 辅助，Linux 上做漏洞利用与逆向的常用增强套件。

## 核心能力
- 丰富的内存与寄存器视图，支持实时监视与上下文自动展示
- 堆分析能力（heap 相关命令）可追踪 chunk 与分配状态
- 内置 ROP gadget 搜索、反汇编与指令仿真辅助
- 提供 Python API，可编写自定义命令与脚本
- 也支持与 IDA、Binary Ninja 等工具联动

## 适用场景
- 做 pwn 题或真实漏洞利用开发，需要比原生 GDB 更强的现场信息
- 分析堆漏洞时想直接看 chunk 布局
- 多架构（MIPS/PPC/SPARC）调试时找统一体验

## 使用入口
见仓库 README
