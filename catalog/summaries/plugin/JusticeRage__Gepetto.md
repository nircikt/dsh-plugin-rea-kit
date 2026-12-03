# JusticeRage/Gepetto

- 链接：https://github.com/JusticeRage/Gepetto
- ★ Stars：3,494 ｜ 语言：Python ｜ 许可证：GPL-3.0 ｜ 最近推送：2026-08-15
- 一句话定位：IDA Pro 插件，把反编译出来的函数直接丢给大模型，让它解释这段代码在干什么、变量该叫什么。

## 核心能力
- 在 IDA 里选中函数即可请求模型生成解释，省去手工整理上下文
- 支持让模型为函数与变量起有意义的名字，并回写进 IDA 数据库
- 可批量处理多个函数，适合快速摸清陌生样本的整体逻辑
- 配置里填入自己的 API Key 即可，兼容多家模型服务

## 适用场景
- 分析混淆严重或逻辑冗长的样本，需要先快速理解函数意图
- 给大量无符号函数补可读命名，提升后续分析效率
- 教学场景下用模型解释汇编/伪代码，降低理解门槛

## 使用入口
```bash
pip install ida-hcli
hcli plugin install gepetto
```
