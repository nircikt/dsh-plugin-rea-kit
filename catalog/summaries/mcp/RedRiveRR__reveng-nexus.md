# RedRiveRR/reveng-nexus

- 链接：https://github.com/RedRiveRR/reveng-nexus
- ★ Stars：1 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2026-10-19
- 一句话定位：本地 MCP 网关：用一套 nexus_* 工具统一调度 Ghidra、IDA、Binary Ninja、JADX、Frida，每个结论都带出处，引擎之间意见不一致也照实记下。

## 核心能力
- 先识别样本类型，再把每个操作路由到合适的逆向引擎，智能体只面对一套稳定工具名
- 默认只读优先的策略引擎，写操作需显式放开，降低误改风险
- 所有结果落成带溯源信息的证据，支持跨引擎比对并保留分歧而不是抹平
- 每个引擎都是独立、可选、版本锁定的进程，不 vendored 上游代码
- 可导出分析报告，配置通过命令行生成并校验

## 适用场景
- 同时装了多个逆向引擎，希望智能体不用关心背后到底是哪一个
- 对分析结论要求可追溯，需要每条证据都能指回具体引擎与操作
- 做跨引擎交叉验证，想看到不同反编译器的分歧点

## 使用入口
```bash
# Windows PowerShell，以 Ghidra 为主的起步方式
$base = "<工作区路径>"
$env:VIRTUAL_ENV = "$base\venv"
uv pip install -e ".[disasm]"

# 生成校验过的配置并建好工作区目录，按需开启引擎
reveng-nexus init --enable ghidra_remcp --enable ghidra_mcpy

# 之后把 MCP 客户端（如 Claude Code）指向该网关即可
```
