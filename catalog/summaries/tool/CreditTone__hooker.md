# CreditTone/hooker

- 链接：https://github.com/CreditTone/hooker
- ★ Stars：5,355 ｜ 语言：JavaScript ｜ 许可证：未声明 ｜ 最近推送：2026-09-11
- 一句话定位：面向 Android 的 Frida 逆向工具箱：命令行友好、脚本通用，能自动生成 Hook、扫描内存里的 Activity/Service，还能一键起 SOCKS5 代理并全局绕过 SSL Pinning。

## 核心能力
- 统一的 CLI 封装 Frida 常用操作，免去每次手写 attach/spawn 脚本
- 自动生成 Hook 代码，并对运行中的 Activity、Service 做内存漫游探测
- 内置 JustTrustMe 与 BoringSSL unpinning，通杀多数 App 的证书校验
- 一键搭建 SOCKS5 代理，配合抓包工具做流量分析
- 附带 MCP 能力，可被智能体调用

（无 README，基于元数据推断）

## 适用场景
- 做 Android App 抓包时被 SSL Pinning 拦住，需要快速绕过
- 想在不知道类名的情况下先摸清 App 的运行时组件结构
- 把 Frida 的常用动作脚本化，减少重复劳动

## 使用入口
见仓库 README
