# EncidXVII/claude-reverse-engineering-skill

- 链接：https://github.com/EncidXVII/claude-reverse-engineering-skill
- ★ Stars：66 ｜ 语言：Python ｜ 许可证：未声明 ｜ 最近推送：2026-11-19
- 一句话定位：给 Claude Code 等 AI 编码智能体用的逆向技能包，把二进制、APK、固件、恶意样本的分析方法固化成可加载的技能。

## 核心能力
- 以 agent skill 形式组织，智能体按任务自动加载对应逆向方法论
- 覆盖 APK/Android、二进制静态分析、固件分析、恶意样本分析与 CTF
- 对接 Ghidra、radare2、Frida 等工具链，给出可直接执行的命令
- 适配 Claude Code、Codex 等支持技能机制的客户端

## 适用场景
- 已用 Claude Code 做开发，想让它在逆向任务上少走弯路
- CTF 里需要智能体按套路而不是瞎猜地分析二进制
- 把团队的分析 SOP 固化成智能体可执行的技能

## 使用入口
```bash
$ pip install
```
