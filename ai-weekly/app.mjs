import { validate } from './contract.mjs';

const status = document.querySelector('#status');
const edition = document.querySelector('#edition');
const directory = document.querySelector('#issues');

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
  node.id = story.id;
  const meta = element('div', null, 'meta');
  if (featured) meta.append(time(story.date));
  for (const tag of story.tags) meta.append(element('span', tag, 'tag'));
  meta.append(element('span', story.status, 'story-status'));

  const impact = element('p', null, 'impact');
  impact.append(element('strong', '影响'), document.createTextNode(story.impact));
  node.append(meta, element(featured ? 'h2' : 'h3', story.title), element('p', story.summary), impact, sourceLinks(story));
  return node;
}

function renderEdition(issue) {
  const head = element('div', null, 'edition-head');
  head.append(element('p', issue.start.replaceAll('-', '.') + ' — ' + issue.end.replaceAll('-', '.'), 'eyebrow'));
  head.append(element('h1', 'AI 产品与大事件周报'), element('p', issue.intro, 'intro'));

  const lead = issue.stories.find(story => story.id === issue.lead);
  const feature = element('section', null, 'feature');
  const caption = element('div', null, 'feature-caption');
  caption.append(element('span', '本周头条'), element('span', '↘', 'arrow'));
  caption.lastChild.setAttribute('aria-hidden', 'true');
  feature.append(caption, article(lead, true));
  edition.append(head, feature);

  const metrics = issue.stories.filter(story => story.metric);
  if (metrics.length) {
    const section = element('section', null, 'numbers');
    const grid = element('div', null, 'number-grid');
    for (const { id, metric } of metrics) {
      const card = link('', '#' + id, 'number-card');
      const magnitude = element('div', null, 'magnitude');
      magnitude.append(element('strong', metric.value), element('span', metric.label));
      card.append(magnitude, element('span', metric.note, 'number-note'));
      grid.append(card);
    }
    section.append(element('h2', '本周数字'), grid);
    edition.append(section);
  }

  const timeline = element('section', null, 'timeline');
  const list = element('ol');
  const byDate = [...issue.stories].sort((a, b) => b.date.localeCompare(a.date));
  for (const story of byDate) {
    const item = element('li');
    const date = element('div', null, 'date');
    date.append(time(story.date));
    const storyNode = story.id === lead.id
      ? link(story.title + ' ↑', '#' + lead.id, 'feature-link')
      : article(story);
    item.append(date, storyNode);
    list.append(item);
  }
  timeline.append(element('h2', '一周时间线'), list);
  edition.append(timeline);
  document.title = issue.end + ' · AI 周报';
}

function renderDirectory(issues, current) {
  if (!issues.length) {
    directory.append(element('p', '目录将在首期发布后更新。'));
    return;
  }
  const list = element('ul', null, 'archive-list');
  for (const issue of issues) {
    const item = element('li');
    const title = issue.stories.find(story => story.id === issue.lead).title;
    const entry = link('', '?issue=' + issue.end);
    entry.append(element('time', issue.end), element('span', title));
    entry.firstChild.dateTime = issue.end;
    if (issue === current) entry.setAttribute('aria-current', 'page');
    item.append(entry);
    list.append(item);
  }
  directory.append(list);
}

async function load() {
  try {
    const response = await fetch('./issues.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const { issues } = validate(await response.json());
    const sorted = [...issues].sort((a, b) => b.end.localeCompare(a.end));
    const requested = new URLSearchParams(location.search).get('issue');
    const current = requested === null ? sorted[0] : sorted.find(issue => issue.end === requested);
    renderDirectory(sorted, current);
    if (current) {
      renderEdition(current);
      status.remove();
    } else {
      status.textContent = sorted.length ? '未找到这个日期的期刊。请从期刊目录选择一期。' : '周报尚未发布。';
    }
  } catch (error) {
    edition.replaceChildren();
    directory.replaceChildren(element('p', '期刊目录暂不可用。'));
    status.replaceChildren(document.createTextNode('期刊加载失败。'), link('重新加载', location.href));
    console.error(error);
  }
  // The browser may resolve the fragment before the data-driven target exists.
  const target = document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView();
}

load();
