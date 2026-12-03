# dsh-plugin-rea-kit

**简体中文** · [English](README.md)

把上游 **[REA — Reverse Engineer Anything](https://github.com/morluto/rea)** 的 MCP 能力装进
**DeepSeek Harness（dsh）**，并把 **[nircikt/REA](https://github.com/nircikt/REA)** 那份中文逆向资源索引
变成可离线查询的工具。

两句话概括它和「一行 MCP 配置」的区别：

1. **引擎是插件的子进程，不是一行命令。** 引擎没装、Node 版本不达标、Ghidra 缺失——都会变成
   `rea_kit_doctor` 里一段带修复建议的文字，而不是会话里「一个工具都没有、也没有任何报错」。
2. **工具面不止是 REA 的 200 多个工具。** 还多了 8 个 `rea_kit_*` 工具：环境体检、安装指引、
   97 个仓库的离线检索、以及「这次该先调哪个工具」的作战计划。

```
$ rea-kit doctor
REA Kit doctor · win32/x64 · node v24.21.0

[FAIL] Node.js (engine runtime)      v24.21.0 — 24.21.0 does not satisfy ^22.23.4 || ^24.22.1 || >=26.12.1
       ↳ REA needs ^22.23.4 || ^24.22.1 || >=26.12.1. Install a matching Node and set REA_KIT_NODE…
[FAIL] REA engine                    no REA engine found: not in REA_KIT_REA_BIN, not on PATH, not in the managed directory
       ↳ Run `rea_kit_setup` (or `rea-kit setup`) to install rea-agents, or `npm install --global rea-agents`.
[ok  ] JDK (Android decompilation)   openjdk version "21.0.5" 2024-10-15 LTS
[ok  ] Ghidra (native decompilation) GHIDRA_INSTALL_DIR=D:\tools\ghidra_11.2.1_PUBLIC
…
```

---

## 它到底是什么

一个 **Cordis 插件**，三件事：

| 层 | 内容 | 代码 |
|---|---|---|
| 引擎桥 | 自己实现 stdio MCP 客户端，拉起 `rea mcp`，把上游工具登记成原生 `rea_*` 工具 | `lib/mcp-client.mjs`、`lib/engine.mjs`、`lib/tools.mjs` |
| 知识层 | 内置 97 个逆向仓库的中文索引 + 98 篇摘要 + README 用法抽取，离线可查 | `lib/catalog.mjs`、`catalog/` |
| 诊断层 | Node/REA/JDK/Ghidra/adb/JADX/Apktool/ILSpy/tshark/浏览器 逐项体检，带 `fix` | `lib/doctor.mjs`、`lib/resolve.mjs` |

它**不包含任何分析能力**——反编译、反汇编、APK 解包全是上游 REA 干的。上游的问题去上游的 issue。

---

## 安装

```bash
# 1) 装插件（市场里搜 dsh-plugin-rea-kit，或直接：）
dsh plugin --profile <profile> add github:cat-clash/dsh-plugin-rea-kit

# 2) 装引擎（二选一）
npm install --global rea-agents        # 全局
# 或者交给插件装到它自己的目录里：
rea-kit setup --apply                  # → <DSH_HOME>/plugins/rea-kit/managed
```

重启 dsh 后，会话里就有 `rea_kit_*` 和 `rea_*` 工具了。**没有 setup 脚本要跑，没有镜像文件要生成。**

> 装完先跑 `rea_kit_status`。它一定在，而且一定会告诉你引擎起没起、为什么没起。

### 环境要求

| 项 | 要求 | 缺了会怎样 |
|---|---|---|
| Node | REA 的引擎下限：`^22.23.4 \|\| ^24.22.1 \|\| >=26.12.1` | 引擎拒绝启动；`rea_kit_doctor` 直接指出 |
| rea-agents | 任意近期版本（建议 7.x） | 上游工具不出现，`rea_kit_*` 仍然可用 |
| Ghidra | 原生反编译才需要，`GHIDRA_INSTALL_DIR` | 原生分析降级为「静态检查可用」 |
| JDK / JADX | Android 反编译才需要 | APK 只能做签名与静态 manifest |
| adb / Apktool | 设备与资源解码才需要 | 相关工具不出现 |

**注意**：本机若 shim 与宿主 Node 版本不一致，把 `REA_KIT_NODE` 指向合格的 node 即可，
插件用那个 node 去跑 `rea`，宿主自己的 Node 不受影响。

---

## 工具一览

### 本插件自己的（永远在线）

| 工具 | 干什么 |
|---|---|
| `rea_kit_status` | 引擎状态、工具数量、索引规模、失败项。**排查第一步** |
| `rea_kit_doctor` | 完整环境体检，每项失败都带 `fix`；只读，缓存 1 分钟 |
| `rea_kit_setup` | 打印安装方案；`apply=true` 才真的装到插件目录 |
| `rea_kit_index_search` | 搜 97 个仓库（按任务/形态/语言/星数过滤） |
| `rea_kit_index_detail` | 单个仓库：中文摘要 + README 里的真实安装/启动命令 |
| `rea_kit_plan` | 给定目标（native/android/web/dotnet/game/firmware/malware/data）→ 能返回什么、本机缺什么、先调哪几个工具、索引里补什么 |
| `rea_kit_tools` | 列出当前会话已登记的 `rea_*` 工具 |
| `rea_kit_call` | 按上游规范名直接调任意工具（含未被广告的） |

### 上游的（随引擎出现）

上游 `tools/list` 里的每个工具都会被登记成 `rea_<原名>`，例如：

`rea_open_binary`、`rea_binary_session`、`rea_list_procedures`、`rea_list_strings`、
`rea_analyze_function`、`rea_inspect_native_instruction`、`rea_trace_native_values`、
`rea_get_evidence_bundle`、`rea_inspect_apk_signature` …

工具的入参 schema 会按 DSH 支持的 JSON Schema 子集**收窄**（`anyOf`/`oneOf` 降级为宽松节点），
不收窄就等于整条工具被丢弃——那才是真正的能力损失。

---

## 配置

优先级：`REA_KIT_*` 环境变量 > `<DSH_HOME>/plugins/rea-kit/config.json` > 默认值。

```json
{
  "reaBin": null,
  "launch": "auto",
  "nodePath": null,
  "catalogProfile": "auto",
  "toolFamilies": null,
  "maxTools": 0,
  "autoStart": true,
  "callTimeoutMs": 600000,
  "startupTimeoutMs": 30000,
  "allowInstall": true,
  "extraEnv": {}
}
```

| 键 | 作用 |
|---|---|
| `launch` | `auto`（PATH → 插件目录） / `path` / `managed` / `npx` / `none`（禁用） |
| `catalogProfile` | `auto` = 先试 `hot-cold`（只广告几个工具，其余按需加载）失败回退 `full` |
| `toolFamilies` | 透传给上游 `REA_MCP_TOOL_FAMILIES`，例如 `session,native` |
| `maxTools` | 代理工具数量硬上限，`0` = 不额外限制 |
| `nodePath` | 用哪个 node 跑 `rea`（版本不达标时最有用的一个键） |
| `extraEnv` | 额外注入引擎子进程的环境变量 |

配置文件写坏了不会让插件消失：`rea_kit_status` 会报告 `config.json is not valid JSON`，其余照常。

---

## CLI（不装插件也能用）

```bash
rea-kit doctor            # 体检（--json 给机器读）
rea-kit status            # 引擎 + 工具 + 索引
rea-kit setup --apply     # 装到插件目录
rea-kit index search ghidra --task native
rea-kit index detail morluto/rea
rea-kit index recommend android
rea-kit skills install    # 把内置技能写进 <DSH_HOME>/skills
rea-kit mcp               # 以 stdio MCP 服务端运行（给 Claude/Cursor/Codex 用）
```

`rea-kit mcp` 是同一套工具的另一个出口：别的客户端拿到的是完全相同的 `rea_kit_*` + `rea_*`。

---

## 为什么不是「一行 MCP 配置」

早期适配器（`czcdr/dsh-plugin-rea`）插一行 `@deepseek-ai/dsh-mcp-client`，指向自己镜像出来的 shim。
那个设计能跑，但有三个代价，本插件是**为了绕开它们**才写的：

| 代价 | 具体表现 | 本插件的做法 |
|---|---|---|
| 静默失败 | 引擎缺 Node 或不达标时，MCP 行启动失败，会话里**零工具、零报错** | 引擎失败变成 `rea_kit_status` 的一段文本，带 `fix` |
| 机器路径 | patch 里用 `!!js` 拼 `DSH_HOME/plugins/rea-bundle/bin/rea-shim.mjs`，Windows 上要写正斜杠、要防 YAML 吞反斜杠 | patch 只有 `name: dsh-plugin-rea-kit`，loader 按包名解析 |
| 升级靠人跑脚本 | 首次装与每次升级都要手跑 `scripts/setup.mjs`（143 KB），否则旧引擎静默续命 | 引擎是惰性子进程；工具随 `tools/list_changed` 自动重协商 |

细节与实测对照见 [docs/comparison.md](docs/comparison.md)。

---

## 已知限制

- **伪代码不是源码。** 上游返回的是反编译产物，标识符、宏、类型、注释都已丢失；每条结论都带
  `observed / derived / inferred` 置信度，请照实转述。
- **Windows 上 Apktool 不可用。** 上游用 `execFile` 直接执行 `REA_APKTOOL_COMMAND`，
  `.bat/.cmd` 无法这样执行（EINVAL）。JADX 不受影响。
- **固件抽取、Wakaru、pwntools 相关路径上游限 Linux。** 本插件只负责如实报告，不假装有。
- **索引是快照。** 上游每周刷新；本插件随发布带一份离线副本，落后时不会谎报，只是少几条新仓库。
- **未做自动下载引擎。** `rea_kit_setup` 默认只打印命令；`apply=true` 才执行 npm 安装。
  下载 + 校验是另一套漏洞面，不放进默认路径。

---

## 数据归属

`catalog/` 是 [nircikt/REA](https://github.com/nircikt/REA)（MIT）的逐字节快照，见
[catalog/ATTRIBUTION.md](catalog/ATTRIBUTION.md)。引擎是 [morluto/rea](https://github.com/morluto/rea)（MIT）。
本插件 MIT，第三方项目各自保留自己的许可证。

## License

MIT © cat-clash
