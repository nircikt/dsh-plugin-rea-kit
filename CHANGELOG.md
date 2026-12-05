# Changelog

本插件遵循语义化版本。版本号描述的是**适配层**的变化，与上游 REA 的版本无关。

## 0.1.3 — 2026-12-05

修复 8 个 `rea_kit_*` 工具的参数 schema 不是合法 JSON Schema 的问题。

### 现象

`rea_kit_*` 工具的 `parameters` 直接写成了**裸属性字典**
（`parameters: {}`、`parameters: { verbose: {...} }`），没有
`{"type":"object","properties":{...}}` 包装；部分工具还把 `required: true`
写进了属性条目内部（非标准位置）。严格校验参数 schema 的网关
（实测：腾讯 Marvis `/v1/chat/completions`）对这种形状直接回
`400 {"code":3000101,"msg":"invalid parameter"}`，任何带 rea_kit 工具的
会话在该网关上整轮失败。

### 修复

`lib/tools.mjs` 的 8 个工具定义全部改成标准 JSON Schema：

- `parameters` 一律 `{ type: 'object', properties: {...} }`；
- `required: true` 改为顶层 `required: ['field']` 数组（`rea_kit_index_detail` /
  `rea_kit_plan` / `rea_kit_call`）；
- `rea_kit_status` 的空 `{}` 改为 `{ type: 'object', properties: {} }`。

上游 MCP 代理工具（`narrowSchema(inputSchema)`）本来就是标准形状，不受影响。

### 验证

- `node --check lib/tools.mjs` rc=0；
- `createKitTools({})` 实际构建 8 个定义，8/8 `type=object` 且 `properties` 为对象，
  required 数组位置正确；
- 端到端（经 magpie 网关打腾讯 Marvis）：修复前裸 schema 工具 400 3000101，
  修复后同一请求 200。

## 0.1.2 — 2026-12-04

把引擎真正装到本机并跑通之后发现的三处硬伤。都是**真实环境下才暴露**的。

### 引擎 Node 判定的自相矛盾（严重）

`rea_kit_doctor` 的 Node 检查用的是**执行插件本身那个 Node**（`process.versions.node`），
而引擎子进程实际用的是 `config.nodePath`。结果：按它给的建议设置 `nodePath` 之后，
检查依然显示红。建议无法被满足，等于自相矛盾。

现在检查的是**引擎将要运行的那个 Node**，并单独报告执行插件的宿主版本：

```
[ok  ] Node.js (engine runtime)  v24.22.1 — 24.22.1 satisfies ^24.22.1 (nodePath)
```

报告里同时给出 `node`（引擎用的那个）与 `hostNode`（宿主用的），`nodePath` 不应答 `-v` 时
明确报 `probe-failed`，而不是静默回退。

### Windows 上 `rea_kit_setup --apply` 装不上

安装调用把 `npm` 直接交给 `spawn`。Windows 上 `npm` 是 `npm.cmd`，**不加 shell 的 spawn 无法
执行批处理文件（EINVAL）** —— 这正是上游 REA 在 Windows 上无法用 Apktool 的同一个坑。

现在识别 `.cmd`/`.bat`，转而用已校验过的 Node 去跑 `npm-cli.js`。

### CLI 命令打印完不退出

`rea-kit index …`、`rea-kit status` 热启动引擎后不释放子进程，事件循环被子进程占住，
命令**打印完但永不退出**。实测 `rea-kit status` 卡住 3 分钟以上。

现在只有 `status` 和 `mcp` 需要引擎，其余命令不再为它们付启动引擎的代价，
且所有命令统一在退出前释放引擎。实测 `rea-kit status` 从「卡住」变为 **1 秒、exit 0**。

## 0.1.1 — 2026-12-04

首次发布后在真实宿主里挂载、并按真实机器输出校正的三处修补。

### 状态路由补上技能计数

`/dsh-plugin-rea-kit/status` 之前只报工具，无法确认四份技能有没有被宿主接受。现在返回：

```json
"skills": { "registered": 4, "names": ["rea-android", "rea-native", "rea-triage", "rea-web"] }
```

宿主没挂 `skills` 服务时该项为 0——这是可观测的降级，不是静默失败。

### 与档位无关的失败不再挂档位前缀

引擎缺失原先报 `[hot-cold] no REA engine found: …`。`hot-cold` 只是「先试的目录档位」，
把它缀在「没装引擎」前面会把人引向错误的方向。现在仅在**真的尝试了多个档位**时才加前缀。

### 浏览器探测改查安装位置，不只查 PATH

实测这台机器上 `doctor` 报「没有 Chrome」，而 Chrome 就在
`C:\Program Files\Google\Chrome\Application\chrome.exe` —— 安装器不把它放进 PATH。
现在按平台探测标准位置（Windows 的 `PROGRAMFILES` / `LOCALAPPDATA`、macOS 的
`/Applications/*.app/Contents/MacOS/*`、Linux 的常见命令名），实测输出：

```
[ok  ] Browser (website observation)  C:\Program Files\Google\Chrome\Application\chrome.exe
```

## 0.1.0 — 2026-12-04

第一个版本。目标是把两件事做进同一个插件：把上游 REA 的 MCP 能力变成 DSH 原生工具，
并把中文逆向资源索引变成可查询的工具，同时让「环境不达标」变成能读懂的诊断结果。

### 架构：进程内 MCP 客户端，而不是一行配置

`czcdr/dsh-plugin-rea` 的做法是插入一行 `@deepseek-ai/dsh-mcp-client`，再让它去启动
自己镜像出来的 `<DSH_HOME>/plugins/rea-bundle/bin/rea-shim.mjs`。这带来三处代价，本插件全部绕开：

| 问题 | 原做法 | 本插件 |
|---|---|---|
| 引擎缺失时**静默**失败 | MCP 行启动失败，会话里**没有任何工具、没有任何消息**（`failOnStartupError: false` 是故意的） | 引擎是本插件的子进程；`rea_kit_status` / `rea_kit_doctor` 永远在，失败变成一段带 `fix` 的文本 |
| 机器路径进发布配置 | `cordis.patch.yml` 里用 `!!js` 拼 `<DSH_HOME>/plugins/rea-bundle/bin/rea-shim.mjs`，Windows 上要写正斜杠、要防 YAML 单引号吞反斜杠 | patch 只有一行 `name: dsh-plugin-rea-kit`，由 loader 按包名解析；不存在任何路径、任何转义陷阱 |
| 升级靠「跑一次 setup」 | 首次装、每次升级都要手动跑 `scripts/setup.mjs`（143 KB），否则旧引擎静默续命 | 引擎是惰性子进程，工具随连接变化自动重协商，配置与引擎分离 |

本插件不注册 MCP 行，而是自己实现 stdio MCP 客户端（`lib/mcp-client.mjs`），
把上游 `tools/list` 的每个工具登记成 DSH 原生 `rea_<name>` 工具，并把 `notifications/tools/list_changed`
转成工具表的重协商。

### 支持热冷目录

`catalogProfile=auto` 时先以 `REA_MCP_TOOL_CATALOG_PROFILE=hot-cold` 启动（上游只广告 5 个工具），
`discover_tools` 加载更多工具时，上游会发 `notifications/tools/list_changed`，本插件据此重登记，
上下文成本只有一份，能力是完整保留的。引擎不接受该值时自动回退 `full`，不报错。

### 内置中文逆向索引（nircikt/REA 快照）

- `catalog/repos.json`：97 个仓库，与上游 `nircikt/REA` 当前 `main` 逐字节一致
  （哈希 `C19E31E3F18ED8FB8E19327427C7F2AC0DF2A2D70A567CBC1A4F66CF292E46EC`）。
- `catalog/summaries/**`：98 篇中文摘要；`catalog/usage-extracts.md`：README 抽取的安装/启动命令。
- 工具：`rea_kit_index_search` / `rea_kit_index_detail` / `rea_kit_plan` / `rea_kit_status`。
- 数据归属见 `catalog/ATTRIBUTION.md`，插件自身只搬运、不改写。

### 诊断：把「失败」变成带修复建议的句子

`rea_kit_doctor` 逐项检查并给出 `fix`：Node 是否落在 REA 的引擎下限（`^22.23.4 || ^24.22.1 || >=26.12.1`）、
`rea` 能否启动、JDK、Ghidra、adb、JADX、Apktool、ILSpy、tshark、浏览器。
探测结果会被缓存一分钟；引擎子进程自动继承探测到的 `JAVA_HOME` / `GHIDRA_INSTALL_DIR`，
**但只当父进程没有自己设置时**才继承。

实测场景：本机 Node `v24.21.0` 不满足 REA 的引擎下限，`rea --version` 会直接拒绝启动。
原适配器把这个失败藏在 MCP 行里，会话里表现为「没有工具、没有报错」；
本插件的 `rea_kit_doctor` 会输出 `FAIL Node.js (engine runtime)` + 一条具体安装建议。

### 技能

三份工作流随插件加载并自动注册（`skills/`）：

- `rea-triage`：开工三问（目标类型、本机能力、该用哪个工具），含常见死法对照表。
- `rea-native`：原生二进制顺序（静态定性 → 定位 → 定点反编译 → 取证），工具与 provider 对照。
- `rea-android`：APK 流程（签名/manifest 静态 → JADX 定点 → adb 动态），含 Windows 上 Apktool 硬限制。
- `rea-web`：JS / Electron / 网站，四条边界 + 交付纪律。

### 测试

`node --test`，8 个文件、50 余条用例，覆盖版本范围、索引查询、schema 收窄、
工具代理、引擎启动与重协商、MCP 服务端协议、以及插件装载/卸载全过程
（含「引擎启动与卸载竞态」——首次发布前发现并修复的一个真实缺陷）。

### 未做（留给下一个版本）

- 未做引擎自安装：`rea_kit_setup` 默认只**打印**命令，`apply=true` 才执行 `npm install --prefix <DSH_HOME>/plugins/rea-kit/managed rea-agents`。
  不做默认下载，是因为下载与校验本身是另一套漏洞面。
- 未做桌面面板：只挂了一个 JSON 状态路由 `/dsh-plugin-rea-kit/status`，没有 UI 构建链。
