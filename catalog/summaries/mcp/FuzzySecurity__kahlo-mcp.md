# FuzzySecurity/kahlo-mcp

- 链接：https://github.com/FuzzySecurity/kahlo-mcp
- ★ Stars：141 ｜ 语言：TypeScript ｜ 许可证：未声明 ｜ 最近推送：2026-02-08
- 一句话定位：面向 Android 插桩的 Frida MCP 服务器，让 AI 能自主完成挂载、Hook 与运行时观测。

## 核心能力
- 以 MCP 服务器形式提供 Frida 的 Android 插桩能力，智能体可直接驱动
- 支持附加/启动目标进程、枚举模块与类、下发 Hook 脚本
- TypeScript 实现，便于与现有 Node 侧工具链集成
- 面向「AI 自主做 Android 动态分析」这一工作流设计

## 适用场景
- 想让 AI 自己完成一次 Android App 的 Hook 侦察
- 已有 MCP 客户端，希望把 Frida 接进去而不写胶水代码
- 做移动端安全研究时减少手工 attach 与脚本调试

## 使用入口
```bash
cd kahlo-mcp
npm install
npm run build
```
