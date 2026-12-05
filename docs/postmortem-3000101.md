# 复盘：一次「三个错误方向、最后 20 行插桩定位」的插件排障（2026-12-05）

> 事件：dsh-plugin-rea-kit ≤0.1.2 的 8 个 `rea_kit_*` 工具把 `parameters` 写成裸属性字典，
> 经腾讯 Marvis 网关的所有对话整轮失败（`400 {"code":3000101,"msg":"invalid parameter"}`）。
> 修复：本仓库 0.1.3（源头改标准 schema）+ nircikt/1111 0.9.10（网关插件兜底归一）。
> 这份复盘记录的不是 bug 本身，而是**为什么前三个修复方向全错、以及最后怎么对的**——
> 对修任何「严格校验网关 + 工具调用」类插件都有参考意义。

## 时间线（错误方向的代价：修了 3 轮、发了又删 5 个版本）

| 方向 | 依据 | 为什么错 |
|---|---|---|
| ①「上游间歇抖动」→ 加退避重试（v0.9.5–0.9.9，后删） | 失败在 usage.jsonl 里成簇、跨账号同秒连败 | 聚簇统计只能**分类**，不能**定位**。裸 schema 是 100% 必现的确定性错误，重试只会原样再撞，还放大上游撞击量（险些升级成设备风控 4100404） |
| ②「请求体积太大」→ 瘦身 system/tools/历史 | 596KB 失败 vs 短请求 200 | 对照的**变量搞错了**：失败请求带 rea_kit 工具，成功的不带。53KB 也失败那一刻就该推翻体积论，但当时没回头 |
| ③「developer 角色被拒」→ 角色归一 | 别的网关实测 developer→400 | 测的是**别的上游**；A/B 实测本网关 developer 与 system 都是 200。跨网关结论不能直接搬 |

三个方向共同的问题：**全程没人看过发出去的请求体长什么样。**

## 转折点：20 行插桩

在网关插件的 400 透出分支加一个 dump：

```js
// 只在「错误透出给宿主」分支落盘：请求 body + 上游原始响应
writeFileSync(join(dir, `${ts}-${tag}-${status}.json`),
  JSON.stringify({ at, tag, status, meta, request: JSON.parse(bodyStr), response: respText }))
```

第一个 dump 文件直接钉死根因：

```json
"request": { "tools": [{ "function": { "name": "rea_kit_status", "parameters": {} } }] },
"response": "{\"code\":3000101,\"msg\":\"invalid parameter\"}"
```

`parameters: {}` —— 空 JSON Schema，没有 `type:"object"`，Marvis 严格校验直接拒。
从插桩到定位到修复验证，不到 30 分钟。此前三轮方向花了三天。

## 为什么修了三轮都没找到：三个盲区叠加

1. **插件「在跑但补不全」最隐蔽**。网关插件里早就有 `normalizeTools()` 补 schema，
   但旧判据是 `if (out.properties && !out.type)`——要求先有 `properties` 才补 `type`。
   裸属性字典和空 `{}` 没有 `properties`，原样穿透。**「有防护」≠「防护覆盖全」**，
   验证防护要喂边界形状（空对象、裸字典、深层嵌套），不是喂标准形状。
2. **错误码是统称**。3000101 = 「参数校验失败」的统一返回码，至少 5 类成因
   （max_tokens 超限 / role 白名单 / 体积 / 参数组合 / schema 缺 type）。
   对统称错误码做统计聚簇，只会把不同成因混在一个桶里。
3. **重试层污染现场**。有退避重试时 usage 里 `tries=2/4` 混在一起、失败时间线被拉长，
   单发记录的干净对照根本做不出来。排障期先把重试关干净，比加任何修复都有用。

## 沉淀成铁律

1. **错误码是统称 + 两轮定位失败 → 第一步就 dump 原始请求/响应**，不要先跑统计猜方向。
2. **定位只认单变量 A/B**：同一账号、同一签名、只改一个字段（MiraiHub 的 PR 全是这么做的，
   所以人家每个结论都站得住）。统计聚簇用来分类，不用来定罪。
3. **确定性错误（稳定复现）禁止用重试修**；重试只配瞬时错误（429/超时/波次）。
4. **工具 schema 的验收形状清单**（发新工具或接新网关前过一遍）：
   - `parameters` 必须是对象，且顶层带 `type: "object"`
   - 没有 `parameters` 字段 / `parameters: null` / 空 `{}` → 各发一次实测
   - `required` 是顶层数组，不是属性条目里的 `required: true`
   - 嵌套层（`properties` → 子对象 → `items`）逐层检查 `type`
   - `$ref` / `anyOf` / `oneOf` / `allOf` 严格网关多半不认，能内联就内联
5. **防护代码要测「补得到吗」**，不是测「存在吗」：直接 import 防护函数，
   喂边界形状断言输出。

## 修复落点

- 本仓库 **0.1.3**：8 个 kit 工具 `parameters` 改标准 JSON Schema（`type: "object"` +
  顶层 `required` 数组）；`createKitTools()` 8/8 边界形状 PASS。
- nircikt/1111 **0.9.10**：`withObjectType()` 判据改为「无 `type` 且非
  `$ref`/`anyOf`/`oneOf`/`allOf`/`not` 即补 `type: "object"`」，兜住任何来源的裸 schema。
- 双保险后的实测矩阵：无 parameters / null / 裸字典 3 层嵌套 / 数组 items /
  38 工具 / 228K max_tokens / 空 tools —— 全 200；唯一仍 400 的是
  `parameters` 为字符串（非法输入，不属于兼容范围）。
