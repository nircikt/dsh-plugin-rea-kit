# keystone-engine/keypatch

- 链接：https://github.com/keystone-engine/keypatch
- ★ Stars：1,886 ｜ 语言：Python ｜ 许可证：GPL-2.0 ｜ 最近推送：2024-09-06
- 一句话定位：IDA Pro 里的多架构汇编器插件：选中几条指令直接改写成新汇编，由 Keystone 引擎负责编码。

## 核心能力
- 在 IDA 界面里直接编辑指令并即时汇编回字节，无需另外找汇编器
- 支持 x86/x64、ARM/ARM64、MIPS、PowerPC、SPARC 等主流架构
- 基于 Keystone Engine，编码结果可靠
- 适合做二进制补丁、指令替换与算法验证

## 适用场景
- 需要改一条指令验证猜想（打补丁、绕判断）
- 把某段代码替换成等价但更短的实现
- 跨架构样本的手工修补

## 使用入口
```bash
$ pip install six
```
