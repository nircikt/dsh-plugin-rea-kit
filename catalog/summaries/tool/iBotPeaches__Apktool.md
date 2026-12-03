# iBotPeaches/Apktool

- 链接：https://github.com/iBotPeaches/Apktool
- ★ Stars：27,385 ｜ 语言：Java ｜ 许可证：Apache-2.0 ｜ 最近推送：2026-11-23
- 一句话定位：Android APK 逆向的事实标准工具：反编译资源与 smali、改完再重新打包签名，几乎所有 Android 逆向流程的第一步。

## 核心能力
- 反编译 APK 到 smali 与可读资源，保留原始结构以便回编译
- 支持 9patch、arsc 资源表的正确解析与重建
- 回编译并可配合签名工具产出可安装包
- 命令行与 API 双形态，已被大量工具（含 APKLab、apkstudio）作为后端调用
- 跨平台，Java 实现，长期稳定维护

## 适用场景
- 需要改 APK 的资源、清单或 smali 逻辑
- 分析 App 的权限、组件与资源构成
- 给其他逆向工具链提供解包/回包能力

## 使用入口
见仓库 README
