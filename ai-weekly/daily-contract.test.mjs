import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyWindow, validateDaily } from './daily-contract.mjs';

const issue = (date, utc) => ({ date, cutoff: date + 'T' + utc + ':00Z', intro: '测试', stories: [] });
const check = (...editions) => validateDaily({ version: 1, editions });
const first = issue('2026-12-27', '23:13');

test('历史夏令时和冬令时，换档后跨年及零新闻', () => {
  check(issue('2026-07-01', '15:30'), issue('2026-12-26', '16:30'), first,
    issue('2026-12-31', '23:13'), issue('2027-07-01', '23:13'));
  assert.deepEqual(dailyWindow(first.cutoff), [
    { date: '2026-12-26', time: '15:13' }, { date: first.date, time: '15:13' }
  ]);
});

test('提前截止、迟到、错日和重复', () => {
  const early = issue(first.date, '16:00');
  check(early);
  assert.throws(() => check(early, first));
  for (const invalid of [
    issue('2026-12-26', '16:31'), issue(first.date, '15:59'),
    issue(first.date, '23:14'), { ...first, date: '2026-12-28' }
  ]) assert.throws(() => check(invalid));
});
