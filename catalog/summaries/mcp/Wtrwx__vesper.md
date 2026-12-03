# Wtrwx/vesper

- 链接：https://github.com/Wtrwx/vesper
- ★ Stars：86 ｜ 语言：JavaScript ｜ 许可证：MIT ｜ 最近推送：2026-10-25
- 一句话定位：iOS 逆向平台：把 SSH、Frida 和可选的 IDA 组织成一组 MCP 工具与 agent 技能，覆盖运行时检查、自动化、砸壳、调试和 Tweak 开发。

## 核心能力
- 结构化 MCP 工具按能力域划分：UI 捕获与视图树检查、应用自动化、日志与调试、Tweak 开发
- 支持砸壳并用 classdumpc/IDA 做符号恢复，形成从解密到分析的链路
- Tweak 开发闭环：可编辑 Logos 工程、ABI 校验、Theos 构建、直装并重启目标 App
- 内置 vesper-ios 技能把这些原语组合成完整工作流，附 Codex/Claude Code/Cursor 接入示例
- 可一次性完成对目标 App 的抓取（capture in one call）

## 适用场景
- 做 iOS App 逆向，希望用对话方式推进从侦察到 Tweak 落地的全流程
- 需要把砸壳、类导出、调试串成一条可重复的流水线
- 团队里已有 MCP 客户端，想统一接入越狱设备的分析能力

## 使用入口
```bash
# 宿主机要求：macOS 或 Linux，Python 3.11+，uv；Tweak 部署另需可 dpkg 安装的 SSH 账号
# 1. 安装宿主依赖后，按 docs 配置设备（SSH / Frida / 可选 IDA）
# 2. 启动 MCP 服务并把客户端（Codex / Claude Code / Cursor）指向它
# 具体步骤见仓库 README 的 Quick start 与 docs/CLIENTS.md
```
