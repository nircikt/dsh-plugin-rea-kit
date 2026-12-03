# ax/apk.sh

- 链接：https://github.com/ax/apk.sh
- ★ Stars：3,871 ｜ 语言：Shell ｜ 许可证：GPL-3.0 ｜ 最近推送：2026-01-26
- 一句话定位：把 Android 逆向里最重复的活自动化：拉包、解码、重打包、打补丁，一条命令走完。

## 核心能力
- 封装 apktool/jadx 等工具，自动完成 pull → decode → build → sign 全流程
- 支持 split APK 合并处理，适配现代分发形态
- 内置 Frida Gadget 注入与 Objection 集成，动态分析开箱可用
- 纯 shell 脚本，依赖少，易于嵌进自己的流水线

（无 README，基于元数据推断）

## 适用场景
- 频繁改同一个 APK，想把重复命令固化成脚本
- 需要给 App 注入 Frida Gadget 做动态分析
- CI 里自动化解包与重打包验证

## 使用入口
见仓库 README
