# woq/elang-re

- 链接：https://github.com/woq/elang-re
- ★ Stars：0 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2026-11-11
- 一句话定位：易语言静态编译程序的逆向工具链：不带 IDA 也能解析 E 语言结构，再用 Ghidra 回灌命名，配合 Frida 做运行期追踪。

## 核心能力
- E-Decompiler 风格的结构解析，无需 IDA 即可还原易语言程序结构
- 把解析出的符号与命名回灌进 Ghidra，改善反编译可读性
- 配合 Frida 做运行期追踪，验证静态结论
- Python 实现，三个环节可独立使用

## 适用场景
- 分析国内常见的易语言编译样本，通用工具识别效果差
- 接手需要快速搞懂逻辑的易语言程序
- 给 Ghidra 分析易语言产物补命名

## 使用入口
```bash
git clone <本仓库> elang-re; cd elang-re
pip install -e .[frida]          # 或者不装，直接 python elang-re.py ...
```
