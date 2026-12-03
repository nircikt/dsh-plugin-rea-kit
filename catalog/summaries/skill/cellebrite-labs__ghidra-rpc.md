# cellebrite-labs/ghidra-rpc

- 链接：https://github.com/cellebrite-labs/ghidra-rpc
- ★ Stars：402 ｜ 语言：Python ｜ 许可证：未声明 ｜ 最近推送：2026-11-02
- 一句话定位：Cellebrite Labs 出的 Ghidra 技能：把 Ghidra 跑成常驻后台守护进程，用返回结构化 JSON 的 CLI 让任意能执行命令的 AI 助手自主做逆向。

## 核心能力
- Ghidra 常驻守护进程 + CLI 接口，每条命令返回结构化 JSON，方便模型解析
- 能反编译函数、追踪调用图、重命名与注释符号、定义数据结构、比对二进制版本
- 任何能跑 shell 的 AI 编码助手（pi、Claude Code、Cursor）都能驱动
- 会话注册表与套接字通信，Windows 与 Unix 各有本地路径约定
- 提供安装、运行时路径与工作流指南等成套文档

## 适用场景
- 想让 AI 无人值守地完成一轮反编译与符号整理
- 需要把 Ghidra 的分析结果以 JSON 形式喂进下游程序
- 做固件或样本版本差分，希望自动化比对

## 使用入口
```bash
# 安装为 uv 工具
uv tool install /path/to/ghidra-rpc

# 安装细节与工作流见 docs/install.md 与 README 的 Workflow Guides
```
