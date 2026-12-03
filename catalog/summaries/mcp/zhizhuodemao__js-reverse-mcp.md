# zhizhuodemao/js-reverse-mcp

- 链接：https://github.com/zhizhuodemao/js-reverse-mcp
- ★ Stars：3,098 ｜ 语言：TypeScript ｜ 许可证：Apache-2.0 ｜ 最近推送：2026-09-03
- 一句话定位：AI-first 的 JS 逆向 MCP 服务器：有头 Chrome 调试、断点控制、网络与 WebSocket 分析，默认带反检测，让编码智能体像分析师一样持续调试网页脚本。

## 核心能力
- 24 个工具把脚本、断点、网络、WebSocket、浏览器状态与本地文件 I/O 重组成适合 AI 连续推理的接口
- 有头 Chrome 调试，可下断点、单步、求值，贴近人工分析体验
- 默认使用自行维护的 Patchright fork 做协议层 stealth，可选 CloakBrowser 源码级指纹伪装
- 网络与 WebSocket 流量分析，便于定位加密参数与签名逻辑
- 提供 npx 一行启动与 Claude Code / Codex / Cursor / VS Code Copilot 的注册方式

## 适用场景
- 分析站点前端加密（sign、token 生成）时需要断点调试与调用栈追踪
- 目标站点反爬较强，普通自动化工具直接被识别
- 把 JS 逆向过程交给智能体持续跟进而不是一次一问答

## 使用入口
```bash
# MCP 客户端配置
{ "mcpServers": { "js-reverse": { "command": "npx", "args": ["js-reverse-mcp"] } } }

# 或者按客户端一键注册
claude mcp add js-reverse npx js-reverse-mcp
codex mcp add js-reverse -- npx js-reverse-mcp
code --add-mcp '{"name":"js-reverse","command":"npx","args":["js-reverse-mcp"]}'

# 本地安装
git clone https://github.com/zhizhuodemao/js-reverse-mcp.git && cd js-reverse-mcp && npm install
```
