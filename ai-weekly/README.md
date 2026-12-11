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
