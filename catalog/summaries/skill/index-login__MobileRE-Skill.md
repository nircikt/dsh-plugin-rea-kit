# index-login/MobileRE-Skill

- 链接：https://github.com/index-login/MobileRE-Skill
- ★ Stars：293 ｜ 语言：JavaScript ｜ 许可证：MIT ｜ 最近推送：2026-11-08
- 一句话定位：让 AI Agent 真正「会逆向」的移动端技能系统：31 个 Frida 模块加 26 个独立工具，覆盖静态分析、动态分析、脱壳、反检测与 Native 逆向的完整工作流。

## 核心能力
- Agent 大脑按决策树自动选模块，用户一句话描述需求即可推进全流程
- 9 大技巧域手册 + 项目级 wiki，含动态分析总控与 Native 深度能力
- 一键脱壳（unpack.py 六步线性流）、内存 DEX dump、符号与结构恢复
- 反检测与合规检测：注入、调试、WebView SSL、APK 元数据与签名检查
- 集成 jadx-mcp 与 ghidra-mcp，AI 可直接读 Java 源码与反汇编

## 适用场景
- 不想手敲一堆 Frida 命令，希望 AI 按流程把移动端逆向跑完
- 做 App 加固对抗研究，需要成体系的脱壳与反检测手法
- 给团队建立标准化的移动端逆向 SOP 与工具库

## 使用入口
```bash
# 宿主机要求：Python 环境 + Frida（详见 README「环境搭建」）
pip install -r requirements.txt

# 把 skills 目录接入智能体（Kilo / Claude Code 等），并配置 kilo.json 里的 MCP：
#   jadx-mcp  —— AI 直接读 Java 反编译源码
#   ghidra-mcp —— AI 直接反汇编/调试二进制
```
