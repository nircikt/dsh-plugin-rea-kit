---
name: rea-android
description: Android APK 逆向的落地流程：先静态拆包定性（签名、manifest、Flutter），再 JADX 定点看方法，最后按需 adb/Frida 动态验证。含 Windows 上 Apktool 的硬限制。
whenToUse: 目标是一个 .apk/.aab/dex，或用户问「这个 App 的登录/风控/加密是怎么做的」「这个包是不是被改过」。
---

# Android APK：先拆包，再定点

## 顺序

1. **不动引擎就能做的事，先做完**
   - `inspect_apk_signature`：v1/v2/v3/v3.1 签名者、证书指纹、密钥轮换、摘要自洽性。**判断「是否被二次打包」最快的一条路**。
   - 静态 manifest、Flutter 元数据、资源清单都是解析，不需要 JDK。
2. **反编译（需要 JDK + JADX）**
   - 先确认 `rea_kit_doctor` 里 `java` 与 `jadx` 是 `ok`。
   - 用 JADX 定点看方法：从入口 Activity、网络层、JNI 声明、字符串常量反推候选类。
   - `classes*.dex` 很多时按包名过滤，不要整包反编译。
3. **资源（需要 Apktool）**
   - Windows 硬限制：上游用 `execFile` 直接执行 `REA_APKTOOL_COMMAND`，`.bat/.cmd` 无法被这样执行（EINVAL）。所以 **Windows 上资源解码基本不可用，而 JADX 不受影响**。
   - 要资源就先在 Linux/macOS 上做，或直接解压 APK 取 `res/` 原始文件。
4. **动态（需要 adb / Frida）**
   - `adb` 系列工具做设备、包、进程、日志、截图、文件传输。
   - 加解密/风控这类问题，静态看完一定要动态确认：hook 关键方法，看真实入参与返回。

## 常见目标信号

| 线索 | 往往意味着 |
|---|---|
| `libflutter.so` / `libapp.so` | Flutter，Dart AOT；Java 层只有壳，逻辑在 `libapp.so` |
| `libil2cpp.so` / `global-metadata.dat` | Unity IL2CPP，先 dump 元数据再谈逻辑 |
| 大量 `native` 方法 + 短小 Java 壳 | 核心在 so，转 native 流程 |
| 签名自洽性失败 / 证书指纹与官方不同 | 二次打包、注入或重签 |
| `assets/` 里有大体积加密 blob | 运行时解密，重点看加载点 |

## 证据纪律

- 「这个字段是加密的」要有两处证据：静态看到的加密调用 + 动态抓到的密文/明文对照。
- 反编译方法不是源码：混淆后的名字（`a.a.a`）不能当语义，用调用关系与字符串定位。
- 不要在没有授权的设备/账号上做动态验证；先在模拟器或自有设备上复现。

## 常见坑

| 现象 | 真身 | 处理 |
|---|---|---|
| JADX 报 `Expected engine 0.7.1` | jadx 版本与 REA 桥不匹配 | 按上游 pin 的版本装，别升到最新 |
| Apktool 无版本、资源不可用 | Windows 无法执行 `.bat` | 换平台，或直接用 unzip 取资源 |
| 反编译只看到壳 | 加壳/DEX 保护 | 先脱壳（frida-dexdump 一类），再回来 |
| 设备能连但列表为空 | adb server 版本冲突 | `adb kill-server` 后重试，或指定 `REA_ADB_PATH` |
