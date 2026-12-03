# tobefuturer/restore-symbol

- 链接：https://github.com/tobefuturer/restore-symbol
- ★ Stars：1,335 ｜ 语言：Objective-C ｜ 许可证：未声明 ｜ 最近推送：2020-08-21
- 一句话定位：给被 strip 过的 iOS 应用还原符号表：把只剩地址的可执行文件重新变成带函数名的可读产物。

## 核心能力
- 依据 Objective-C 运行时信息与导出的符号，恢复被剥离的函数名
- 产出可被 IDA 等工具直接识别的符号文件
- 支持在砸壳后的二进制上运行
- 命令行工具，Objective-C 实现，处理流程清晰

## 适用场景
- 拿到的是 strip 过的 iOS 二进制，反汇编结果全是 sub_xxxx
- 分析竞品 App 需要可读的函数名
- 为后续逆向与调试建立符号基础

## 使用入口
```bash
git clone --recursive https://github.com/tobefuturer/restore-symbol.git
cd restore-symbol && make
./restore-symbol
```
