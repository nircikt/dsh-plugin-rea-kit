# catalog/ 数据归属

本目录的索引数据来自上游仓库：

| 项 | 值 |
|---|---|
| 上游 | **[github.com/nircikt/REA](https://github.com/nircikt/REA)**（`Reverse engineering resource index`，原仓库） |
| 上游默认分支 HEAD | `e40d94112a73e26f439e021c443f63f91a44e950`（2026-11-30） |
| 许可证 | MIT（上游原文见本目录引用） |
| 快照时间 | 2026-12-04 |

## 文件对照

| 本插件文件 | 来源 | 说明 |
|---|---|---|
| `catalog/repos.json` | `repos.json` | 97 条记录，逐条复制，未改字段 |
| `catalog/summaries/**` | `docs/summaries/**` | 每个仓库的中文摘要（98 篇） |
| `catalog/usage-extracts.md` | `docs/usage-extracts.md` | 从 README 抽取的安装/启动命令等用法块 |
| `catalog/ATTRIBUTION.md` | 本插件撰写 | 本表 |

`repos.json` 的逐字节校验（发布前实测）：与上游 `nircikt/REA` 当前 `main` 的文件哈希一致，
`C19E31E3F18ED8FB8E19327427C7F2AC0DF2A2D70A567CBC1A4F66CF292E46EC`。

## 上游更新策略

上游每周用 GitHub Actions 重新抓取 stars、最近提交时间与归档状态。本插件内置的是**离线快照**：

- 快照落后上游时，`rea_kit_status` 不会谎报；`rea_kit_index_search` 仍然离线可用，只是少几条新仓库。
- 想要最新索引，用 `rea-kit index`（CLI）看当前快照规模，或直接引用上游 `repos.json`。
- 上游对数据本身负责，本插件只做搬运与查询，不改动任何记录的语义。
