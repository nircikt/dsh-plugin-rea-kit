# fanximing111/Reverse-Engineering-Assistant-Prompt

- 链接：https://github.com/fanximing111/Reverse-Engineering-Assistant-Prompt
- ★ Stars：1 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2026-10-30
- 一句话定位：一份可直接投产的逆向工程系统提示词，把通用 LLM 变成专业的二进制分析助手，覆盖 PE/ELF、Ghidra、IDA、x64dbg、Frida、angr 与 CTF。

## 核心能力
- 结构化的系统提示词，规定分析思路、工具选择与输出格式
- 覆盖 PE/ELF 静态分析、动态调试、符号执行与 CTF 题型
- 针对 Ghidra、IDA、x64dbg、Frida、angr 分别给出使用策略
- 可直接粘进任意支持 system prompt 的客户端，无需写代码
- Python 仓库形式附带使用示例

## 适用场景
- 用通用大模型做逆向时输出太散，需要一套稳定的行为规范
- 给团队统一 AI 辅助逆向的提问与输出标准
- 作为自研逆向智能体的提示词基线

## 使用入口
```bash
$ python tools/bin_info.py C:\Windows\System32\notepad.exe
==============================================================
PE32+ (64-bit)
==============================================================
Machine      : x86-64 (0x8664)
EntryPoint   : 0x1400019C0 (RVA 0x19C0)
Subsystem    : WINDOWS_GUI
Sections     : 8   DataDirectories: 16
  .text  0x00001000  ...  X
  .rdata 0x00029000  ...  R
Imports:
  USER32.dll: PostQuitMessage, BeginPaint, EndPaint, ...
```
