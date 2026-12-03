# cyberkaida/reverse-engineering-assistant

- 链接：https://github.com/cyberkaida/reverse-engineering-assistant
- ★ Stars：980 ｜ 语言：Java ｜ 许可证：Apache-2.0 ｜ 最近推送：2026-11-23
- 一句话定位：ReVa：以 Ghidra 扩展形式提供的 MCP 服务器，用「小工具 + 工具驱动」的思路对抗上下文腐化，撑得起长时间逆向任务。

## 核心能力
- 作为 Ghidra 扩展安装，直接复用 Ghidra 的分析结果与数据库
- 坚持小颗粒度工具设计，让 LLM 按需组合而不是一次塞入大段上下文
- 专门针对 context rot 问题优化，支持长时程、多轮次的分析会话
- 提供 Assistant 与 Headless 两种模式，并有 PyGhidra 集成路径
- 与 Claude Code、VSCode 等客户端均有接入说明

## 适用场景
- 做需要几十轮交互的大型二进制分析，普通 MCP 很快把上下文撑爆
- 已在 Ghidra 里建好工程，想就地接入 AI 而不另起进程
- 需要无界面批量分析（headless）

## 使用入口
```bash
# 前置：Ghidra（新版需 Java 21），下载与自家 Ghidra 版本严格对应的 release
# 1. 将扩展装入 Ghidra 并启用 ReVa 插件
# 2. 按 README 的 Assistant Mode / Headless Mode 章节把 Claude Code 或 VSCode 指向该服务
```
