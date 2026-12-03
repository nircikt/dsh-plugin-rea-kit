# ZSA233/frida-analykit

- 链接：https://github.com/ZSA233/frida-analykit
- ★ Stars：159 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2026-05-16
- 一句话定位：Android 逆向向的 Frida 工具包：解决 frida 环境版本管理，把 Agent 侧常用的底层工具方法封装好，并提供 MCP 接口。

## 核心能力
- 统一管理 frida 客户端与服务端版本，减少环境不匹配带来的调试成本
- 对 Agent 侧常用底层能力做封装：DEX/ELF 处理、JNI 交互、SSL 相关操作
- 同时提供 Python 侧工具与 TypeScript 侧脚本，双向配合
- 支持 MCP，可被智能体直接驱动
- 项目主要由 AI 参与开发维护

## 适用场景
- 被 frida 版本不匹配反复折腾，想要开箱可用的环境管理
- 写 Android 插桩脚本时想直接调用现成的底层封装
- 把 Frida 能力接进智能体工作流

## 使用入口
```bash
uv tool install "git+https://github.com/ZSA233/frida-analykit@stable"
```
