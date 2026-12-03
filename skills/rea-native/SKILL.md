---
name: rea-native
description: 原生二进制（PE/ELF/Mach-O）逆向的具体走法：先静态定性，再定点反编译，最后用证据把「这段代码干了什么」钉死。含 REA 工具选择与常见坑。
whenToUse: 目标是 .exe/.dll/.so/.dylib/无扩展名二进制，或用户问「这个函数/这个功能怎么实现的」「为什么它要联网/写这个文件」。
---

# 原生二进制：从定性到定点

## 顺序（不要跳步）

1. **定性，不反编译**
   - `open_binary { path }` → 拿到格式、架构、节区、导入表、字符串规模。
   - 静态门类问题优先用静态检查回答：加固标志（PIE/NX/RELRO/CFG）、导入函数、DWARF 编译单元、依赖库。这些不依赖 Ghidra，快且稳。
2. **定位，不猜**
   - `list_strings` / `list_names` 找入口：错误文案、URL、注册表键、文件路径。
   - `list_procedures` 拿到函数清单；用字符串的交叉引用来缩小到几个候选函数。
3. **定点反编译**
   - 只对候选函数 `analyze_function`，不要整程序反编译（慢、且输出没人读得完）。
   - 需要看指令级细节时再用 `inspect_native_instruction`、`list_segments`。
4. **取证**
   - `get_evidence_bundle` 打包这次结论的依据，交付时附上。

## 工具对照

| 想干什么 | 工具 | 备注 |
|---|---|---|
| 打开/切换目标 | `open_binary` / `binary_session` / `close_binary` | 一次只开一个 target，换目标前先 close |
| 函数清单 | `list_procedures` | 大程序按名字/地址过滤，别一次拉全量 |
| 字符串 / 符号 | `list_strings` / `list_names` | 找交叉引用的起点 |
| 反编译一个函数 | `analyze_function` | 首次调用会拉起 provider，慢是正常的 |
| 指令级观察 | `inspect_native_instruction` | 用于确认调用约定、常量、跳转表 |
| 值追踪 | `trace_native_values` | 回答「这个参数从哪来」 |
| 交付证据 | `get_evidence_bundle` | 结论与依据一起给 |

## provider 选择

| provider | 平台 | 代价 |
|---|---|---|
| Ghidra | 全平台（Windows 支持较新） | 免费；首次启动慢；版本需与 REA 约定一致 |
| Hopper | 仅 macOS | 商业授权；REA 会自己拉起 |
| IDA | 需自备 license 与 `REA_IDA_MCP_CONFIG` | REA 从不启动 IDA，要你先开 |
| Kuna | 需自备 | 见上游 kuna-provider 文档 |

没有 provider 时：**不要假装有**。明确告诉用户「当前只能给静态结论」，并把能给的静态证据给全。

## 证据纪律

- 伪代码不是源码。写结论时用「根据反编译结果，函数 X 在 Y 条件下调用 Z」这种句式，不要写「源码里是……」。
- 每个行为断言至少两个独立证据：字符串 + 调用点；导入函数 + 参数常量；伪代码 + 动态观察。
- 优化（内联、重排）、符号剥离、加壳、VM 保护都会让输出更差——遇到时先说清楚，再决定是否转动态分析。

## 常见坑

| 现象 | 真身 | 处理 |
|---|---|---|
| `analyze_function` 超时 | Ghidra 冷启动 + 大二进制 | 先 `list_procedures` 缩小范围；调 `REA_GHIDRA_STARTUP_TIMEOUT_MS` |
| 函数名全是 `FUN_xxx` | 符号被剥离 | 用字符串交叉引用重建语义，别指望自动还原名字 |
| 反编译结果与行为不一致 | 目标被加壳/自修改 | 转动态：x64dbg / Frida，或先脱壳 |
| 16 位 DOS 目标 | 需要特定 loader | 见上游 `providers/ghidra-dos` |
