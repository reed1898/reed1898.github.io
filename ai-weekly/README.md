# AI 周报维护

页面与数据均从 GitHub Pages 的 `/ai-weekly/` 读取。唯一的内容文件是 `ai-weekly/issues.json`，格式为 `{"version":1,"issues":[...]}`，由浏览器和命令行共用的 `contract.mjs` 校验。

- 每期使用 `start`、`end`（含首尾共七个自然日）、`intro`、`lead` 和 `stories`。日期使用 `YYYY-MM-DD`。周五运行时，以该周五为结束日期。同一轮重试沿用原结束日期。
- 平时每期目标为 10–15 条。校验接受 3–15 条，已有短期次可继续读取。条目包括稳定的短横线格式 `id`、发布日期 `date`、`tags`、`status`、`title`、`summary`、`impact` 和至少一个 `sources`（`label`、HTTPS `url`）。可加数字卡片 `metric`（字符串 `value`、`label`、`note`），页面按录入顺序展示前三张。`lead` 填本期头条的 ID。来源用公开一手链接，产品状态和价格注明适用范围。
- `end` 是唯一期次键。页面默认显示结束日期最新的一期，`?issue=2026-12-11` 可直达指定期次，`#archive` 打开目录。订正同一日期时，更新命令整期替换并保留其他期次。数据文件中的重复期次会被拒绝。

从最新的 `origin/main` 开始，在独立工作树把完整期次对象写到工作树外的 `/tmp/ai-weekly-issue.json`。从仓库根目录依次运行：

```sh
node ai-weekly/update.mjs upsert /tmp/ai-weekly-issue.json
node ai-weekly/update.mjs check
git diff --check
git diff -- ai-weekly/issues.json
git add ai-weekly/issues.json
git commit -m "Publish AI weekly YYYY-MM-DD"
git push origin HEAD:main
```

每个工作树一次执行一个写入。重复执行相同输入会得到同一份数据。遇到普通推送冲突，先获取最新 `main`，在最新版本重新运行 upsert，核对历史期次后再提交。推送后确认 Pages 部署成功，并打开实际期次直达链接检查内容。使用 `python3 -m http.server 8765` 可在本地预览 `http://localhost:8765/ai-weekly/`。

## 日报

站点默认显示周报。日报入口为 `?view=daily`，按日期分享用 `?view=daily&date=YYYY-MM-DD`，可在其后加 `#archive` 或 `#报道-id`。日报目录只列已发布的日报。

- 唯一内容文件为 `ai-weekly/daily.json`，结构为 `{"version":1,"editions":[...]}`。每期包含 `date`、`cutoff`、`intro` 和 `stories`。条目字段与周报相同，日期用美西日期，数组第一条显示为头条。
- `date` 是美西 `America/Los_Angeles` 的截止日，也是唯一更新键。将截止时刻按当日夏令时或冬令时换算成 UTC，以 `YYYY-MM-DDTHH:MM:00Z` 写入 `cutoff`。截至美西 2026-12-26，正常截止为美西 08:30。自美西 2026-12-27 起，正常截止为北京次日 07:13（Asia/Shanghai），提前发布须在北京当日零点起记录实际截止。例如北京时间 2026-12-28 07:13 对应 2026-12-27T23:13:00Z，公开日期仍为 2026-12-27。报道窗口从该时刻向前滚动 24 小时，以来源核对发布时间或生效日。仅有生效日期时，正文标清公告状态和已知时间范围。
- 通常收录 5–10 条重要资讯，可信消息不足时可发 0–4 条。数据校验接受 0–10 条。零条使用 `"stories":[]`，保留简短导语，页面会显示零条提示。资料仅使用公开来源。
- 日报命令只写日报数据，周报命令只写周报数据。用独立工作树并行发布，普通推送若遇远端先更新，先从最新 `main` 重新应用本期，再推送。相同日期整期替换，其他日期保留。

在仓库根目录，将单期对象写入工作树外的临时文件，然后运行：

```sh
node ai-weekly/update-daily.mjs upsert /tmp/ai-daily-edition.json
node ai-weekly/update-daily.mjs check
git diff --check
git diff -- ai-weekly/daily.json
git add ai-weekly/daily.json
git commit -m "Publish AI daily YYYY-MM-DD"
git push origin HEAD:main
```

部署成功后核对公开内容：

```sh
curl -fsSL https://reed1898.github.io/ai-weekly/daily.json | cmp - ai-weekly/daily.json
curl -fsSL -o /dev/null 'https://reed1898.github.io/ai-weekly/?view=daily&date=YYYY-MM-DD'
```
