# vmoranv/jshookmcp

- 链接：https://github.com/vmoranv/jshookmcp
- ★ Stars：2,132 ｜ 语言：TypeScript ｜ 许可证：AGPL-3.0 ｜ 最近推送：2026-11-26
- 一句话定位：为 AI 智能体设计的前端逆向工作台：一个 MCP 服务器里塞了 36 个域、735 个工具，用「先搜索后调用」的方式把整个攻击面握在手里又不撑爆上下文。

## 核心能力
- 36 个自发现能力域、735 个工具，覆盖 Hook 页面、抓网络、反混淆 bundle、反汇编 WASM、插桩进程
- 搜索优先的元工具（search-first meta-tool），按需拉取工具 schema，控制 token 成本
- 按 profile 渐进升级能力集，任务变大时再放开更重的工具
- 运行时恢复能力，页面崩溃或会话断开后仍能续上分析
- 支持 CDP 附加到已有浏览器、反检测预设、CAPTCHA 求解与协议拦截

## 适用场景
- 要对复杂前端做深度逆向（JS 混淆、WASM、加密参数），手工调试成本太高
- 多个智能体需要共享同一个守护进程与浏览器状态
- 做 Web 安全分析，需要网络、源码、运行时三面联动

## 使用入口
```bash
# 通过 npx 启动 MCP 服务（Windows 上若找不到 npx 请用 npx.cmd 绝对路径）
npx jshookmcp

# 把 MCP 客户端指向该服务，再按 profile 逐步放开能力集
```
