# dsh-plugin-rea-kit

[简体中文](README.zh-CN.md) · **English**

Brings the upstream **[REA — Reverse Engineer Anything](https://github.com/morluto/rea)** MCP server
into **DeepSeek Harness (dsh)** as native `rea_*` tools, and turns the Chinese-first
**[nircikt/REA](https://github.com/nircikt/REA)** index of 97 reverse-engineering repositories
into offline tools.

Two sentences on why this is not "one MCP row":

1. **The engine is a child of this plugin, not a command line in YAML.** A missing engine, an
   unsupported Node, or a missing Ghidra becomes a sentence with a `fix` in `rea_kit_doctor` —
   instead of a session with zero tools and zero error message.
2. **The tool surface is more than REA's 200+ tools.** Eight `rea_kit_*` tools add environment
   diagnosis, install guidance, offline index search, and a per-target plan of which tool to call first.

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

## What it is

A **Cordis plugin** with three layers:

| Layer | What it does | Code |
|---|---|---|
| Engine bridge | its own stdio MCP client, launches `rea mcp`, registers upstream tools as native `rea_*` tools | `lib/mcp-client.mjs`, `lib/engine.mjs`, `lib/tools.mjs` |
| Knowledge | 97-repository index + 98 Chinese summaries + README usage extracts, all offline | `lib/catalog.mjs`, `catalog/` |
| Diagnosis | Node / REA / JDK / Ghidra / adb / JADX / Apktool / ILSpy / tshark / browser, each with a `fix` | `lib/doctor.mjs`, `lib/resolve.mjs` |

It contains **no analysis capability**: decompilation, disassembly and APK unpacking are upstream's.
Upstream bugs belong in upstream's tracker.

---

## Install

```bash
# 1) the plugin
dsh plugin --profile <profile> add github:cat-clash/dsh-plugin-rea-kit

# 2) the engine, either way
npm install --global rea-agents       # global
rea-kit setup --apply                 # or let the plugin own it: <DSH_HOME>/plugins/rea-kit/managed
```

Restart dsh. `rea_kit_*` and `rea_*` tools appear. **No setup script, no mirrored launcher, no
machine path anywhere in the published patch.**

> Start with `rea_kit_status`: it always exists and always says whether the engine is up, and why not.

### Requirements

| Item | Requirement | If missing |
|---|---|---|
| Node | REA's floor: `^22.23.4 \|\| ^24.22.1 \|\| >=26.12.1` | the engine refuses to start; `rea_kit_doctor` names it |
| rea-agents | any recent version (7.x recommended) | no upstream tools; `rea_kit_*` still works |
| Ghidra | native decompilation only, `GHIDRA_INSTALL_DIR` | native analysis degrades to static inspection |
| JDK / JADX | Android decompilation only | APKs reduce to signatures and static manifest |
| adb / Apktool | device work and resource decoding | those tools simply do not appear |

If the harness Node is outside REA's floor, point `REA_KIT_NODE` at a compliant Node: the plugin
runs `rea` with *that* binary and leaves the host's Node alone.

---

## Tools

### Owned by this plugin (always available)

| Tool | Purpose |
|---|---|
| `rea_kit_status` | engine state, tool count, index size, failures — the first call when something is missing |
| `rea_kit_doctor` | full offline check, every failure carries a `fix`; read-only, cached for a minute |
| `rea_kit_setup` | print the install plan; `apply=true` installs into the plugin directory |
| `rea_kit_index_search` | search 97 repositories by query, task, kind, language, stars |
| `rea_kit_index_detail` | one repository: Chinese summary + real install/run commands mined from its README |
| `rea_kit_plan` | given a target kind, what REA returns, what this host lacks, which tools to try first, what the index recommends |
| `rea_kit_tools` | list the upstream tools registered in this session |
| `rea_kit_call` | call any upstream tool by canonical name, including ones not currently advertised |

### Proxied from the engine

Every `tools/list` entry becomes `rea_<name>`: `rea_open_binary`, `rea_binary_session`,
`rea_list_procedures`, `rea_list_strings`, `rea_analyze_function`, `rea_inspect_native_instruction`,
`rea_trace_native_values`, `rea_get_evidence_bundle`, `rea_inspect_apk_signature`, …

Input schemas are narrowed to the JSON Schema subset the harness asserts on (`anyOf`/`oneOf`
degrade to a permissive node). Dropping the schema instead would drop the tool — that is the real
capability loss, and it is what this narrowing prevents.

---

## Configuration

Priority: `REA_KIT_*` environment > `<DSH_HOME>/plugins/rea-kit/config.json` > defaults.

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

| Key | Effect |
|---|---|
| `launch` | `auto` (PATH → managed) · `path` · `managed` · `npx` · `none` |
| `catalogProfile` | `auto` tries `hot-cold` (a handful of tools advertised, the rest loaded on demand) and falls back to `full` |
| `toolFamilies` | forwarded as `REA_MCP_TOOL_FAMILIES`, e.g. `session,native` |
| `maxTools` | hard cap on proxied tools; `0` leaves it to the profile |
| `nodePath` | which node runs `rea` — the most useful key when the host Node is out of range |
| `extraEnv` | extra environment for the engine child |

A malformed config file never removes the plugin: `rea_kit_status` reports
`config.json is not valid JSON` and everything else keeps working.

---

## CLI (works without the plugin)

```bash
rea-kit doctor            # check (--json for machines)
rea-kit status            # engine + tools + index
rea-kit setup --apply     # install into the plugin directory
rea-kit index search ghidra --task native
rea-kit index detail morluto/rea
rea-kit index recommend android
rea-kit skills install    # write bundled skills into <DSH_HOME>/skills
rea-kit mcp               # serve the same tools over stdio MCP (Claude/Cursor/Codex)
```

---

## Why not "one MCP row"

The earlier adapter (`czcdr/dsh-plugin-rea`) inserts a `@deepseek-ai/dsh-mcp-client` row that
launches a shim mirrored into `DSH_HOME`. It works, and it costs three things this plugin exists
to remove:

| Cost | Symptom | Here |
|---|---|---|
| Silent failure | engine missing or Node out of range → the row dies, the session has **no tools and no message** | engine failure becomes text in `rea_kit_status` with a `fix` |
| Machine paths in published config | the patch builds `DSH_HOME/plugins/rea-bundle/bin/rea-shim.mjs` with `!!js`, forward slashes only, and YAML quoting hazards | the patch is one line: `name: dsh-plugin-rea-kit` |
| Upgrades need a human | first install *and every upgrade* require `node scripts/setup.mjs` (143 KB) or the old engine silently keeps running | engine is a lazy child; tools re-negotiate on `tools/list_changed` |

Measured comparison and the exact failure modes: [docs/comparison.md](docs/comparison.md).

---

## Limitations

- **Pseudocode is not source.** Identifiers, macros, types and comments are gone; every result
  carries `observed / derived / inferred` confidence. Quote it, do not upgrade it.
- **Apktool does not work on Windows** through REA: upstream `execFile`s the launcher, and a
  `.bat/.cmd` cannot be executed that way (EINVAL). JADX is unaffected.
- **Firmware extraction, Wakaru, pwntools paths are Linux-only upstream.** The plugin reports this
  instead of pretending otherwise.
- **The index is a snapshot.** Upstream refreshes weekly; the bundled copy lags gracefully.
- **No engine auto-download by default.** `rea_kit_setup` prints commands; only `apply=true` runs npm.

---

## Attribution

`catalog/` is a verbatim snapshot of [nircikt/REA](https://github.com/nircikt/REA) (MIT) — see
[catalog/ATTRIBUTION.md](catalog/ATTRIBUTION.md). The engine is [morluto/rea](https://github.com/morluto/rea)
(MIT). This plugin is MIT; every indexed project keeps its own license.

## License

MIT © cat-clash
