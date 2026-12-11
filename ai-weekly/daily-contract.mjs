import { validateStories } from './contract.mjs';

const timeZone = 'America/Los_Angeles';
const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
const day = 86_400_000;

export function pacificTime(instant) {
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
    if (edition.date !== end.date || end.time > '08:30' || dates.has(edition.date)) {
      throw new Error('日报日期须唯一且与美西截止日一致，截止时间不得晚于美西 08:30');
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
