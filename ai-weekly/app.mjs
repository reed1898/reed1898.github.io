import { validate } from './contract.mjs';
import { dailyWindow, validateDaily } from './daily-contract.mjs';

const status = document.querySelector('#status');
const edition = document.querySelector('#edition');
const directory = document.querySelector('#issues');
const params = new URLSearchParams(location.search);
const daily = params.get('view') === 'daily';
const publication = daily ? '日报' : '周报';
const dataPath = daily ? './daily.json' : './issues.json';
const editionDate = issue => daily ? issue.date : issue.end;

if (daily) {
  document.querySelector('#weekly-link').removeAttribute('aria-current');
  document.querySelector('#daily-link').setAttribute('aria-current', 'page');
  document.querySelector('#brand').href = '?view=daily';
  document.querySelector('#brand-label').textContent = 'AI 日报';
  document.querySelector('#data-link').href = dataPath;
  document.querySelector('#data-link').textContent = '日报数据';
}
document.title = 'AI ' + publication + ' · 产品与大事件';

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text, href, className) {
  const node = element('a', text, className);
  node.href = href;
  return node;
}

function time(date) {
  const node = element('time', date.slice(5).replace('-', '/'));
  node.dateTime = date;
  return node;
}

function sourceLinks(story) {
  const list = element('ul', null, 'sources');
  for (const source of story.sources) {
    const item = element('li');
    item.append(link(source.label + ' ↗', source.url));
    list.append(item);
  }
  return list;
}

function article(story, featured = false) {
  const node = element('article', null, featured ? 'feature-content' : 'story');
  const meta = element('div', null, 'meta');
  if (featured) meta.append(time(story.date));
  for (const tag of story.tags) meta.append(element('span', tag, 'tag'));
  meta.append(element('span', story.status, 'story-status'));

  const impact = element('p', null, 'impact');
  impact.append(element('strong', '影响'), document.createTextNode(story.impact));
  if (!featured) {
    const disclosure = element('details');
    disclosure.id = story.id;
    const summary = element('summary');
    summary.append(element('span', story.title, 'story-title'), meta);
    disclosure.append(summary, element('p', story.summary), impact, sourceLinks(story));
    node.append(disclosure);
    return node;
  }
  node.id = story.id;
  node.append(meta, element('h2', story.title), element('p', story.summary), impact, sourceLinks(story));
  return node;
}

function renderEdition(issue) {
  const head = element('div', null, 'edition-head');
  const dates = daily ? [issue.date] : [issue.start, issue.end];
  head.append(element('p', dates.map(date => date.replaceAll('-', '.')).join(' — '), 'eyebrow'));
  head.append(element('h1', 'AI 产品与大事件' + publication));
  if (daily) {
    const [start, end] = dailyWindow(issue.cutoff);
    head.append(element('p', '美西时间 ' + start.date + ' ' + start.time + ' 至 ' + end.date + ' ' + end.time, 'cutoff'));
  }
  head.append(element('p', issue.intro, 'intro'));
  edition.append(head);
  document.title = editionDate(issue) + ' · AI ' + publication;

  if (!issue.stories.length) {
    edition.append(element('p', '过去 24 小时内暂无符合收录标准的已核实资讯。', 'notice'));
    return;
  }
  const lead = daily ? issue.stories[0] : issue.stories.find(story => story.id === issue.lead);
  const feature = element('section', null, 'feature');
  const caption = element('div', null, 'feature-caption');
  caption.append(element('span', daily ? '今日头条' : '本周头条'), element('span', '↘', 'arrow'));
  caption.lastChild.setAttribute('aria-hidden', 'true');
  feature.append(caption, article(lead, true));
  edition.append(feature);

  const metrics = issue.stories.filter(story => story.metric).slice(0, 3);
  if (metrics.length) {
    const section = element('section', null, 'numbers');
    const grid = element('div', null, 'number-grid');
    for (const { id, metric } of metrics) {
      const card = link('', '#' + id, 'number-card');
      card.addEventListener('click', () => {
        if (location.hash === card.hash) revealFragment();
      });
      const magnitude = element('div', null, 'magnitude');
      magnitude.append(element('strong', metric.value), element('span', metric.label));
      card.append(magnitude, element('span', metric.note, 'number-note'));
      grid.append(card);
    }
    section.append(element('h2', daily ? '今日数字' : '本周数字'), grid);
    edition.append(section);
  }

  const timeline = element('section', null, 'timeline');
  const list = element('ol');
  const byDate = [...issue.stories].sort((a, b) => b.date.localeCompare(a.date));
  const groups = new Map();
  for (const story of byDate) {
    if (!groups.has(story.date)) groups.set(story.date, []);
    groups.get(story.date).push(story);
  }
  for (const [date, stories] of groups) {
    const group = element('li', null, 'timeline-day');
    const heading = element('h3', null, 'date');
    heading.append(time(date));
    const entries = element('ul');
    for (const story of stories) {
      const item = element('li');
      item.append(story.id === lead.id
        ? link(story.title + ' ↑', '#' + lead.id, 'feature-link')
        : article(story));
      entries.append(item);
    }
    group.append(heading, entries);
    list.append(group);
  }
  timeline.append(element('h2', (daily ? '24 小时时间线' : '一周时间线') + ' · ' + issue.stories.length + ' 条'), list);
  edition.append(timeline);
}

function renderDirectory(issues, current) {
  if (!issues.length) {
    directory.append(element('p', '目录将在首期发布后更新。'));
    return;
  }
  const list = element('ul', null, 'archive-list');
  for (const issue of issues) {
    const item = element('li');
    const lead = daily ? issue.stories[0] : issue.stories.find(story => story.id === issue.lead);
    const date = editionDate(issue);
    const entry = link('', (daily ? '?view=daily&date=' : '?issue=') + date);
    entry.append(element('time', date), element('span', lead?.title ?? '暂无符合收录标准的资讯'));
    entry.firstChild.dateTime = date;
    if (issue === current) entry.setAttribute('aria-current', 'page');
    item.append(entry);
    list.append(item);
  }
  directory.append(list);
}

async function load() {
  try {
    const response = await fetch(dataPath, { cache: 'no-cache' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    const issues = daily ? validateDaily(data).editions : validate(data).issues;
    const sorted = [...issues].sort((a, b) => editionDate(b).localeCompare(editionDate(a)));
    const requested = params.get(daily ? 'date' : 'issue');
    const current = requested === null ? sorted[0] : sorted.find(issue => editionDate(issue) === requested);
    renderDirectory(sorted, current);
    if (current) {
      renderEdition(current);
      status.remove();
    } else {
      status.textContent = sorted.length ? '未找到这个日期的期刊。请从期刊目录选择一期。' : publication + '尚未发布。';
    }
  } catch (error) {
    edition.replaceChildren();
    directory.replaceChildren(element('p', '期刊目录暂不可用。'));
    status.replaceChildren(document.createTextNode('期刊加载失败。'), link('重新加载', location.href));
    console.error(error);
  }
  revealFragment();
}

function revealFragment() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
  if (target) target.scrollIntoView();
}

window.addEventListener('hashchange', revealFragment);
load();
