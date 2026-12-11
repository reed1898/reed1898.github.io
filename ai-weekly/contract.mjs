const day = 86_400_000;
const isText = value => typeof value === 'string' && value.trim().length > 0;

function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}

function calendarDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
}

function httpsUrl(value) {
  if (typeof value !== 'string' || !value.startsWith('https://')) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validate(data) {
  requireValue(data?.version === 1 && Array.isArray(data.issues), '需要 version: 1 和 issues 数组');
  const dates = new Set();
  for (const issue of data.issues) {
    requireValue(calendarDate(issue?.start) && calendarDate(issue.end), '期次日期须为有效的 YYYY-MM-DD');
    const label = issue.end;
    requireValue(Date.parse(issue.end) - Date.parse(issue.start) === 6 * day, label + ' 的报道窗口须为七天');
    requireValue(!dates.has(label), '期次重复 ' + label);
    dates.add(label);
    requireValue(isText(issue.intro), label + ' 缺少期次导语');
    requireValue(Array.isArray(issue.stories) && issue.stories.length >= 3 && issue.stories.length <= 15, label + ' 须有 3 至 15 条报道');
    const ids = validateStories(issue.stories, issue.start, issue.end);
    requireValue(ids.has(issue.lead), label + ' 的 lead 必须指向本期报道');
  }
  return data;
}

export function validateStories(stories, start, end) {
  const label = end;
  const ids = new Set();
  for (const story of stories) {
    requireValue(typeof story?.id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(story.id) && !ids.has(story.id), label + ' 有无效或重复的报道 ID');
    ids.add(story.id);
    const location = label + '/' + story.id;
    requireValue(calendarDate(story.date) && story.date >= start && story.date <= end, location + ' 的报道日期不在本期窗口内');
    requireValue(['title', 'status', 'summary', 'impact'].every(key => isText(story[key])), location + ' 缺少标题、状态、摘要或影响');
    requireValue(Array.isArray(story.tags) && story.tags.length > 0 && story.tags.every(isText)
      && new Set(story.tags).size === story.tags.length, location + ' 需要非空且不重复的标签');
    requireValue(Array.isArray(story.sources) && story.sources.length > 0
      && story.sources.every(source => isText(source?.label) && httpsUrl(source.url)), location + ' 需要带名称的 HTTPS 原始来源');
    if (story.metric !== undefined) {
      requireValue(['value', 'label', 'note'].every(key => isText(story.metric?.[key])), location + ' 的数字卡片需要数值、单位和说明');
    }
  }
  return ids;
}
