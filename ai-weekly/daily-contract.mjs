import { validateStories } from './contract.mjs';

const timeZone = 'America/Los_Angeles';
const makeFormatter = timeZone => new Intl.DateTimeFormat('en-CA', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
const formatter = makeFormatter(timeZone);
const beijing = makeFormatter('Asia/Shanghai');
const day = 86_400_000;

export function pacificTime(instant) {
  return localTime(instant, formatter);
}

function localTime(instant, formatter) {
  const parts = Object.fromEntries(formatter.formatToParts(new Date(instant)).map(({ type, value }) => [type, value]));
  return { date: parts.year + '-' + parts.month + '-' + parts.day, time: parts.hour + ':' + parts.minute };
}

export function dailyWindow(cutoff) {
  return [pacificTime(Date.parse(cutoff) - day), pacificTime(cutoff)];
}

export function validateDaily(data) {
  if (data?.version !== 1 || !Array.isArray(data.editions)) {
    throw new Error('日报需要 version: 1 和 editions 数组');
  }
  const dates = new Set();
  for (const edition of data.editions) {
    const cutoff = edition?.cutoff;
    if (typeof cutoff !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00Z$/.test(cutoff)
      || !Number.isFinite(Date.parse(cutoff)) || new Date(cutoff).toISOString() !== cutoff.replace('Z', '.000Z')) {
      throw new Error('cutoff 须为有效 UTC 时间，格式 YYYY-MM-DDTHH:MM:00Z');
    }
    const [start, end] = dailyWindow(cutoff);
    // Keep Pacific archive keys across the schedule change.
    const china = localTime(cutoff, beijing);
    const nextDate = new Date(Date.parse(end.date) + day).toISOString().slice(0, 10);
    const onTime = end.date < '2026-12-27'
      ? end.time <= '08:30'
      : china.date === nextDate && china.time <= '07:13';
    if (edition.date !== end.date || !onTime || dates.has(edition.date)) {
      throw new Error('日报日期须唯一且与美西截止日一致，历史截止不晚于美西 08:30，自美西 2026-12-27 起须为北京次日 00:00 至 07:13');
    }
    dates.add(edition.date);
    if (typeof edition.intro !== 'string' || !edition.intro.trim()
      || !Array.isArray(edition.stories) || edition.stories.length > 10) {
      throw new Error(edition.date + ' 须有导语及 0 至 10 条报道');
    }
    validateStories(edition.stories, start.date, end.date);
  }
  return data;
}
