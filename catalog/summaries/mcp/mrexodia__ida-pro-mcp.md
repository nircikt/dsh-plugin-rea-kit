# mrexodia/ida-pro-mcp

- 链接：https://github.com/mrexodia/ida-pro-mcp
- ★ Stars：13,594 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2026-11-12
- 一句话定位：把 IDA Pro 通过 MCP 接给大模型，让 AI 在真实反汇编环境里读代码、改名字、写注释，实现「vibe reversing」。

## 核心能力
- MCP 服务器 + IDA 插件，模型可直接调用 IDA 的能力
- 支持读取反汇编与伪代码、查询交叉引用、重命名与加注释
- 提供 Claude Code、Codex、Kimi Code 与 GUI 多种安装方式
- 支持 headless 与多种传输方式，可接 idalib 无人值守运行
- 附带提升 LLM 准确率的提示词工程建议

## 适用场景
- 已在用 IDA Pro，想让 Claude Code 直接接手分析任务
- 给模型提供真实反汇编上下文，避免它凭空编造
- 批量分析时用 headless 模式跑流水线

## 使用入口
```bash
# 前置：Python 3.11+、IDA Pro（用 idapyswitch 切到最新 Python）
pip install https://github.com/mrexodia/ida-pro-mcp/archive/refs/heads/main.zip
ida-pro-mcp --install

# Claude Code / Codex 插件方式
claude plugin install ida-pro-mcp@mrexodia
codex plugin add ida-pro-mcp@mrexodia

# headless 前需激活 idalib
uv run "C:\Program Files\IDA Professional 9.3\idalib\python\py-activate-idalib.py"
```
