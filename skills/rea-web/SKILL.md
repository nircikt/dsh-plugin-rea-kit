---
name: rea-web
description: JavaScript / Electron / 网站逆向：不需要原生引擎，靠模块图、IPC 边界与运行时观察把「这个功能怎么实现的」讲清楚，并给出可复现的重建步骤。
whenToUse: 目标是 asar/解包目录/一堆 .js/一个网站，或用户问「这个前端加密怎么算的」「这个 Electron 应用的 IPC 怎么走」。
---

# JS / Electron / 网站：最快的逆向路径

这类目标**不需要 Ghidra**，是落地成本最低的一类。顺序如下。

## 1. 静态定性

- 解包目录或 `app.asar` 直接喂给引擎：拿模块清单、import 关系、source map、路由、IPC 边界、原生插件。
- 关注四类边界：
  - **renderer → preload → main**：`contextBridge.exposeInMainWorld` 暴露了什么；
  - **IPC 通道名**：`ipcRenderer.invoke('x')` 与 `ipcMain.handle('x')` 是否配对；
  - **网络出口**：`fetch/axios` 的 baseURL、拦截器里做了什么（签名、加密、时间戳）；
  - **本地存储**：`localStorage`/`safeStorage`/SQLite 文件的读写点。

## 2. 定位到函数

- 从**错误文案、接口路径、字段名**反查字符串，再顺着引用找到函数。
- 打包后的代码先看 source map；没有 map 时按 chunk 边界切，不要试图美化整包。
- 前端加密（`sign`/`encrypt`/`md5`/`sm4`/`JSEncrypt`）先确认是不是**只做完整性**，很多"加密"其实是拼接 + hash。

## 3. 运行时确认

- 网站类：用浏览器观察（页面结构、脚本、网络请求、截图），抓 HAR 比猜接口快。
- Electron/Node：优先读代码而不是注入；确实需要动态时用 `--inspect` 或 Frida，别在生产安装包里改文件。

## 4. 交付

- 给「结论 + 证据 + 可复现脚本」，不要只给一段美化后的代码。
- 重建实现时先写最小可运行片段，再用原始请求/响应做对照测试。

## 证据纪律

- 静态分析**不运行**目标；凡是「运行时会怎样」的结论，必须来自实际观察（HAR、日志、断点）。
- 混淆代码里的变量名无意义，别在报告里引用它们当解释。
- 抓包可能含真实凭据：交付时脱敏。

## 常见坑

| 现象 | 真身 | 处理 |
|---|---|---|
| 找不到业务代码 | 逻辑在 WASM 或原生插件里 | 转 native 流程看 `.node`/`.wasm` |
| source map 指向不存在的文件 | 发布时剔除了 | 只能按 chunk 反推 |
| 接口一直 401 | 请求头里有签名/时间窗 | 找拦截器，别硬编 token |
| Electron 里 `require` 不可用 | `contextIsolation: true` | 看 preload 暴露面，不要试图绕过隔离 |
