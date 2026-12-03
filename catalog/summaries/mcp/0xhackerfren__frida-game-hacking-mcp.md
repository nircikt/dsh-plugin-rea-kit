# 0xhackerfren/frida-game-hacking-mcp

- 链接：https://github.com/0xhackerfren/frida-game-hacking-mcp
- ★ Stars：93 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2025-12-04
- 一句话定位：把 Frida 做成 MCP 服务，让 AI 智能体像用 Cheat Engine 那样改游戏内存、找指针、做游戏作弊研究。

## 核心能力
- 以 MCP 形式对外提供 Frida 能力，智能体用自然语言即可下 Hook、读写内存
- 功能上对标 Cheat Engine：内存扫描、指针追踪、数值锁定
- 面向游戏外挂与单机修改场景，Python 实现
- 把动态插桩的重复操作交给模型规划，减少手写脚本

## 适用场景
- 研究单机游戏的内存结构，希望用对话方式快速试错
- 想给自研游戏做作弊可行性验证与反作弊对抗演练
- 把 Frida 的动态分析接进自己的智能体工作流

## 使用入口
```bash
# Install from PyPI (coming soon)
pip install frida-game-hacking-mcp

# Or install from source
git clone https://github.com/0xhackerfren/frida-game-hacking-mcp.git
cd frida-game-hacking-mcp
pip install -e .
```
