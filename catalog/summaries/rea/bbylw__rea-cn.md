# bbylw/rea-cn

- 链接：https://github.com/bbylw/rea-cn
- ★ Stars：984 ｜ 语言：Astro ｜ 许可证：未声明 ｜ 最近推送：2026-11-26
- 一句话定位：REA 的中文版入口：通过一个 MCP 服务逆向分析二进制、应用程序和运行时行为，看到喜欢的功能就一路挖到二进制层面。

## 核心能力
- 一个 MCP 服务统一驱动二进制、应用与运行时行为三类分析
- 既可接智能体（MCP）也可在终端直接用 CLI 跑分析任务
- 支持 JS 应用、原生程序等多种目标的分析命令
- 中文文档完整，含快速开始、案例与工作原理说明
- 跟随上游 REA 更新，可一条命令自助升级

## 适用场景
- 想用中文资料上手 REA，不想读英文文档
- 需要在不打开 IDA 的情况下快速摸清某个程序的行为
- 把「逆向分析」作为一步接进自己的智能体流程

## 使用入口
```bash
# 安装并配置智能体（MCP）
npx rea-agents setup

# 或全局安装后用 CLI
npm install --global rea-agents
npx -y rea-agents@latest analyze-javascript-application /absolute/path/to/app --json

# 升级
npx rea-agents@latest setup
```
