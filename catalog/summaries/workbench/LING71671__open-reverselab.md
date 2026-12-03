# LING71671/open-reverselab

- 链接：https://github.com/LING71671/open-reverselab
- ★ Stars：1,397 ｜ 语言：Python ｜ 许可证：Apache-2.0 ｜ 最近推送：2026-11-26
- 一句话定位：桌面版 AI 逆向工作台：红队/蓝队双策略并行分析，多个 Goal 并发推进，配安全知识库和 Ghidra、Frida、x64dbg、Rizin 的 MCP 工具。

## 核心能力
- 红、蓝、双路三种分析策略可选，双路模式下两套策略各自规划动作、交换证据并独立复核后再合并结论
- Goal 与就绪动作并发执行，切换视图或工作区不会打断运行中的任务
- 实时画布展示执行分支，活动、日志、报告与健康视图保留完整证据链
- 内置安全知识库与 MCP 工具，打通 Ghidra、Frida、x64dbg、Rizin
- 提供桌面安装包与便携版，也支持源码构建

## 适用场景
- 需要对一个二进制或目录做体系化分析，且要留下可复查的证据
- 想让攻击视角与防守视角同时对同一目标出结论并互相验证
- 把逆向分析流程产品化，给团队一个统一工作台

## 使用入口
```bash
# 1. 安装 Python 3.11+，并确保 python 在 PATH（Windows 另需 WebView2 运行时）
# 2. 运行安装包，或解压便携版后直接启动 OpenReverseLab.exe（个人工作区放到安装目录之外）
# 3. 打开 Settings，配置 OpenAI 兼容的 chat-completions 端点与模型，再填目标与目标描述
```
