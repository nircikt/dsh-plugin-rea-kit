# LaurieWired/GhidraMCP

- 链接：https://github.com/LaurieWired/GhidraMCP
- ★ Stars：12,059 ｜ 语言：Java ｜ 许可证：Apache-2.0 ｜ 最近推送：2026-10-10
- 一句话定位：给 Ghidra 装上 MCP 接口，让 LLM 能自己反编译、改名、列函数与导入导出，真正动手做逆向。

## 核心能力
- MCP 服务器 + Ghidra 插件双件套，把 Ghidra 核心能力暴露成工具
- 支持反编译函数、列出方法与类、查看导入导出表
- 可让模型自动重命名方法与数据，并把结果写回 Ghidra
- 支持 headless 模式，无需开 GUI 也能分析二进制
- 提供 uvx 一行启动与 Claude Code 注册方式

## 适用场景
- 已装 Ghidra，想让 Claude Code 或 VS Code 里的智能体直接操作它
- 批量分析样本时希望无界面跑完反编译与命名
- 做 AI 辅助逆向的教学演示，需要最简接入路径

## 使用入口
```bash
# 前置：Ghidra 12.1.4 + uv（或 Python 3.10+）
pip install git+https://github.com/LaurieWired/GhidraMCP

# 在 Ghidra 里启动插件后，用 uvx 起 MCP 服务
uvx --from git+https://github.com/LaurieWired/GhidraMCP ghidra-mcp \
  --transport streamable-http --mcp-host 127.0.0.1 --mcp-port 8081 \
  --ghidra-server http://127.0.0.1:8080/

# Claude Code 一行注册
claude mcp add ghidra -- uvx --from git+https://github.com/LaurieWired/GhidraMCP ghidra-mcp --ghidra-server http://127.0.0.1:8080/

# 无 GUI 的 headless 分析
uvx --python 3.13 --from "ghidra-mcp[headless] @ git+https://github.com/LaurieWired/GhidraMCP" ghidra-mcp --headless --binary /path/to/target
```
