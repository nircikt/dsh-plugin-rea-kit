# hkmodd/ps2-recomp-Agent-SKILL

- 链接：https://github.com/hkmodd/ps2-recomp-Agent-SKILL
- ★ Stars：52 ｜ 语言：Python ｜ 许可证：未声明 ｜ 最近推送：2026-07-23
- 一句话定位：把 AI 智能体武装成 PS2 逆向专家：一份 Claude Code 技能，塞进 MIPS R5900 指令集、多模态视觉定位和完整的 PS2Recomp 知识。

## 核心能力
- 内置 MIPS R5900（PS2 CPU）指令集与硬件行为知识
- 结合多模态视觉做拓扑定位，辅助识别内存布局与画面状态
- 打包 PS2Recomp 的完整知识，指向静态重编译路线
- 面向自主智能体设计，可长时间无人干预推进

## 适用场景
- 做 PS2 游戏逆向与静态重编译，需要领域知识支撑
- 希望智能体自主推进老游戏的可玩性移植
- 研究特定指令集上的 AI 辅助逆向

## 使用入口
```bash
Read the skill file `ps2-recomp-Agent-SKILL/SKILL.md` and BOTH boot sequence references
(`resources/03-ps2recomp-pipeline.md` and `resources/04-runtime-syscalls-stubs.md`).
Do NOT proceed until you have read all three files.

Then execute this startup sequence:

1. INSPECT my workspace. Look for:
   - Any `PS2_PROJECT_STATE.md` (persistent memory from a previous session)
   - Any build directory (`build64/`, `build/`, etc.)
   - Any `game.toml` or ELF files (may be in a SEPARATE game workspace folder!)
   ⚠️ DANGER: Do NOT list or search inside `runner/` directories!
   They contain 30,000+ files and WILL crash you. Instead use:
     Test-Path ps2xRuntime/src/runner          (True/False)
     (Get-ChildItem ps2xRuntime/src/runner -Filter *.cpp).Count  (number)
```
