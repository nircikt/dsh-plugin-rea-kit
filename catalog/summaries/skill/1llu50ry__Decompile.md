# 1llu50ry/Decompile

- 链接：https://github.com/1llu50ry/Decompile
- ★ Stars：616 ｜ 语言：TypeScript ｜ 许可证：MIT ｜ 最近推送：2026-11-23
- 一句话定位：一个把上百种逆向工具、几千份技能文档和多智能体编排收进同一个 MCP 的逆向工程中枢，接上 Claude、Codex、Cursor 就能用。

## 核心能力
- 230+ MCP 工具、60+ 逆向与调试后端，覆盖静态反编译、动态调试、二进制比对与模拟执行
- 内置 6000+ 技能条目与 3000+ 提示词，附带完整源码归档，供智能体按需检索
- 自带 x86-64 与 ARM64 原生模拟器，支持 Frida 桥接与运行时分析
- 一键安装脚本（npx 一行）即可拉起全部依赖，安装完成即可被 MCP 客户端识别
- v5.0 起用 gzip 压缩源码归档，工作区体积从 19 GiB 降到 3.3 GiB

## 适用场景
- 想让 AI 编码助手直接接管 IDA/Ghidra/Frida 等工具链做长任务逆向
- 需要在同一套环境里同时做二进制静态分析与运行时动态分析
- 搭建团队级逆向知识库，把技能与工作流沉淀成可被智能体检索的资产

## 使用入口
```bash
# 任意系统，一行拉起（只装逆向工具，不留全局依赖）
npx -y decompile@latest setup -i --npx

# 或用 GitHub Release 里的离线包
npx -y https://github.com/1llu50ry/Decompile/releases/latest/download/decompile.tgz setup
```
