# zhizhuodemao/frida-mcp

- 链接：https://github.com/zhizhuodemao/frida-mcp
- ★ Stars：126 ｜ 语言：Python ｜ 许可证：未声明 ｜ 最近推送：2025-11-04
- 一句话定位：中文 Frida 动态调试 MCP 工具：可自定义 frida 路径与端口，自动管理 frida 进程，让智能体直接驱动插桩。

## 核心能力
- 支持自定义 Frida 可执行文件路径、模块名与端口，适配多版本共存环境
- 自动管理 frida 进程的启动与附加，免去手工维护
- 以 MCP 形式对外提供服务，智能体可直接调用
- 面向 Android 动态分析的中文使用场景

## 适用场景
- 机器上装了多个 Frida 版本，想指定用哪一个
- 希望 MCP 客户端自动完成 Frida 进程管理
- 中文环境下做移动端动态分析的日常使用

## 使用入口
```bash
# Clone repository
git clone http://git.dev.sh.ctripcorp.com/octopus/frida-mcp.git
cd frida-mcp

# Install dependencies (choose one method)
# Method 1: Using pip + requirements.txt
pip install -r requirements.txt

# Method 2: Using pip + pyproject.toml (recommended)
pip install -e .

# Setup frida-server on Android device
adb push frida-server /data/local/tmp/
adb shell "chmod 755 /data/local/tmp/frida-server"
```
