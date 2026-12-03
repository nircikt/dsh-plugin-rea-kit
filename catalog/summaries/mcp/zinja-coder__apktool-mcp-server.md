# zinja-coder/apktool-mcp-server

- 链接：https://github.com/zinja-coder/apktool-mcp-server
- ★ Stars：718 ｜ 语言：Python ｜ 许可证：Apache-2.0 ｜ 最近推送：2026-07-02
- 一句话定位：把 Apktool 包成 MCP 服务器，让 LLM 自己拆 APK、改 smali、重打包，是作者 Android 逆向 MCP 套件的一员。

## 核心能力
- 以 MCP 形式提供 Apktool 的解包、重建、签名能力
- LLM 可直接读取反编译后的 smali 与资源并做修改
- 与作者的 jadx-mcp-server 等组件组成 Android 逆向 MCP 套件
- Python 实现，接入现有 MCP 客户端即可

## 适用场景
- 想让 AI 独立完成一次 APK 解包—修改—重打包
- 已有 jadx MCP，想补齐「能改能打包」的一环
- 批量处理多个 APK 时把流程交给智能体

## 使用入口
见仓库 README
