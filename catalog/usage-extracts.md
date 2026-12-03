# README 使用入口抽取（可直接照抄）

> 由 `scripts/mine_readmes.py` 自动生成，请勿手改；重跑即可刷新（`repos/` 会随时增加）。
> 生成时间：2026-11-27 09:45:48 ｜ 数据源：`repos/<owner>__<repo>/README*` + `repos.txt`（category 映射）
> 扫描仓库 **52** 个，其中 **48** 个有 README（4 个无 README）；抽到安装命令 39 个、启动命令 35 个、MCP 配置 14 个、格式平台清单 48 个、前置条件 39 个。
> 抽不到的项统一写「未在 README 中找到」，未做任何推测补全。
> 说明：11 个纯英文长 README 仅取前 400 行；0 个 README 内容为空/不完整（多为仍在克隆，重跑即可）。

## awesome（5）

### alphaSeclab/awesome-reverse-engineering  ★5227

- README：`Readme.md`
- 安装：未在 README 中找到
- 启动：未在 README 中找到
- MCP：未在 README 中找到
- 支持：PE / ELF / Mach-O / APK / DEX / WASM / .so / DLL / EXE / .NET/IL2CPP / 固件 / Android / iOS / Windows
- 前置：
  - macOS/iXxx安全: Mach-O/越狱/LLDB/XCode/...
  - Android安全: HotFix/XPosed/Pack/Unpack/Emulator/Obfuscate
  - 知名工具: IDA/Ghidra/x64dbg/OllDbg/WinDBG/CuckooSandbox/Radare2/BinaryNinja/DynamoRIO/IntelPin/Frida/QEMU/...
  - 重复区段: DBI->IntelPin->工具->与其他工具交互->未分类 |DBI->Frida->工具->与其他工具交互->IDA |DBI->Frida->工具->与其他工具交互->BinaryNinja |
  - 重复区段: IDA->插件->调试->DBI数据 |DBI->Frida->工具->与其他工具交互->IDA |DBI->Frida->工具->与其他工具交互->BinaryNinja |
  - 重复区段: Apple->越狱->工具 |
  - 重复区段: IDA->插件->调试->DBI数据 |DBI->IntelPin->工具->与其他工具交互->未分类 |DBI->Frida->工具->与其他工具交互->BinaryNinja |
  - [1521星][11m] [PS] joefitzgerald/packer-windows 使用Packer创建Vagrant boxes的模板

### AIshihzong/awesome-reverse-engineer-anything  ★941

- README：`README.md`
- 安装：`npx rea-agents setup`
- 启动：未在 README 中找到
- MCP：未在 README 中找到
- 支持：PE / ELF / Mach-O / IPA / WASM / .so / EXE / .NET/IL2CPP / 固件 / Android / Windows / macOS / Linux / Web/JS
- 前置：
  - Commercial tools: IDA Pro, Hopper and JEB must be legally licensed. REA provides no licenses.
  - A community case needs evidence that REA was used (the README, the author's post or an official showcase). Otherwise it goes in "The wider wave".
  - Every REA tag needs a source: the project README, the author's post or the official showcase. Each one has an evidence row in Did it really use REA?.

### songshikang0111/awesome-REA-cases  ★473

- README：仓库目录下没有 README 文件（可能尚未克隆完整），以下各项均未在 README 中找到。

### awesomerea/awesome-rea  ★37

- README：`README.md（纯英文长文件，仅取前 400 行）`
- 安装：`npx rea-agents@latest setup`
- 启动：未在 README 中找到
- MCP：未在 README 中找到
- 支持：PE / ELF / Mach-O / APK / WASM / .so / .NET/IL2CPP / 固件 / Android / iOS / Windows / macOS / Linux / Web/JS
- 前置：未在 README 中找到

### b1ue3ky/awesome-ai-for-software-reverse-engineering  ★6

- README：`README.md（纯英文长文件，仅取前 400 行）`
- 安装：未在 README 中找到
- 启动：未在 README 中找到
- MCP：未在 README 中找到
- 支持：WASM / .NET/IL2CPP / Android
- 前置：未在 README 中找到

## blue（1）

### qybaihe/bla  ★7002

- README：`README.md`
- 安装：`npx bla-agents setup`
- 启动：
  ```bash
  npx bla-agents harden .            # writes a partial mirror to .bla-hardened/ — nothing ships yet
  npx bla-agents harden . --apply    # ship it: replace the build output with the hardened files
  npx bla-agents harden . --restore  # undo: put the original build output back
  ```
  - `npx bla-agents benchmark`
  ```bash
  npm run build && npm test && node dist/cli.js benchmark
  node scripts/verify-website.mjs
  ```
- MCP：未在 README 中找到
- 支持：PE / ELF / APK / DEX / WASM / .so / EXE / .NET/IL2CPP / 固件 / Android / iOS / Windows / macOS / Linux
- 前置：
  - These shields exist in-tree and are covered by unit tests / catalog drift checks, but the matching REA path requires external native debuggers/decompilers not installed on the CI runner:

## mcp（20）

### 0x4m4/hexstrike-ai  ★13944

- README：`README.md（纯英文长文件，仅取前 400 行）`
- 安装：
  - `git clone https://github.com/0x4m4/hexstrike-ai.git`
  - `pip3 install -r requirements.txt`
  - `sudo apt install chromium-browser chromium-chromedriver`
  - `sudo apt update && sudo apt install google-chrome-stable`
- 启动：
  - `gdb radare2 binwalk ghidra checksec strings objdump`
  - `python3 hexstrike_server.py`
  - `python3 hexstrike_server.py --debug`
  - `python3 hexstrike_server.py --port 8888`
- MCP：
  ```json
  {
    "mcpServers": {
      "hexstrike-ai": {
        "command": "python3",
        "args": [
          "/path/to/hexstrike-ai/hexstrike_mcp.py",
          "--server",
          "http://localhost:8888"
        ],
        "description": "HexStrike AI v6.0 - Advanced Cybersecurity Automation Platform",
        "timeout": 300,
        "disabled": false
      }
    }
  }
  ```
  - `~/.config/Claude/claude_desktop_config.json`
- 支持：ELF / 固件 / Windows / Linux / Web/JS / Ghidra / IDA Pro / Binary Ninja / radare2/rizin / GDB/LLDB / angr / mitmproxy/Burp / MCP
- 前置：
  - Binary Ninja - Commercial reverse engineering platform

### mrexodia/ida-pro-mcp  ★13594

- README：`README.md（纯英文长文件，仅取前 400 行）`
- 安装：
  - `claude plugin marketplace add mrexodia/claude-marketplace`
  - `claude plugin install ida-pro-mcp@mrexodia`
  - `codex plugin marketplace add mrexodia/codex-marketplace`
  - `codex plugin add ida-pro-mcp@mrexodia`
  - `/plugins install https://github.com/mrexodia/ida-pro-mcp/tree/main`
  - `pip install https://github.com/mrexodia/ida-pro-mcp/archive/refs/heads/main.zip`
  - `ida-pro-mcp --install`
- 启动：
  - `uv run "C:\Program Files\IDA Professional 9.3\idalib\python\py-activate-idalib.py"`
  - `uv run "/Applications/IDA Professional 9.3.app/Contents/MacOS/idalib/python/py-activate-idalib.py"`
  - `uv run "/path/to/idapro-9.3/idalib/python/py-activate-idalib.py"`
  - `uv run ida-pro-mcp --transport http://127.0.0.1:8744/sse`
  - `uv run idalib-mcp --host 127.0.0.1 --port 8745 path/to/executable`
  - `uv run idalib-mcp --host 127.0.0.1 --port 8745`
  - `uv run idalib-mcp --stdio`
  - `uv run idalib-mcp --stdio --max-workers 4`
- MCP：未在 README 中找到
- 支持：.so / EXE / Windows / macOS / Linux / IDA Pro / Hex-Rays / MCP
- 前置：
  - Python (3.11 or higher)
  - IDA Pro (8.3 or higher, 9 recommended), IDA Free is not supported
  - Use idapyswitch to switch to the newest Python version
  - Supported MCP Client (pick one you like)
  - Amazon Q Developer CLI
  - Augment Code
  - Claude
  - Claude Code

### LaurieWired/GhidraMCP  ★12059

- README：`README.md`
- 安装：
  - `uvx --from git+https://github.com/LaurieWired/GhidraMCP ghidra-mcp --transport streamable-http --mcp-host 127.0.0.1 --mcp-port 8081 --ghidra-server http://127.0.0.1:8080/`
  - `pip install git+https://github.com/LaurieWired/GhidraMCP`
- 启动：
  - `uvx --python 3.13 --from "ghidra-mcp[headless] @ git+https://github.com/LaurieWired/GhidraMCP" ghidra-mcp --headless --binary /path/to/target`
  - `support/gradle/gradlew buildNatives`
  - `cd extension && $GHIDRA_INSTALL_DIR/support/gradle/gradlew buildExtension`
  - `uv run ghidra-mcp`
  - `uv run pytest`
- MCP：
  ```json
  {
    "mcpServers": {
      "ghidra": {
        "command": "uvx",
        "args": [
          "--from",
          "git+https://github.com/LaurieWired/GhidraMCP",
          "ghidra-mcp",
          "--ghidra-server",
          "http://127.0.0.1:8080/"
        ]
      }
    }
  }
  ```
  - `claude mcp add ghidra -- uvx --from git+https://github.com/LaurieWired/GhidraMCP ghidra-mcp --ghidra-server http://127.0.0.1:8080/`
  - `.vscode/mcp.json`
- 支持：macOS / Ghidra / MCP
- 前置：
  - Install Ghidra 12.1.4
  - Install uv (or Python 3.10+ with pip install git+https://github.com/LaurieWired/GhidraMCP, then use ghidra-mcp as the command below)
  - Set GHIDRA_INSTALL_DIR to your Ghidra 12.1.4 directory
  - Build the extension with Gradle (Java 21) by running:
  - The generated zip file in extension/dist/ includes the built Ghidra plugin and its resources. These files are required for Ghidra to recognize the new extension.

### bethington/ghidra-mcp  ★6374

- README：`README.md（纯英文长文件，仅取前 400 行）`
- 安装：
  - `uv tool install https://github.com/bethington/ghidra-mcp/releases/download/v7.1.0/ghidra_mcp_bridge-7.1.0-py3-none-any.whl`
  - `git clone https://github.com/bethington/ghidra-mcp.git`
  - `sudo apt update && sudo apt install -y openjdk-25-jdk maven python3 python3-pip python3-venv curl jq unzip`
  - `brew install openjdk@21 maven python ghidra`
- 启动：
  - `cd ghidra-mcp`
  - `python -m tools.setup preflight --ghidra-path "F:\ghidra_12.2_PUBLIC"`
  ```bash
  python -m tools.setup ensure-prereqs --ghidra-path "F:\ghidra_12.2_PUBLIC"
  python -m tools.setup build
  python -m tools.setup deploy --ghidra-path "F:\ghidra_12.2_PUBLIC"
  ```
  ```bash
  python -m tools.setup build
  python -m tools.setup deploy --ghidra-path "F:\ghidra_12.2_PUBLIC"
  ```
  - `python -m tools.setup --help`
  - `python -m tools.setup build`
  - `./gradlew buildExtension -PGHIDRA_INSTALL_DIR=/path/to/ghidra`
  - `mvn clean package assembly:single -DskipTests`
  - `python -m tools.setup preflight --ghidra-path ~/ghidra_12.2_PUBLIC`
  ```bash
  python -m tools.setup ensure-prereqs --ghidra-path ~/ghidra_12.2_PUBLIC
  python -m tools.setup build
  python -m tools.setup deploy --ghidra-path ~/ghidra_12.2_PUBLIC
  ```
  - `python -m tools.setup install-ghidra-deps --ghidra-path ~/ghidra_12.2_PUBLIC`
  - `python -m tools.setup install-ghidra-deps \`
- MCP：
  ```json
  {
    "mcpServers": {
      "ghidra-mcp": { "command": "/home/<you>/.local/bin/bridge-mcp-ghidra" }
    }
  }
  ```
  ```json
  {
    "mcpServers": {
      "ghidra": {
        "command": "/opt/homebrew/bin/uv",
        "args": ["run", "--directory", "/path/to/ghidra-mcp", "bridge-mcp-ghidra"]
      }
    }
  }
  ```
  - `~/.cursor/mcp.json`
- 支持：PE / JAR / .so / EXE / Windows / macOS / Linux / Ghidra / GDB/LLDB / MCP
- 前置：
  - Java 25 LTS (OpenJDK recommended)
  - Ghidra 12.2
  - Python 3.10+ with uv (recommended) or pip + venv
  - pieces you need: the Ghidra extension (GhidraMCP-<version>.zip) and the MCP
  - Install the prerequisites: Ghidra 12.2,
  - needed, installs the extension, starts Ghidra, waits for MCP health, and runs
  - Apache Maven 3.9+ for the python -m tools.setup commands below (Maven is their default backend). Not needed if you build with the committed Gradle wrapper instead — see step 6
  - The Quickstart above needs

### zhizhuodemao/js-reverse-mcp  ★3098

- README：`README.md`
- 安装：
  - `git clone https://github.com/zhizhuodemao/js-reverse-mcp.git`
  - `npm install`
- 启动：未在 README 中找到
- MCP：
  ```json
  {
    "mcpServers": {
      "js-reverse": {
        "command": "npx",
        "args": ["js-reverse-mcp"]
      }
    }
  }
  ```
  - `claude mcp add js-reverse npx js-reverse-mcp`
  - `codex mcp add js-reverse -- npx js-reverse-mcp`
  ```json
  {
    "mcpServers": {
      "js-reverse": {
        "command": "node",
        "args": ["/你的路径/js-reverse-mcp/build/src/index.js"]
      }
    }
  }
  ```
  ```json
  {
    "mcpServers": {
      "js-reverse-cloak": {
        "command": "npx",
        "args": ["js-reverse-mcp", "--cloak"]
      }
    }
  }
  ```
  ```json
  {
    "mcpServers": {
      "js-reverse": {
        "command": "npx",
        "args": ["js-reverse-mcp"]
      },
      "js-reverse-cloak": {
        "command": "npx",
        "args": ["js-reverse-mcp", "--cloak"]
      }
    }
  }
  ```
  ```json
  {
    "mcpServers": {
      "js-reverse": {
        "command": "npx",
        "args": ["js-reverse-mcp", "--isolated"]
      }
    }
  }
  ```
  ```json
  {
    "mcpServers": {
      "js-reverse": {
        "command": "npx",
        "args": ["js-reverse-mcp", "--browserUrl", "http://127.0.0.1:9222"]
      }
    }
  }
  ```
- 支持：.NET/IL2CPP / macOS / Web/JS / MCP
- 前置：
  - Node.js v20.19 或更新版本
  - 如果你还没有可用的模型 API，或者需要配置自定义 API 地址，可以参考：Claude Code / Codex 第三方模型 API 配置教程。
  - CDP 静默导航 —— 页面加载时不激活 Network.enable / Debugger.enable，请求/控制台收集只走 Playwright 监听器，直到某个工具显式需要 CDP 才激活
  - 指纹浏览器（AdsPower、BitBrowser 等）的 CDP 端口是每次启动随机变化的，必须通过厂商 Local API 启动浏览器后再提取，操作步骤和示例脚本都在上面那篇文档里。
  - Chrome 稳定版
  - 专用 Patchright 内核：默认依赖本项目独立维护的 Patchright fork，持续修复上游已知的共享实现特征
  - js-reverse-mcp 不再直接依赖 Patchright 的大众发行包，而是使用专门为本 MCP 编译发布的 @zhizhuodemao/patchright。这个 fork 会在独立仓库持续维护，并随本 MCP 的实际检测样本演进。
  - 不再直接依赖 Patchright 大众发行包

### vmoranv/jshookmcp  ★2132

- README：`README.md`
- 安装：`pnpm install`
- 启动：
  - `"MCP_TOOL_PROFILE": "search"     // start here, ~3K tokens of metadata`
  - `pnpm start           # run the built server from dist/`
- MCP：
  ```json
  {
    "mcpServers": {
      "jshook": {
        "command": "npx",
        "args": ["-y", "@jshookmcp/jshook@latest"],
        "env": {
          "MCP_TOOL_PROFILE": "search",
          "npm_config_omit": "optional"
        }
      }
    }
  }
  ```
  - `claude_desktop_config.json`
- 支持：PE / APK / DEX / WASM / .so / Android / Windows / Web/JS / Ghidra / IDA Pro / Frida / jadx / apktool / mitmproxy/Burp
- 前置：
  - Requirements: Node.js 22.22.2+, pnpm 10.x.
  - No global install needed — add to your MCP client config and you're ready.
  - packages. Remove npm_config_omit when those full-profile runtimes are required.
  - when you need every tool. coverage_report shows the active set on demand.
  - proxy_start auto-generates a local HTTPS interception CA when needed.

### miscusi-peek/cheatengine-mcp-bridge  ★1863

- README：`README.md`
- 安装：
  - `pip install -r MCP_Server/requirements.txt`
  - `pip install mcp pywin32`
  - `python3 -m pip install -r MCP_Server/requirements-tcp.txt`
- 启动：
  - `python C:\path\to\cheatengine-mcp-bridge\MCP_Server\ce_tcp_relay.py --host 127.0.0.1 --port 9876`
  - `python3 /path/to/cheatengine-mcp-bridge/MCP_Server/mcp_cheatengine.py`
  - `python MCP_Server/test_mcp.py`
- MCP：未在 README 中找到
- 支持：.so / DLL / EXE / Windows / Linux / Cheat Engine / MCP
- 前置：
  - You no longer need to be an expert. Just ask the right questions.

### 2akouwu/reverify  ★1354

- README：`README.md（纯英文长文件，仅取前 400 行）`
- 安装：
  - `pip install reverify        # pure-Python core; or "reverify[full]" for capstone+unicorn+lief`
  - `pip install reverify`
  - `pip install "reverify[full]"`
  - `pip install "reverify[angr]"`
- 启动：
  ```bash
  python reverify/cli.py auto sample.bin --json
  python reverify/cli.py parse-pe sample.exe --json
  python reverify/cli.py disasm 90505831C0C3 --arch x86_64
  ```
  - `python reverify/mcp_server.py`
  - `python benchmarks/prologue_prior.py`
- MCP：未在 README 中找到
- 支持：PE / ELF / Mach-O / .so / EXE / 固件 / Windows / macOS / Linux / Web/JS / Ghidra / Frida / Unicorn/Qiling / angr
- 前置：
  - value instead of asserting one, and "depends_on": [...] so a refuted root invalidates
  - The ledger); ledgers are also exposed as
  - hands the session off to a file and starts a fresh one, so long tasks don't drift or need
  - referenced from that routine*, *this code is reachable from the entry point* — need

### cyberkaida/reverse-engineering-assistant  ★980

- README：`README.md`
- 安装：
  - `gradle install`
  - `claude plugin marketplace add cyberkaida/reverse-engineering-assistant`
- 启动：
  - `pyghidra.start()`
  - `launcher.start()`
- MCP：
  - `claude mcp add --scope user --transport http ReVa -- http://localhost:8080/mcp/message`
  ```json
  {
    "mcp": {
      "servers": {
        "ReVa Assistant": {
          "type": "http",
          "url": "http://localhost:8080/mcp/message"
        }
      }
    }
  }
  ```
  ```bash
  # Set Ghidra installation directory, this must always be in your environment
  export GHIDRA_INSTALL_DIR=/path/to/ghidra
  uv tool install reverse-engineering-assistant
  claude mcp add --scope user ReVa -- mcp-reva
  
  claude -p "Import /bin/ls with ReVa and tell me how it works"
  ```
- 支持：固件 / Ghidra / MCP
- 前置：
  - and projects for you. Projects in headless mode are ephemeral (session-scoped) and automatically cleaned up. This is useful when you do not need the Ghidra UI and want ReVa
  - After installing the extension you need to activate it in two places:

### zinja-coder/apktool-mcp-server  ★718

- README：`README.md`
- 安装：
  - `unzip apktool-mcp-server-<version>.zip`
  - `curl -LsSf https://astral.sh/uv/install.sh | sh`
  - `uv venv`
  - `uv pip install httpx fastmcp`
- 启动：
  - `https://apktool.org/docs/install`
  - `apktool -version`
  - `https://github.com/zinja-coder/apktool-mcp-server/releases`
  - `cd apktool-mcp-server`
- MCP：
  - `nano ~/.config/Claude/claude_desktop_config.json`
  ```json
  {
      "mcpServers": {
          "apktool-mcp-server": {
              "command": "/<path>/<to>/uv",
              "args": [
                  "--directory",
                  "</PATH/TO/>apktool-mcp-server/",
                  "run",
                  "apktool_mcp_server.py"
              ]
          }
      }
  }
  ```
  - `%APPDATA%\Claude\claude_desktop_config.json`
  - `~/Library/Application Support/Claude/claude_desktop_config.json`
- 支持：APK / DEX / .so / .NET/IL2CPP / Android / Windows / macOS / Linux / jadx / apktool / smali / MCP
- 前置：未在 README 中找到

### dnakov/frida-mcp  ★473

- README：仓库目录下没有 README 文件（可能尚未克隆完整），以下各项均未在 README 中找到。

### ZSA233/frida-analykit  ★159

- README：`README.md`
- 安装：
  - `uv tool install "git+https://github.com/ZSA233/frida-analykit@stable"`
  - `npm install`
- 启动：
  ```bash
  frida-analykit env create --frida-version 17.8.2 --name frida-17.8.2
  frida-analykit env shell frida-17.8.2
  ```
  - `adb devices`
  ```bash
  frida-analykit gen dev --work-dir ./my-agent
  cd ./my-agent
  ```
  - `frida-analykit doctor --config ./config.toml`
  ```bash
  frida-analykit doctor fix --config ./config.toml
  frida-analykit server boot --config ./config.toml
  ```
  - `frida-analykit attach --config ./config.toml --build --repl`
  - `frida-analykit-mcp --config ./mcp.toml`
  - `AgentRuntime["zsa233/frida-analykit-agent<br/>注入的 runtime"]`
  - `frida>=16.5.9,<18`
  - `frida-analykit doctor`
  - `frida-analykit spawn --config ./config.toml --build`
- MCP：未在 README 中找到
- 支持：ELF / Android / iOS / Web/JS / Frida / MCP
- 前置：
  - 生成 TypeScript agent 工作区并安装依赖。

### FuzzySecurity/kahlo-mcp  ★141

- README：`README.md`
- 安装：`npm install`
- 启动：`slice(data, start, end?)`
- MCP：
  ```json
  {
    "mcpServers": {
      "frida-kahlo": {
        "type": "stdio",
        "command": "node",
        "args": [
          "C:/Your/Full/Path/k4hlo/kahlo-mcp/dist/index.js"
        ],
        "cwd": "C:/Your/Full/Path/k4hlo/kahlo-mcp"
      }
    }
  }
  ```
  ```json
  {
    "mcpServers": {
      "frida-kahlo": {
        "command": "node",
        "args": ["/Your/Full/Path/k4hlo/kahlo-mcp/dist/index.js"],
        "cwd": "/Your/Full/Path/k4hlo/kahlo-mcp"
      }
    }
  }
  ```
- 支持：Android / Windows / Web/JS / Frida / MCP
- 前置：
  - Upload a frida-server binary to your device that matches the frida version in kahlo-mcp/package.json, then run it (ideally as root).
  - kahlo_adb_command (command[], device_id?, timeout_ms?): run an ADB command with the configured ADB binary. For root-only paths, wrap with su -c (e.g., ['shell','su','-c','ls /data/data/<pkg>']).
  - gating="spawn" requires bootstrap (early hooks while app is suspended, then it resumes automatically).

### zhuyansen/awesome-ai-reverse-engineering  ★133

- README：`README.md`
- 安装：未在 README 中找到
- 启动：未在 README 中找到
- MCP：未在 README 中找到
- 支持：PE / ELF / APK / IPA / DEX / JAR / .so / EXE / .NET/IL2CPP / 固件 / Android / iOS / Windows / Linux
- 前置：未在 README 中找到

### zhizhuodemao/frida-mcp  ★126

- README：`README.md`
- 安装：
  - `git clone http://git.dev.sh.ctripcorp.com/octopus/frida-mcp.git`
  - `pip install -r requirements.txt`
  - `pip install -e .`
- 启动：
  - `├── config.json           # Optional Frida server configuration`
  - `cd frida-mcp`
  ```bash
  adb push frida-server /data/local/tmp/
  adb shell "chmod 755 /data/local/tmp/frida-server"
  adb shell "su -c /data/local/tmp/frida-server &"
  ```
  - `├── config.json           # 可选的 Frida 服务器配置`
  - ``config.json` 文件包含可选的 Frida 服务器配置：`
  - `adb shell ps | grep frida`
- MCP：
  ```json
  {
    "mcpServers": {
      "frida": {
        "command": "python",
        "args": ["C:\\Users\\YourName\\frida-mcp\\frida_mcp.py"],
        "transport": "stdio"
      }
    }
  }
  ```
  ```json
  {
    "mcpServers": {
      "frida": {
        "command": "python",
        "args": ["/home/username/frida-mcp/frida_mcp.py"],
        "transport": "stdio"
      }
    }
  }
  ```
  ```json
  {
    "mcpServers": {
      "frida": {
        "command": "python",
        "args": ["C:\\Users\\你的用户名\\frida-mcp\\frida_mcp.py"],
        "transport": "stdio"
      }
    }
  }
  ```
  ```json
  {
    "mcpServers": {
      "frida": {
        "command": "python",
        "args": ["/home/用户名/frida-mcp/frida_mcp.py"],
        "transport": "stdio"
      }
    }
  }
  ```
  - `%APPDATA%\Claude\claude_desktop_config.json`
  - `~/.config/claude/claude_desktop_config.json`
- 支持：Android / Windows / macOS / Linux / Web/JS / Frida / MCP
- 前置：
  - Python 3.8+
  - Android 设备 (root)
  - The config.json file contains optional Frida server configuration:
  - server_port: Port for Frida server communication
  - 查看 requirements.txt
  - requirements.txt: 传统依赖文件

### 0xhackerfren/frida-game-hacking-mcp  ★93

- README：`README.md`
- 安装：
  - `pip install frida-game-hacking-mcp`
  - `git clone https://github.com/0xhackerfren/frida-game-hacking-mcp.git`
  - `pip install -e .`
  - `pip install frida frida-tools mcp pillow`
  - `pip install pywin32`
- 启动：`cd frida-game-hacking-mcp`
- MCP：
  ```json
  {
    "mcpServers": {
      "frida-game-hacking": {
        "command": "python",
        "args": ["-m", "frida_game_hacking_mcp"]
      }
    }
  }
  ```
  - `claude_desktop_config.json`
- 支持：EXE / Android / iOS / Windows / macOS / Linux / Web/JS / Frida / Cheat Engine / MCP
- 前置：
  - Python 3.10+
  - Frida 16.0+
  - pywin32, pillow (Windows, for screenshot features)

### Wtrwx/vesper  ★86

- README：`README.md（纯英文长文件，仅取前 400 行）`
- 安装：`uv sync --frozen --all-extras --no-editable`
- 启动：`.venv/bin/vesper --config /absolute/path/to/vesper/vesper.local.toml`
- MCP：未在 README 中找到
- 支持：Mach-O / iOS / Windows / macOS / Linux / Web/JS / IDA Pro / GDB/LLDB / Frida / Hex-Rays / MCP
- 前置：
  - The Python package includes the compiled Frida agent. Basic SSH, UI and runtime
  - inspection does not require Node.js, Theos or IDA. Rootless jailbreaks are the
  - From the repository root:
  - The summary contains session_id at the capture root and snapshot_id,
  - accessibility-container nodes when exposed. backend="accessibility" selects
  - *screen UIKit points and need no Frida attach when no observation is requested.
  - with include_text: true when needed. Call frida_detach when finished.
  - primary target. ARM64e tweak builds require an appropriate Apple toolchain on

### s4dp4nd4/frida-c2-mcp  ★70

- README：`README.md`
- 安装：未在 README 中找到
- 启动：未在 README 中找到
- MCP：`gemini mcp add --transport http frida-c2-mcp http://<DEVICE_IP>:6767/mcp`
- 支持：APK / .so / Android / iOS / Web/JS / Frida / jadx / MCP
- 前置：
  - An MCP server with streamable HTTP transport that runs Frida's dynamic instrumentation entirely on-device — no client-side tooling required.
  - Security controls (root/jailbreak detection, SSL pinning, etc.) are bypassed dynamically.
  - The iOS port required custom-compiling an entire Python 3.12 toolchain for arm64, since none of these packages were available for rootless jailbroken iOS:

### crissyfield/super-trouper  ★68

- README：`README.md`
- 安装：
  - `brew install --cask crissyfield/tap/super-trouper`
  - `npm install -g @crissyfield/super-trouper`
  - `go install github.com/crissyfield/super-trouper@latest`
- 启动：
  ```bash
  export CGO_CFLAGS="-I/path/to/frida-core-devkit/include"
  export CGO_LDFLAGS="-L/path/to/frida-core-devkit/lib"
  ```
- MCP：
  ```json
  {
    "mcpServers": {
      "super-trouper": {
        "command": "super-trouper"
      }
    }
  }
  ```
  ```json
  {
    "mcpServers": {
      "super-trouper": {
        "command": "npx",
        "args": ["-y", "@crissyfield/super-trouper"]
      }
    }
  }
  ```
  ```json
  {
    "mcpServers": {
      "super-trouper": {
        "command": "docker",
        "args": ["run", "-i", "--rm", "ghcr.io/crissyfield/super-trouper"]
      }
    }
  }
  ```
- 支持：.NET/IL2CPP / macOS / Linux / Web/JS / Frida / MCP
- 前置：
  - Single Go binary — no Python, Node, or Frida CLI tooling required on your host
  - Powered by Frida 17.x — statically linked against Frida Core DevKit v17.23.3

### RedRiveRR/reveng-nexus  ★1

- README：`README.md`
- 安装：`uv venv "$base\venv" --python 3.12`
- 启动：
  ```bash
  & $nx --config $cfg --check-config        # static diagnostics: missing paths, tools, env vars
  & $nx --config $cfg providers check       # starts each provider on its own (first run downloads pinned packages)
  & $nx --config $cfg analyze "$env:USERPROFILE\RevEngNexus\workspace\sample.elf" --compare
  & $nx --config $cf...
  ```
  - `reveng-nexus --config … serve --transport http --port 8765`
- MCP：
  ```bash
  claude mcp add --scope user reveng-nexus -- "$env:LOCALAPPDATA\RevEngNexus\venv\Scripts\reveng-nexus.exe" `
      --config "$env:LOCALAPPDATA\RevEngNexus\config\providers.yaml" serve
  claude mcp get reveng-nexus      # expect: Status ✔ Connected
  ```
  - `.mcp.json`
- 支持：PE / ELF / Mach-O / APK / DEX / .so / EXE / Android / Windows / macOS / Linux / Web/JS / Ghidra / IDA Pro
- 前置：
  - Prerequisites: Python 3.11+ (3.12 tested), uv (provides uvx),
  - a JDK 21+, and Ghidra 12.x
  - model weights keep their own licences (GPL-3.0 for Binary Ninja MCP, none at all for

## plugin（7）

### JusticeRage/Gepetto  ★3494

- README：`README.md`
- 安装：
  ```bash
  pip install ida-hcli
  hcli plugin install gepetto
  ```
  - `[/path/to/python] -m pip install -r requirements.txt`
- 启动：未在 README 中找到
- MCP：未在 README 中找到
- 支持：.so / Windows / macOS / Linux / IDA Pro / Hex-Rays
- 前置：
  - Install the required packages to IDA's Python installation. Find which interpreter IDA is using by checking the following registry key:
  - Any local model exposed through Ollama (will not appear if Ollama is not running)
  - Any local model exposed through LM Studio (will not appear if LM Studio Developer server is not running)
  - are usually not free (although not very expensive) and you will need to set up a
  - providers are registered at load time, so a new key or a new file needs a
  - The plugin requires access to the HexRays decompiler to function.

### gaasedelen/lighthouse  ★2617

- README：`README.md`
- 安装：未在 README 中找到
- 启动：未在 README 中找到
- MCP：未在 README 中找到
- 支持：.so / Windows / macOS / Linux / IDA Pro / Binary Ninja / Frida / Hex-Rays
- 前置：
  - Lighthouse can be installed through the plugin manager on Binary Ninja, supporting v3.5 and newer.
  - Open Binary Ninja's plugin manager by navigating the following submenus:
  - Nag Vector35 to fix HLIL highlighting (bug) in Binary Ninja

### mandiant/flare-ida  ★2452

- README：`README.md`
- 安装：未在 README 中找到
- 启动：未在 README 中找到
- MCP：未在 README 中找到
- 支持：Mach-O / IDA Pro
- 前置：未在 README 中找到

### bootleg/ret-sync  ★2418

- README：`README.md（纯英文长文件，仅取前 400 行）`
- 安装：`apt install gradle`
- 启动：`gradle -PGHIDRA_INSTALL_DIR=$GHIDRA_DIR`
- MCP：未在 README 中找到
- 支持：.so / EXE / .NET/IL2CPP / 固件 / Windows / Ghidra / IDA Pro / Binary Ninja / x64dbg / WinDbg / GDB/LLDB / Hex-Rays
- 前置：
  - IDA and GDB plugins require a valid Python setup. Python 2 (>=2.7) and Python
  - IDA 9.2+ is required. For older versions please checkout project prior to ida9.2 tag from available Tags.
  - *ret-sync requires Binary Ninja version 2.2 at minimum as well as Python 3
  - (Python 2 is not supported).
  - (WinDbg/GDB/LLDB/OllyDbg/OllyDbg2/x64dbg) with a disassembler (IDA/Ghidra/Binary Ninja).
  - ext_bn/retsync: Binary Ninja plugin
  - C:\Program Files\IDA Pro 7.4\plugins
  - E.g. ghidra_9.1_PUBLIC_20191104_retsync.zip is for Ghidra 9.1 Public.

### keystone-engine/keypatch  ★1886

- README：`README.md`
- 安装：
  - `pip install keystone-engine`
  - `pip install six`
- 启动：未在 README 中找到
- MCP：未在 README 中找到
- 支持：.so / Windows / macOS / Linux / IDA Pro / Hex-Rays
- 前置：
  - On Windows, the folder is at C:\Program Files (x86)\IDA 6.9\plugins
  - Based on Python, so it is easy to install as no compilation is needed.

### gaasedelen/tenet  ★1549

- README：`README.md`
- 安装：未在 README 中找到
- 启动：未在 README 中找到
- MCP：未在 README 中找到
- 支持：Windows / macOS / Linux / Ghidra / IDA Pro / Binary Ninja / Hex-Rays
- 前置：
  - This plugin is only supported for IDA 7.5 and newer.
  - Binary Ninja support

### noobexon1/FridaForge  ★10

- README：`README.md`
- 安装：`pip install pytest build`
- 启动：
  - `python build/build.py         # writes dist/fridaforge-binja-*.zip, dist/fridaforge-ida-*.zip and dist/fridaforge-ghidra-*.zip`
  - `python build/bump_version.py X.Y.Z`
- MCP：未在 README 中找到
- 支持：.so / Android / Web/JS / Ghidra / IDA Pro / Binary Ninja / Frida
- 前置：
  - *Generate Frida scripts directly from IDA Pro, Binary Ninja, and Ghidra. ⚡
  - 🧰 Three hosts, one experience — identical features, hotkeys, and menus in IDA Pro, Binary Ninja, and Ghidra
  - Find your user plugins directory by running this in Binary Ninja's Python console:
  - Restart Binary Ninja.
  - Prerequisites: Ghidra 11.3 or later (PyGhidra ships bundled; no extra install needed).

## rea（3）

### morluto/rea  ★479823

- README：`README.md`
- 安装：
  - `npx rea-agents setup`
  - `npm install --global rea-agents`
  - `npx rea-agents@latest setup`
  - `npm install --global`
  - `bun add --global`
- 启动：
  - `npx -y rea-agents@latest analyze-javascript-application /absolute/path/to/app --json`
  - `rea --help`
- MCP：未在 README 中找到
- 支持：.so / .NET/IL2CPP / 固件 / Android / Windows / macOS / Linux / Web/JS / Ghidra / IDA Pro / Hopper / Hex-Rays / MCP
- 前置：
  - Build a local environment from a recorded web session or a Linux desktop app
  - so an agent can practice a task and check its result.
  - Build an RL environment with REA.
  - REA starts Hopper when an operation needs it. On macOS, a first-run dialog may
  - Hopper manually if needed. See

### storytold/craft-anything  ★44151

- README：`README.md（纯英文长文件，仅取前 400 行）`
- 安装：
  - `sudo apt-get install build-essential libxkbcommon-dev libxkbcommon-x11-0 libwayland-dev libx11-dev libxrandr-dev libxi-dev libgl1-mesa-dev libgtk-3-dev`
  - `git clone https://github.com/storytold/craft-anything && cd craft-anything`
  - `cargo install --path apps/craft-anything-cli         # the CLI, as `craft-anything-cli``
  - `curl -fLO "https://github.com/storytold/craft-anything/releases/download/v$ver/craft-anything-cli-$ver-macos-universal.zip"`
  - `npm install --ignore-scripts`
- 启动：
  - `craft-anything-cli mcp                                        # serve them to any MCP client`
  - `cargo run --release -p craft-anything                # the desktop app`
  - `~/.local/bin/craft-anything-cli --version`
  - `xcrun stapler validate "craft-anything-<ver>-macos-universal.dmg"`
  - `craft-anything-cli setup`
- MCP：未在 README 中找到
- 支持：WASM / .so / .NET/IL2CPP / 固件 / Android / Windows / macOS / Linux / Web/JS / Ghidra / MCP
- 前置：
  - Requires Rust 1.97 or newer (a dependency needs it; rustup update). On Debian or Ubuntu,
  - 320 tools, each one a CLI command and an MCP tool, so any agent can drive the same engine the app uses. No AI is needed to inspect.
  - Building needs a coding agent on your computer. Claude Code is supported first: Craft
  - the desktop app also needs:
  - Building needs a coding agent signed in on your computer (see AI); doctor says what's
  - Versions after 0.2.0 include the command-line tool in the app, so builds don't need the separate
  - zip. You only need it to use the command line without the app.

### bbylw/rea-cn  ★984

- README：`README.md`
- 安装：
  - `npx rea-agents setup`
  - `npm install --global rea-agents`
  - `npx rea-agents@latest setup`
  - `npm install --global`
  - `bun add --global`
- 启动：
  - `npx -y rea-agents@latest analyze-javascript-application /absolute/path/to/app --json`
  - `rea --help`
- MCP：未在 README 中找到
- 支持：APK / .NET/IL2CPP / 固件 / Android / Windows / macOS / Linux / Web/JS / Ghidra / IDA Pro / Hopper / Hex-Rays / MCP
- 前置：
  - 设置流程会向智能体注册 REA，并安装匹配的工作流指引。原生分析可以使用已有的 Hopper、Ghidra、IDA 或 Kuna；设置流程也可以在你批准后安装 Hopper。静态 JavaScript 分析不需要原生分析引擎。
  - 如果需要经常使用，可以安装 rea 命令：
  - 原生分析需要先配置分析提供方。原生命令、提供方选择、快照和脚本用法见 CLI 与 Evidence 指南。
  - Linux 系统要求
  - 支持的格式与运行要求
  - 深入的原生分析需要其中一个引擎。静态 JavaScript 和 .NET 检查不需要原生分析引擎。设置流程可以在你批准后安装 Hopper；Ghidra、IDA 和 Kuna 则使用已有安装。见提供方设置。
  - REA 会在操作需要时启动 Hopper。在 macOS 上，首次运行时可能会出现对话框，让你选择演示模式或激活许可证。见 Hopper 启动与故障排查。
  - 可以先阅读网站上的实操指南。具体选项、前提条件和结果契约见：

## skill（12）

### zhaoxuya520/reverse-skill  ★45306

- README：`README.md`
- 安装：`git clone https://github.com/zhaoxuya520/reverse-skill.git`
- 启动：
  - `powershell -NoProfile -ExecutionPolicy Bypass -File skills/scripts/test-routing.ps1`
  - `powershell -NoProfile -ExecutionPolicy Bypass -File skills/scripts/verify-routing-coherence.ps1`
  - `powershell -NoProfile -ExecutionPolicy Bypass -File skills/scripts/smoke.ps1`
  - `powershell -NoProfile -ExecutionPolicy Bypass -File skills/scripts/extract-summaries.ps1 -Check`
  - `│   ├── ida-reverse/ radare2/ reverse-engineering/ malware-analysis/`
- MCP：未在 README 中找到
- 支持：ELF / APK / .so / EXE / .NET/IL2CPP / 固件 / Android / iOS / Windows / macOS / Linux / Web/JS / Ghidra / IDA Pro
- 前置：
  - Java / JDK — for jadx and apktool
  - Node.js 22.12+ — for JS toolchain and MCP servers
  - Python 3.x — for Frida and helper scripts
  - A code AI client — Claude Code, Codex, Cursor, OpenCode, or another compatible client
  - APK, ELF, JS, PCAP, and CTF tasks each need different playbooks

### rehan-remade/universal-modder  ★9897

- README：`README.md`
- 安装：
  - `uv tool install git+https://github.com/rehan-remade/universal-modder     # or: pipx install git+...`
  - `opencode plugin add`
- 启动：`um kb search "grand theft auto"                 # before you start: prior art (works outside the repo too)`
- MCP：
  - `.cursor/mcp.json`
  - `.mcp.json`
  - `.vscode/mcp.json`
- 支持：.so / DLL / .NET/IL2CPP / Windows / Linux / Ghidra / IDA Pro / Frida / Cheat Engine / dnSpy/ILSpy / MCP
- 前置：
  - You also need Git, Python 3.10+ and ffmpeg. uv is recommended. Blender is needed for 3D → sprite renders.
  - fal MCP server when FAL_KEY is set and none is configured. A clone doesn't need it. See

### ljagiello/ctf-skills  ★3803

- README：`README.md`
- 安装：`npx skills add ljagiello/ctf-skills`
- 启动：
  - `bash scripts/install_ctf_tools.sh all`
  ```bash
  bash scripts/install_ctf_tools.sh python
  bash scripts/install_ctf_tools.sh pat
  bash scripts/install_ctf_tools.sh apt
  bash scripts/install_ctf_tools.sh brew
  bash scripts/install_ctf_tools.sh gems
  bash scripts/install_ctf_tools.sh go
  bash scripts/install_ctf_tools.sh manual
  ```
  - `bash scripts/install_ctf_tools.sh --dry-run all`
  - `bash scripts/install_ctf_tools.sh --verify`
- MCP：未在 README 中找到
- 支持：PE / APK / DEX / WASM / .NET/IL2CPP / Android / Windows / Linux / radare2/rizin / Unicorn/Qiling / mitmproxy/Burp / MCP
- 前置：
  - Two setup strategies depending on your workflow:
  - ### Pre-install (recommended before competitions)
  - Use the central installer entrypoint:
  - Run a narrower mode when you only want one tool group:
  - Preview what would be installed (skips already-present packages):
  - Verify what's already installed:
  - Use --force to reinstall everything regardless of what's already present. Install logs are saved to ~/.ctf-tools/.
  - The full package lists now live in scripts/install_ctf_tools.sh.

### yetone/native-feel-skill  ★1973

- README：`README.md`
- 安装：`npx skills add yetone/native-feel-skill -g`
- 启动：
  - `doesn't pass for a real Mac app. Where do I start?`
  - `native popovers, sub-200ms launch — Electron has a ceiling`
  - `- Cold-start budget?  (<100ms → build native instead)`
  ```bash
  - Extension ecosystem? (yes → need the Node layer)
  - Runway?             (<3mo → start on Electron)
  ```
  - `│ Node backend      single long-lived process      │`
  - `Want to start with the seam — where to draw the cross-`
  - `└── ship-readiness.md                   # 75-item launch audit`
- MCP：未在 README 中找到
- 支持：.so / iOS / Windows / macOS / Linux / Web/JS
- 前置：未在 README 中找到

### 1llu50ry/Decompile  ★616

- README：`README.md（纯英文长文件，仅取前 400 行）`
- 安装：
  - `curl -fsSL https://raw.githubusercontent.com/1llu50ry/Decompile/main/install.sh | sh`
  - `npm install -g https://github.com/1llu50ry/Decompile/releases/latest/download/decompile.tgz && decompile --help               # install the command permanently`
  ```bash
  git clone https://github.com/1llu50ry/decompile && cd decompile
  npm install && npx tsc
  ```
  - `--install-node`
- 启动：
  - `npx -y decompile@latest setup -i --npx`
  - `npx -y https://github.com/1llu50ry/Decompile/releases/latest/download/decompile.tgz setup`
  ```bash
  npx -y https://github.com/1llu50ry/Decompile/releases/latest/download/decompile.tgz setup -i                           # interactive picker (42 agents)
  npx -y https://github.com/1llu50ry/Decompile/releases/latest/download/decompile.tgz setup --all-detected               # every detected agent
  npx -y https://github.c...
  ```
  - `docker compose up`
  - `B3[Cheat Engine · Frida]`
  - `decompile setup`
  - `setup -i`
  - `--version v0.0.1`
- MCP：未在 README 中找到
- 支持：PE / ELF / Mach-O / APK / DEX / JAR / WASM / .so / DLL / EXE / .NET/IL2CPP / 固件 / Android / iOS
- 前置：
  - Aggregates 60+ RE / debug MCP backends behind one connection — smart_decompile picks IDA when running, falls back to Ghidra, then Binary Ninja, then radare2.
  - Needs Node.js 24+ for the MCP server (how to get it). Pick one:
  - RE programs into ~/.decompile/tools (~1.5 GB): Ghidra + Java 21, radare2, UPX, x64dbg (Windows),
  - our bridge plugins into IDA / Binary Ninja / Cheat Engine when those are installed (they are commercial, so not downloaded).
  - Zero-dependency Node TypeScript. No Python, no Ghidra, no IDA needed.

### cellebrite-labs/ghidra-rpc  ★402

- README：`README.md`
- 安装：`uv tool install /path/to/ghidra-rpc`
- 启动：`ghidra-rpc start --project /tmp/work.gpr --headless`
- MCP：未在 README 中找到
- 支持：APK / DEX / .so / Android / Windows / macOS / Linux / Ghidra
- 前置：未在 README 中找到

### index-login/MobileRE-Skill  ★293

- README：`README.md`
- 安装：`pip install -r requirements.txt`
- 启动：
  - `│               Frida 动态 Hook 模块（skill scripts/）        │`
  ```bash
  │  jadx-mcp  — AI 直接读 Java 源码反编译                      │
  │  ghidra-mcp — AI 直接反汇编/调试二进制                      │
  ```
  - `│       ├── frida-mobile-security/   # 动态分析总控（Frida + jadx/ghidra MCP）`
  - `│       │   └── scripts/             # Frida JS 模块（由 frida -l 加载）`
  - `├── tools/                           # 独立工具（py/bat/jar，无 Frida 依赖）`
  - `│   ├── frida_run.py                 # 非交互 Frida 运行（无人值守）`
  - `│   ├── emu_setup.py / emu_setup_template.py  # 仿真 setup 助手库 / --setup 脚本骨架`
  - `├── kilo.json                       # MCP 配置（jadx-mcp / ghidra-mcp，本地保留，不入库）`
  ```bash
  adb push frida-server-<版本>-android-arm64 /data/local/tmp/fuckserver
  adb shell "chmod 755 /data/local/tmp/fuckserver"
  adb shell "su -c '/data/local/tmp/fuckserver -D'"
  ```
  ```bash
  adb push AndKittyInjector /data/local/tmp/AndKittyInjector
  adb shell "chmod 755 /data/local/tmp/AndKittyInjector"
  ```
  ```bash
  adb push gdbserver64 /data/local/tmp/gdbserver64
  adb shell "chmod 755 /data/local/tmp/gdbserver64"
  ```
- MCP：未在 README 中找到
- 支持：ELF / Mach-O / APK / IPA / DEX / .so / Android / Web/JS / Ghidra / IDA Pro / GDB/LLDB / Frida / jadx / Unicorn/Qiling
- 前置：
  - 你只需要用一句话描述需求，AI 按决策树自动完成整个分析流程：
  - Dex2C/VMP 分析：hook 优先拿数据 → unidbg 复现算法 → Ghidra 伪代码，不需要 IDA 重工具
  - fsmon_run.py 与检测项均以 root（su -c）运行；fsmon 默认路径 /data/local/tmp/fsmon-android-arm64（--fsmon-path 覆盖）。
  - 可观测 — 所有 hook 点必须有日志输出，不静默吞掉
  - 最小权限 — 只 hook 需要的目标，不做全量扫描
  - 可组合 — 模块通过 -l 参数自由组合，不互相依赖
  - 可复现 — 脚本能在其他设备上跑，不依赖特定路径硬编码

### tihanyin/REx-skill  ★126

- README：`README.md（纯英文长文件，仅取前 400 行）`
- 安装：
  - `curl -fsSL https://claude.ai/install.sh | bash`
  - `curl -fsSL https://raw.githubusercontent.com/tihanyin/REx-skill/main/install.sh | sh`
  - `git clone https://github.com/tihanyin/REx-skill && cd REx-skill`
  - `git clone https://github.com/tihanyin/REx-skill 2>/dev/null || git -C REx-skill pull`
  - `curl --proto '=https' --tlsv1.2 -sSf -L https://install.determinate.systems/nix | sh -s -- install --no-confirm`
- 启动：
  ```bash
  ./install.sh                              # into ~/.claude
  ./install.sh --prefix ~/.config/claude    # somewhere else
  ```
  - `nix develop ./devshell`
- MCP：未在 README 中找到
- 支持：PE / ELF / Mach-O / .so / 固件 / macOS / Linux / Ghidra / radare2/rizin / GDB/LLDB / Frida / Unicorn/Qiling / angr
- 前置：未在 README 中找到

### EncidXVII/claude-reverse-engineering-skill  ★66

- README：`README.md`
- 安装：
  ```bash
  /plugin marketplace add EncidXVII/claude-reverse-engineering-skill
  /plugin install reverse-engineering@reverse-engineering-skill
  ```
  ```bash
  claude plugin marketplace add EncidXVII/claude-reverse-engineering-skill
  claude plugin install reverse-engineering@reverse-engineering-skill
  ```
  - `git clone https://github.com/EncidXVII/claude-reverse-engineering-skill`
  ```bash
  npx skills add EncidXVII/claude-reverse-engineering-skill --skill reverse-engineering
  npx skills add EncidXVII/claude-reverse-engineering-skill --skill reverse-engineering -a codex -a cursor   # pick agents
  npx skills add EncidXVII/claude-reverse-engineering-skill --skill reverse-engineering -g                   # u...
  ```
  - `npx skills add`
  - `pip install`
- 启动：
  - `I have a stripped ELF from a CTF (./crackme). What does the password check do?`
  - `python tests/test_scripts.py`
- MCP：未在 README 中找到
- 支持：PE / ELF / Mach-O / APK / IPA / DEX / WASM / .so / DLL / EXE / .NET/IL2CPP / 固件 / Android / iOS
- 前置：
  - Required: Python 3.8+ and an agent with shell access.
  - Light on context. One short SKILL.md; the 14 playbooks load only when a task needs them, so the skill costs almost nothing until it's used.
  - Just describe the task — the skill loads automatically. No special syntax needed.
  - Every command in a playbook must be non-interactive.

### hkmodd/ps2-recomp-Agent-SKILL  ★52

- README：`README.md`
- 安装：
  - `cmake --build`
  - `cmake --build build64`
- 启动：`Start at Phase 0 — detect my build config and report before doing anything.`
- MCP：未在 README 中找到
- 支持：ELF / EXE / Windows / Ghidra / MCP
- 前置：
  - Python 3.x: Optional — only needed if using helper scripts.
  - Ghidra 11.4.2:
  - Crucial: Ensure mcp_config.json inside your AI environment (Cursor/Antigravity) is configured to connect to the local GhydraMCP server. This allows the *Agent* to drive Ghidra, not you!
  - Skill Placement: Place the ps2-recomp-Agent-SKILL/ folder inside your root PS2Recomp workspace, alongside ps2xRecomp and ps2xRuntime.
  - For the agent to work flawlessly, your machine must have the following ready:
  - Visual Studio (C++ Desktop Workload): Required for the MSBuild native tools and vcvars64 environment.
  - CMake: Ensure CMake is installed and available in your PATH. (Usually bundled with the VS CMake tools above).
  - Installed with the EmotionEngine Reloaded Plugin.

### nesaon03/XYREVERSE  ★18

- README：`README.md`
- 安装：未在 README 中找到
- 启动：未在 README 中找到
- MCP：未在 README 中找到
- 支持：.NET/IL2CPP / Windows / Ghidra / IDA Pro / x64dbg / WinDbg / Frida / MCP
- 前置：未在 README 中找到

### fanximing111/Reverse-Engineering-Assistant-Prompt  ★1

- README：`README.md`
- 安装：未在 README 中找到
- 启动：`python tools/bin_info.py C:\Windows\System32\notepad.exe`
- MCP：未在 README 中找到
- 支持：PE / ELF / Mach-O / EXE / Windows / Ghidra / IDA Pro / x64dbg / Frida / Unicorn/Qiling / angr
- 前置：
  - 需要维护自有程序补丁与兼容性的开发者
  - Python ≥ 3.8 即可运行，无需安装任何第三方库。

## tool（3）

### NationalSecurityAgency/ghidra  ★101450

- README：仓库目录下没有 README 文件（可能尚未克隆完整），以下各项均未在 README 中找到。

### ivRodriguezCA/RE-iOS-Apps  ★2922

- README：仓库目录下没有 README 文件（可能尚未克隆完整），以下各项均未在 README 中找到。

### woq/elang-re  ★0

- README：`README.md`
- 安装：
  ```bash
  git clone <本仓库> elang-re; cd elang-re
  pip install -e .[frida]          # 或者不装，直接 python elang-re.py ...
  ```
- 启动：
  ```bash
  python elang-re.py parse $exe [--json out.json]          # 概览 / 支持库 / krnln / DLL 命令表 / 控件事件
  python elang-re.py dll-calls $exe --api WriteProcessMemory
  python elang-re.py dll-calls $exe --func _按钮1_被单击     # 某个事件函数里直接调的 DLL 命令
  ```
  ```bash
  python elang-re.py dll-trace --pid 1234 --secs 120 [--skip Sleep,GetTickCount]
  python elang-re.py spy --pid 1234 --secs 180
  ```
  ```bash
  │   ├── dll_trace.py          Frida：钩 Jmp_MCallDllCmd
  │   └── spy.py                Frida：钩 ntdll 跨进程写 / 申请 / 建线程
  ```
  - `├── tests/test_sandbox.py     python tests/test_sandbox.py（ELANG_SAMPLE=<exe> 时加跑静态解析）`
- MCP：未在 README 中找到
- 支持：PE / DLL / EXE / Windows / Linux / Web/JS / Ghidra / IDA Pro / Frida / MCP
- 前置：
  - 1,664 个控件 / 504 个事件函数；回灌 Ghidra 621 个函数名（含 80 个 DLL 薄包装）、312 条 DLL 注释，失败 0。

## workbench（1）

### LING71671/open-reverselab  ★1397

- README：`README.md`
- 安装：
  - `git clone --recurse-submodules https://github.com/LING71671/open-reverselab.git`
  - `uv sync --project tools/skills/mcp/ReverseLabToolsMCP`
  - `pnpm install --frozen-lockfile`
- 启动：
  ```bash
  python scripts/misc/kb_router.py "JWT" --track blue
  python scripts/misc/desktop_kb.py list --track both
  ```
  ```bash
  uv run --project tools/skills/mcp/ReverseLabToolsMCP python scripts/misc/mcp_smoke_check.py --write-report
  python scripts/misc/lab_healthcheck.py
  python scripts/misc/ai_toolcheck.py --board misc
  ```
  - `python scripts/misc/public_release_check.py`
- MCP：未在 README 中找到
- 支持：PE / APK / EXE / Android / Windows / macOS / Linux / Ghidra / radare2/rizin / x64dbg / Frida / MCP
- 前置：
  - Install Python 3.11 or newer and make the python command available on PATH. Windows also needs the Microsoft Edge WebView2 runtime.
  - With Node 22+, pnpm, Python, Rust, and the platform Tauri prerequisites installed:
