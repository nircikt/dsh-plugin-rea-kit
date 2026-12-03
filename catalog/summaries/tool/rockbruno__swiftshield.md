# rockbruno/swiftshield

- 链接：https://github.com/rockbruno/swiftshield
- ★ Stars：2,553 ｜ 语言：Swift ｜ 许可证：GPL-3.0 ｜ 最近推送：2022-11-20
- 一句话定位：Swift 代码混淆器：给 iOS 应用的符号、字符串与结构做改名和变形，提高被逆向的成本。

## 核心能力
- 按配置对 Swift/Objective-C 符号做重命名，保留调用关系正确
- 支持字符串混淆与结构改写，抵御静态分析
- 基于 SourceKit 解析源码，改动发生在编译前的语法层
- 以 CLI 形式运行，可接入 Xcode 构建流程

## 适用场景
- 上架前给 App 加一层反逆向保护
- 对关键业务逻辑所在模块做定向混淆
- 评估混淆对包体与性能的影响

## 使用入口
见仓库 README
