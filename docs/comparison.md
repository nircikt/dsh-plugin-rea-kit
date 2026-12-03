# 设计对照：`dsh-plugin-rea` vs `dsh-plugin-rea-kit`

> 结论先说：两者都在做同一件事——把上游 REA 的 MCP 接进 dsh。差别不在功能表，在**失败时的样子**。
> 本文的对照依据是**读源码**（`czcdr/dsh-plugin-rea` 2.0.18，克隆后逐文件阅读）与**本插件的实测输出**；
> 未运行对方插件做端到端对比，凡是「会怎样」的推断都标了证据出处。

---

## 1. 两者的形状

| | `dsh-plugin-rea` 2.x | `dsh-plugin-rea-kit` 0.1.x |
|---|---|---|
| 与 dsh 的接法 | 插一行 `@deepseek-ai/dsh-mcp-client`，由宿主去 spawn | 自己实现 MCP 客户端，工具直接 `ctx.tools.register` |
| 引擎进程归属 | 宿主（mcp-client row） | 本插件（`lib/engine.mjs`） |
| 发布配置里有什么 | `!!js` 表达式拼 `<DSH_HOME>/plugins/rea-bundle/bin/rea-shim.mjs` | 一行 `name: dsh-plugin-rea-kit` |
| 首次安装 | 必须手跑 `node scripts/setup.mjs`（143 KB），否则 row 以 `MODULE_NOT_FOUND` 退出 | 无需任何脚本；引擎缺了就是一条可读诊断 |
| 升级 | 每次升级都要重跑 setup，否则旧引擎静默续命 | 引擎是惰性子进程，随连接自适应 |
| 工具面 | 上游 `mcp__rea__*` | 上游 `rea_*` + 8 个 `rea_kit_*` |
| 离线知识 | 无 | 内置 97 仓库中文索引 + 98 篇摘要 |

---

## 2. 三处硬伤，逐条给出代码证据

### 2.1 引擎缺失时，「没有任何工具，也没有任何消息」

`cordis.patch.yml` 里那一行是：

```yaml
- insert:
    - id: mcp-rea
      name: '@deepseek-ai/dsh-mcp-client'
      config:
        serverName: rea
        transport: stdio
        command: !!js process.execPath
        args:
          - !!js "(...DSH_HOME...) + '/plugins/rea-bundle/bin/rea-shim.mjs'"
          - mcp
        failOnStartupError: false
```

它的 README 自己写明了这个后果：

> 「Skip it on a first install and the row exits `MODULE_NOT_FOUND` with no tools and no message.」

`failOnStartupError: false` 是**故意**的——不让插件拖垮宿主。代价是失败被完全吞掉：会话里既没有
`mcp__rea__*`，也没有一行解释。用户看到的是「装了个插件，什么都没发生」。

本插件的处理：引擎是本插件的子进程，`rea_kit_status` / `rea_kit_doctor` **永远先注册**，
引擎失败变成返回值：

```
engine: not started
last engine error: no REA engine found: not in REA_KIT_REA_BIN, not on PATH, not in the managed directory
FAIL REA engine: no REA engine found: …
     ↳ Run `rea_kit_setup` (or `rea-kit setup`) to install rea-agents, or `npm install --global rea-agents`.
```

### 2.2 机器路径进发布配置，外加两层转义陷阱

那条 `!!js` 表达式要同时防三件事，对方 patch 的注释里逐条解释了：

- YAML 单引号标量里的反斜杠是字面量，JS 再吃一遍：`'\rea-bundle'` 变成回车 + `ea-bundle`，
  `'\bin'` 变成退格 —— 所以「只准写正斜杠」；
- `path` / `require` 不在 `!!js` 的作用域里（作用域是 `with (ctx)`，见
  `cordis-plugin-loader/lib/index.js` 的 `evaluate`），只能用字符串拼接；
- `DSH_HOME` 未设置时要回退到 `USERPROFILE` → `HOMEDRIVE+HOMEPATH` → `HOME`，少一个就会
  拼出 `/.dsh/...`（当前盘根目录）。

三件事都对，但**它们只存在于「必须自己拼路径」这个前提里**。本插件的 patch 不需要路径，
因为工具不是靠 spawn 一个脚本、而是靠 `import` 一个包拿到的：

```yaml
- insert:
    - id: rea-kit
      name: 'dsh-plugin-rea-kit'
```

`loader` 按包名从当前 profile 的 `node_modules` 解析（与 `dsh-image-gen`、`dshmarket`
的 patch 同一机制）。没有路径、没有 `!!js`、没有转义。

### 2.3 升级要人记得跑脚本

对方 README 的原话：

> 「You must run `node scripts/setup.mjs` yourself — once after installing, and once after every plugin upgrade.」
> 「skip it after an upgrade and you keep running the old REA silently.」

这是 provisioning 模型的固有代价：引擎版本是「上次 setup 写进 `bundle.json` 的那个」，
与插件版本解耦。本插件没有这一层——引擎版本由 `rea --version` 当场问出来，
`rea_kit_status` 直接显示，无所谓「镜像落后」。

---

## 3. 本插件付出的代价（不藏）

| 代价 | 说明 |
|---|---|
| 自己维护 MCP 客户端 | `lib/mcp-client.mjs` 约 300 行；协议升级要跟。对方复用宿主实现，这一点它更省心 |
| 不能白拿宿主的 MCP 特性 | 宿主的 `mcp__rea__*` 自带图片落盘（附件）、`outputSchema` 校验、任务型工具判定；本插件只做了文本渲染，图片降级为占位文本 |
| 工具名不再是 `mcp__rea__*` | 迁移期间同时存在两套命名，需要用户择一 |
| 索引是快照 | 上游每周刷新；本插件随发布带一份离线副本 |

---

## 4. 什么时候该用对方那个

说清楚，避免误导：

- 你要的是**零代码、纯配置**的最小接线，且环境已就绪 —— 对方的 1.x 线（`v1` 分支）就是干这个的。
- 你的机器上 Ghidra/JDK 需要被**自动下载并校验** —— 对方的 setup.mjs 做了这件事（775 MB，
  checksum 校验）。本插件不做下载，只做「发现问题 + 给命令」。
- 你需要宿主原生的 MCP 图片落盘 —— 走 `@deepseek-ai/dsh-mcp-client` 才有。

本插件的价值集中在三处：**失败可读、配置无路径、工具面多了离线索引与作战计划**。

---

## 5. 上游事实（两者共用，都不是适配层能改的）

摘自上游 `docs/reference/supported-targets.md`（REA 7.0.0）：

- Windows 上 Apktool 不可用：上游 `execFile` 直接执行 launcher，`.bat/.cmd` 无法这样执行（EINVAL）。
- 固件抽取（binwalk/unblob）、Wakaru、pwntools、mitmproxy 原生抓包，上游限 Linux。
- Node 引擎下限 `^22.23.4 || ^24.22.1 || >=26.12.1`，低于它 `rea` 在 `--version` 阶段就 `exit 1`。
- 伪代码不是源码；每条结果自带 `observed / derived / inferred` 与 limitations。
