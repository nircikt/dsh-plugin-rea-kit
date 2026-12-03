# Konloch/bytecode-viewer

- 链接：https://github.com/Konloch/bytecode-viewer
- ★ Stars：15,730 ｜ 语言：Java ｜ 许可证：GPL-3.0 ｜ 最近推送：2026-10-30
- 一句话定位：Java 与 Android APK 的反编译工作台，内置多种反编译器可互相切换，边看反编译结果边改字节码。

## 核心能力
- 同时集成 CFR、Fernflower、Procyon、Krakatau、JADX 等多款反编译器，结果可对照
- 支持 smali/baksmali 与 dex2jar 流程，APK 与 JAR 都能拆
- 内置字节码编辑器与调试器，改完可直接保存回包
- 纯 Java 实现，跨平台，界面友好，适合当作日常主力工具

（无 README，基于元数据推断）

## 适用场景
- 需要比较不同反编译器对同一段字节码的输出差异
- 改 Java/Android 程序的逻辑后要立刻重打包验证
- 分析 Java 恶意样本，需要在 GUI 里交叉查看字节码与资源

## 使用入口
见仓库 README
