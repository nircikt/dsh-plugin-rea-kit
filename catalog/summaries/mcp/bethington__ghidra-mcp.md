# bethington/ghidra-mcp

- 链接：https://github.com/bethington/ghidra-mcp
- ★ Stars：6,374 ｜ 语言：Java ｜ 许可证：Apache-2.0 ｜ 最近推送：2026-11-27
- 一句话定位：工程化程度最高的 Ghidra MCP 集成：200 多个工具、GUI 插件与 headless 服务双形态，还带约定校验、批量操作和 Docker 部署。

## 核心能力
- 219 个 MCP 工具覆盖核心逆向、P-code 仿真、实时调试器接入与数据流分析
- 两种形态：Ghidra GUI 插件 + 独立 headless 服务，按场景切换
- 懒惰式工具加载与约定强制（convention enforcement），控制模型上下文成本
- 支持批量操作与 Ghidra Server 集成，适合团队与流水线
- 提供 Docker 部署与 release 预编译 wheel，无需克隆源码

## 适用场景
- 要把 Ghidra 深度接入 AI 工作流，需要比基础版更全的工具面
- 分析流水线需要 headless 跑批，且要能容器化部署
- 多人共用 Ghidra Server，希望统一 AI 分析规范

## 使用入口
```bash
# 直接装官方 release 的 wheel，不用克隆、不用编译
uv tool install https://github.com/bethington/ghidra-mcp/releases/download/v7.1.0/ghidra_mcp_bridge-7.1.0-py3-none-any.whl

# MCP 客户端里注册
{ "mcpServers": { "ghidra-mcp": { "command": "/home/<you>/.local/bin/bridge-mcp-ghidra" } } }
```
