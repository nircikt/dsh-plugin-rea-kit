---
name: rea-triage
description: 逆向任务的开工流程：先判目标类型、再查本机能力、最后才动手。用 rea_kit_plan / rea_kit_doctor 把「能不能做」变成有证据的结论，避免一头扎进反编译器。
whenToUse: 用户说「分析/逆向/破解/看看这个程序/这个 APK 怎么实现的」但还没定技术路线时；或上一次分析卡住、怀疑是环境问题而不是目标问题时。
---

# 逆向开工：三问三查

逆向任务最常见的浪费不是分析，是**用错工具**：拿 Ghidra 去解一个 Electron 应用，或者在没有 JDK 的机器上等 JADX。
开工前先花 30 秒把下面三件事变成事实，而不是假设。

## 一、判目标：这次到底在逆什么

| 手上是什么 | 走哪条路 | 判定信号 |
|---|---|---|
| `.exe / .dll / .so / .dylib / 无壳二进制` | native | `file` 说是 PE/ELF/Mach-O；有导入表、有节区 |
| `APK / AAB / dex / smali` | android | zip 里有 `classes*.dex`、`AndroidManifest.xml` |
| `app.asar / resources/app / 一堆 .js` | web | 目录里有 `package.json` + `main`/`renderer`，或 Electron 特征文件 |
| `Unity` 游戏 / `global-metadata.dat` | game | 有 `UnityPlayer.dll`、`il2cpp`、`*_Data/` |
| `.bin / .img / 固件包 / 路由器 dump` | firmware | `binwalk` 能切出 squashfs、UEFI、ROM 头 |
| 可疑样本 / `需要判断是不是恶意的` | malware | 用户不知道它是什么，或来源不可信 |

不确定就调用：

```
rea_kit_plan { target: "<用户原话或文件类型>", question: "<用户想知道的>" }
```

它会返回：REA 这类目标能给出什么、本机缺什么、先试哪几个工具、以及索引里能补位的仓库。

## 二、查本机：现在到底能做什么

```
rea_kit_doctor {}
```

只看 `FAIL` 和与你目标相关的 `warn`。三条铁律：

1. **Node 版本不达标**（需 `^22.23.4 || ^24.22.1 || >=26.12.1`）——引擎根本起不来，先解决这个，别去调工具参数。
2. **没有 JDK / JADX** —— Android 反编译不可用，但**签名、manifest、Flutter 元数据仍是静态可读的**，可以先交付这部分证据。
3. **没有 Ghidra / IDA / Hopper** —— 原生反编译不可用，但静态检查（导入表、加固标志、DWARF、依赖）照常，能答的问题先答掉。

## 三、查工具：这次该先调哪个

```
rea_kit_tools { filter: "binary" }     # 看当前会话真正注册了哪些上游工具
rea_kit_status {}                       # 引擎起没起、为什么没起
```

上游启用了 hot-cold 目录时，初始只广告少数工具，其余要在用到时加载；`rea_kit_call { tool, arguments }` 可以直接按名字调用，不必等它被广告。

## 交付纪律（很重要）

- REA 的每个结果都带 `observed / derived / inferred` 置信度与 limitations。**原样转述，不要升级成事实**，尤其不要说「源码就是这样的」。
- 反编译产物是伪代码，不是源码；标识符、宏、类型、注释都已丢失。
- 任何「行为结论」至少要有两处独立证据（例如字符串 + 调用点，或伪代码 + 动态观察）。
- 不要在未备份的原目录里跑分析；先复制到临时目录，恶意样本尤其如此。

## 常见死法

| 现象 | 真身 | 处理 |
|---|---|---|
| `rea_*` 工具一个都没有 | 引擎没起来（没有 rea / Node 版本不符） | `rea_kit_status` → `rea_kit_setup` |
| 调用超时 | 首次分析要拉起 Ghidra（默认 330 秒级） | 提高 `REA_GHIDRA_STARTUP_TIMEOUT_MS`，或先做静态检查 |
| 同一个 APK 两次结果不一致 | 打开了不同 target / 会话状态被复用 | 先 `close_binary`，再重新 `open_binary` |
| 输出被截断 | 超过 `REA_MCP_MAX_RESPONSE_BYTES` | 让上游缩小查询范围（按函数/按段），而不是加大上限 |
