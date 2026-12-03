# suifei/fridare

- 链接：https://github.com/suifei/fridare
- ★ Stars：1,001 ｜ 语言：Go ｜ 许可证：MIT ｜ 最近推送：2026-11-02
- 一句话定位：Frida 重打包工具：改掉 frida-server 的特征字符串与端口，让插桩在检测 Frida 的 App 上不那么显眼。

## 核心能力
- 重打包 frida-server / frida-gadget，修改内置特征字符串
- 支持自定义端口与名称，规避基于默认特征的扫描
- 覆盖 iOS 与 Android 两个平台
- Go 实现，命令行操作，产出可直接替换的二进制

（无 README，基于元数据推断）

## 适用场景
- 目标 App 检测 Frida 特征导致附加失败
- 做移动端安全测试需要在隐蔽性上多走一步
- 研究插桩框架的检测与反检测

## 使用入口
见仓库 README
