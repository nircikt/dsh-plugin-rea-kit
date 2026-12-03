# miscusi-peek/cheatengine-mcp-bridge

- 链接：https://github.com/miscusi-peek/cheatengine-mcp-bridge
- ★ Stars：1,863 ｜ 语言：Lua ｜ 许可证：MIT ｜ 最近推送：2026-08-14
- 一句话定位：把 Cheat Engine 直接接到 AI 智能体上：用自然语言做指针扫描、内存分析与逆向，省掉手动点界面的功夫。

## 核心能力
- 通过 MCP 把 Cheat Engine 的内存扫描与指针扫描能力暴露给智能体
- 支持用自然语言驱动内存分析流程，边聊边改数值
- Lua 侧实现 CE 插件桥接，Python 侧提供 MCP 服务
- 面向游戏研究与 CTF 内存题，配套调试器操作
- 支持自动化重复性的扫描与验证步骤

## 适用场景
- 做单机游戏修改或内存题，想用对话方式快速定位数值
- 把 Cheat Engine 的分析流程自动化，减少手工点击
- 研究 AI 在内存分析类任务上的表现

## 使用入口
```bash
pip install -r MCP_Server/requirements.txt
```
