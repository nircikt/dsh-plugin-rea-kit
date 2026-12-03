# dnakov/frida-mcp

- 链接：https://github.com/dnakov/frida-mcp
- ★ Stars：473 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2025-05-12
- 一句话定位：最简形态的 Frida MCP stdio 服务器：让智能体通过标准输入输出直接驱动 Frida 做动态插桩。

## 核心能力
- 以 stdio 方式提供 MCP 服务，接入成本低，适合本地客户端
- 封装 Frida 的进程枚举、附加、脚本注入等基础操作
- Python 实现，代码量小，便于按需改造
- 无额外服务端组件，随客户端拉起即可

（无 README，基于元数据推断）

## 适用场景
- 想以最小代价把 Frida 接进 Claude Desktop 一类客户端
- 需要一个可读可改的 Frida MCP 参考实现
- 做移动端动态分析的自动化实验

## 使用入口
见仓库 README
