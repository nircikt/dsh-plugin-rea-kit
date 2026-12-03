# decompiler-explorer/decompiler-explorer

- 链接：https://github.com/decompiler-explorer/decompiler-explorer
- ★ Stars：2,737 ｜ 语言：Python ｜ 许可证：MIT ｜ 最近推送：2026-11-18
- 一句话定位：在浏览器里同时跑多个反编译器，把同一份二进制喂给它们再对比输出，本质是反编译器的横向评测台。

## 核心能力
- 集成 angr、Binary Ninja、Boomerang、Ghidra、IDA Pro、RetDec、Reko、Relyze、Snowman 等多家反编译器
- 同一输入并排展示各家输出，差异一目了然
- 可作为网站服务部署，也有配套线上站点 dogbolt.org
- Python 实现，便于自行增加新的反编译器后端

（无 README，基于元数据推断）

## 适用场景
- 评估哪款反编译器对某类代码效果更好
- 遇到某个函数反编译失败，换引擎交叉验证
- 教学时演示不同反编译器的实现差异

## 使用入口
见仓库 README
