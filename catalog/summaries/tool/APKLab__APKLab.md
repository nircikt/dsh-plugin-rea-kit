# APKLab/APKLab

- 链接：https://github.com/APKLab/APKLab
- ★ Stars：4,079 ｜ 语言：TypeScript ｜ 许可证：AGPL-3.0 ｜ 最近推送：2026-07-16
- 一句话定位：把 apktool、jadx、uber-apk-signer 等 Android 逆向工具打包成 VS Code 插件，在编辑器里完成反编译、改 smali、重打包与签名。

## 核心能力
- VS Code 内一键反编译 APK，反编译结果直接作为工程打开，支持 smali 语法高亮与跳转
- 集成 apktool、jadx、uber-apk-signer、smalidea，重打包与签名全在编辑器里闭环
- 支持 HTTPS 流量抓包调试，配合动态分析定位加密逻辑
- 面向恶意样本分析场景，可在隔离环境里快速拆包比对

（无 README，基于元数据推断）

## 适用场景
- 日常改 APK 只为去掉广告、改配置，不想在命令行里来回切工具
- 分析 Android 恶意样本，需要在编辑器里边看 smali 边改边验证
- 团队里有人不熟 apktool 参数，希望用图形化流程统一操作

## 使用入口
见仓库 README
