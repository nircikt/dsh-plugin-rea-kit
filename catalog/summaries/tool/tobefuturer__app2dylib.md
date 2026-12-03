# tobefuturer/app2dylib

- 链接：https://github.com/tobefuturer/app2dylib
- ★ Stars：812 ｜ 语言：C++ ｜ 许可证：未声明 ｜ 最近推送：2017-05-04
- 一句话定位：把 iOS 应用的可执行文件转成 dylib，再注入回 App 里，从而实现运行时的整体控制。

## 核心能力
- 修改 Mach-O 类型，把主可执行文件改成动态库
- 生成配套的 loader，负责在新的可执行入口加载原逻辑
- 为后续注入调试、Hook 与替换实现铺路
- 命令行工具，处理流程明确

（无 README，基于元数据推断）

## 适用场景
- 需要在 iOS App 启动早期接管执行流程
- 做越狱环境下的深度改造与调试
- 给重打包流程打基础

## 使用入口
见仓库 README
