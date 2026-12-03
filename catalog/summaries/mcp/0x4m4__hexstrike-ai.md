# 0x4m4/hexstrike-ai

- 链接：https://github.com/0x4m4/hexstrike-ai
- ★ Stars：13,944 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2026-08-03
- 一句话定位：把 150 多个 Kali 安全工具包成一套 MCP 接口，让 Claude、GPT、Copilot 这类智能体自己动手跑渗透测试和漏洞挖掘。

## 核心能力
- 以 MCP 服务器形态暴露 150+ 款安全工具，智能体可直接调用而不必人工敲命令
- 覆盖自动化渗透、漏洞发现、漏洞赏金与安全研究整条链路，强调 LLM 与真实攻击面的桥接
- 与 Kali 工具链对齐，Python 实现，便于按需增删工具与接入自有脚本
- 定位为「AI 红队」底座，常与其他 MCP 客户端搭配做多智能体编排

## 适用场景
- 希望在授权范围内让智能体端到端跑完一次侦察到验证的渗透流程
- 做漏洞赏金时把重复的扫描、枚举、指纹识别交给 AI 自动串联
- 研究 LLM 与真实攻防工具之间的编排层与工具调用协议

## 使用入口
```bash
# 1. Clone the repository
git clone https://github.com/0x4m4/hexstrike-ai.git
cd hexstrike-ai

# 2. Create virtual environment
python3 -m venv hexstrike-env
source hexstrike-env/bin/activate  # Linux/Mac
# hexstrike-env\Scripts\activate   # Windows

# 3. Install Python dependencies
pip3 install -r requirements.txt
```
