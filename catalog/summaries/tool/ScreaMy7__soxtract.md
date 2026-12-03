# ScreaMy7/soxtract

- 链接：https://github.com/ScreaMy7/soxtract
- ★ Stars：5 ｜ 语言：Python ｜ 许可证：未声明 ｜ 最近推送：2026-05-08
- 一句话定位：用 Frida 从运行中的 Android App 里把 native .so 抠出来，并自动修复成能被 Ghidra、IDA、Binary Ninja 直接打开的 ELF。

## 核心能力
- 运行时从目标进程内存中 dump 已加载的 .so，绕过加固后文件不落盘的问题
- 自动修复 ELF 头与段信息，产物可直接进反编译器
- 按模块名筛选要提取的库，避免一次性拉全量内存
- Python 实现，配合 Frida 使用，流程轻量

（无 README，基于元数据推断）

## 适用场景
- App 的 native 库被加固或加密，磁盘上的 .so 无法直接分析
- 只想拿到某个具体 so 做静态分析，不想手工修 ELF
- 做移动端恶意样本分析，需要还原运行时加载的原生模块

## 使用入口
见仓库 README
