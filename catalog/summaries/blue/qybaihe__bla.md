# qybaihe/bla

- 链接：https://github.com/qybaihe/bla
- ★ Stars：7,002 ｜ 语言：TypeScript ｜ 许可证：MIT ｜ 最近推送：2026-11-26
- 一句话定位：蓝队防御侧的 MCP 服务与 CLI：给 JS/TS、Electron ASAR、WASM、Python、原生二进制、SQLite、GGUF/Safetensors 和 Android DEX 加防护，专门对抗 AI 逆向智能体。

## 核心能力
- 一条命令 `bla harden .` 对构建产物做加固，先出镜像再选择性应用，可一键回滚
- 默认保证运行时等价（Runtime-Equivalent by Design），加固不改变程序行为
- 覆盖多类载体：JS/TS 打包产物、Electron ASAR、WASM、Python、原生二进制、模型文件与 DEX
- 提供 Vite/Rollup/Webpack/esbuild 打包器插件，接入构建流水线
- Agent 驱动的闭环防御：MCP + Skill 让智能体自己评估加固效果

## 适用场景
- 要发布前端或桌面应用，担心被 AI 一键逆向扒掉业务逻辑
- 做软件保护方案选型，需要可量化对比的加固手段
- 研究「AI 逆向 vs 反 AI 逆向」的攻防对抗

## 使用入口
```bash
npx bla-agents harden .            # 生成 .bla-hardened/ 镜像，尚未生效
npx bla-agents harden . --apply    # 应用：用加固后的文件替换构建产物
npx bla-agents harden . --restore  # 回滚到原始构建产物
npx bla-agents setup               # 配置 MCP 与技能，接入智能体
```
