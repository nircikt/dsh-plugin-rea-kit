# 2akouwu/reverify

- 链接：https://github.com/2akouwu/reverify
- ★ Stars：1,354 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2026-11-01
- 一句话定位：让 AI 只负责提猜测、由确定性工具去验证：每条结论都要拿证据对过才算数，顺带把上下文和已证实的事实存下来。

## 核心能力
- 「模型提议、工具裁决」的验证闭环，每条结构性/行为性结论都返回 VERIFIED 或带证据的 REFUTED
- 内置 PE 解析、反汇编、自动分析等确定性检查器，支持 capstone/unicorn/lief 全量组件
- 账本机制让已证实事实与上下文在会话重置后依然存在，抵御 AI 编造
- 同时提供 MCP 服务器与 CLI，可直接接入已有智能体或写进脚本流水线

## 适用场景
- 用 AI 做二进制分析时被「凭空捏造的偏移和结构体字段」坑过，需要硬性校验
- 长任务的逆向分析需要跨会话保存已确认的事实，避免上下文一断就重来
- 把反汇编结论纳入可审计的证据链，用于样本分析报告

## 使用入口
```bash
# 从 PyPI 安装 CLI 与 MCP 服务（纯 Python 内核）
pip install reverify
# 需要 capstone + unicorn + lief 全量组件时：
pip install "reverify[full]"

# CLI 直接验证
python reverify/cli.py auto sample.bin --json
python reverify/cli.py parse-pe sample.exe --json
python reverify/cli.py disasm 90505831C0C3 --arch x86_64
```
