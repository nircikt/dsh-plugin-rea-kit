# morluto/rea

- 链接：https://github.com/morluto/rea
- ★ Stars：479,823 ｜ 语言：TypeScript ｜ 许可证：MIT ｜ 最近推送：2026-11-27
- 一句话定位：REA（Reverse Engineer Anything）：一个 MCP 服务加 CLI，让智能体从应用行为一路逆向到原生二进制，看清任意软件到底怎么工作。

## 核心能力
- 单一 MCP 服务覆盖应用层行为与原生二进制两层分析
- 既可接智能体（MCP），也可在终端直接用 CLI 跑分析任务
- 针对不同目标提供专门命令（如 JS 应用分析），输出结构化 JSON
- TypeScript 实现，提供 npm 全局安装与 npx 临时运行两种方式
- 配套多语言文档与案例展示，更新活跃

## 适用场景
- 想让智能体独立完成「看行为 → 挖实现」的完整逆向
- 需要在命令行里快速对一个程序做结构化分析并接进流水线
- 作为 REA 生态的官方入口，评估其能力边界

## 使用入口
```bash
# 安装并配置智能体（MCP）
npx rea-agents setup

# 或全局安装后用 CLI
npm install --global rea-agents
npx -y rea-agents@latest analyze-javascript-application /absolute/path/to/app --json
```
