import {
  create,
  play,
  legal,
  distance,
  turn,
  stars,
  moves,
  dirs,
  dx,
  dy,
  x,
  y,
  CARGO,
  ROCK,
} from './engine.js';
import { levels, mountains, hints } from './levels.js';
import { read, save, limit } from './progress.js';
import { listen, cue } from './sound.js';
import { $, icon, grid, status, board, exchange, cascade, symbols } from './render.js';

const progress = read(),
  panel = $('dialog'),
  output = $('output');
let game,
  busy = false,
  chosen = null,
  pointer = null,
  timer,
  hintTimer,
  dismiss;
let memoryOnly = false;
function remember() {
  if (!save(progress)) memoryOnly = true;
}
function notify(message) {
  clearTimeout(timer);
  output.hidden = false;
  output.textContent = message;
  timer = setTimeout(() => {
    output.hidden = true;
  }, 1800);
}
function select(i = null) {
  for (const el of grid.querySelectorAll('.chosen,.suggest')) el.classList.remove('chosen', 'suggest');
  chosen = i;
  if (i !== null) grid.children[i].classList.add('chosen');
}
function hintLater() {
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => {
    if (!busy && !panel.open && !game.result && !pointer && chosen === null) {
      const pair = moves(game)[0];
      if (pair) for (const i of pair) grid.children[i].classList.add('suggest');
    }
  }, 9000);
}
function refresh() {
  board(game, game.level);
  status(game);
  grid.setAttribute('aria-busy', String(busy));
  hintLater();
}
function soundIcon() {
  $('#sound').classList.toggle('on', !progress.muted);
  $('#sound').setAttribute('aria-label', progress.muted ? '开启声音' : '静音');
  $('#sound').setAttribute('aria-pressed', String(!progress.muted));
}
function close() {
  panel.close();
  dismiss = null;
  hintLater();
}
function show(tag, title, html, actions, cancel = close) {
  pointer = null;
  select();
  output.hidden = true;
  clearTimeout(hintTimer);
  dismiss = cancel;
  panel.innerHTML = `<div class="sheet"><div class="caption">${tag}</div><h2 id="heading">${title}</h2>
    ${html}<div class="actions"></div></div>`;
  for (const [label, callback] of actions) {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = callback;
    panel.querySelector('.actions').append(b);
  }
  if (!panel.open) panel.showModal();
  panel.querySelector('.actions button').focus({ preventScroll: true });
}
panel.addEventListener('cancel', (event) => {
  event.preventDefault();
  dismiss?.();
});
const tag = () => game.level.mountain + '　·　第 ' + game.level.id + ' 关';
const art = (...ids) => '<div class="illustration">' + ids.map((id) => icon(id)).join('') + '</div>';
function start(id) {
  close();
  progress.level = id;
  remember();
  game = create(levels[id - 1], crypto.getRandomValues(new Uint32Array(1))[0]);
  pointer = null;
  chosen = null;
  output.hidden = true;
  refresh();
  if (!progress.guide) guide(0);
  else if (hints[id] && !progress.seen.includes(id)) {
    const image =
      {
        4: 'snow',
        7: 'stone',
        10: 'vine',
        13: 'cargo',
        19: 'snow',
        28: 'cargo',
        34: 'vine',
        37: 'stone',
        40: 'cargo',
      }[id] || 'wind';
    const enter = () => {
      if (!progress.seen.includes(id)) progress.seen.push(id);
      remember();
      close();
    };
    show(tag(), '山间小记', art(image) + '<p>' + hints[id] + '</p>', [['开始采茶', enter]], enter);
  } else if (memoryOnly) notify('本次进度仅在当前页面保留');
}
function guide(i) {
  const pages = [
    [
      '相邻交换',
      art('bud', 'flower', 'bud', 'bud'),
      '滑动一枚棋子，或依次点选相邻两枚。三个同类连成一线就能消除，未成线不扣步数。',
    ],
    [
      '顺风补位',
      art('bud', 'wind', 'bud'),
      '看棋盘下方的箭头。消除后棋子顺风滑动，新棋子从另一边进入。有余次时可以免费换风。',
    ],
    [
      '借力山间',
      art('wind', 'fog', 'bolt'),
      '四连生山风，横竖随连线。拐角或丁字生茶雾，五连生春雷。互换两枚特殊棋子还能合招。',
    ],
  ];
  const [title, picture, words] = pages[i];
  const finish = () => {
    progress.guide = true;
    remember();
    close();
  };
  show(
    '采茶入门　' + (i + 1) + ' / 3',
    title,
    picture + '<p>' + words + '</p>',
    i === 2
      ? [['开始采茶', finish]]
      : [
          ['下一步', () => guide(i + 1)],
          ['跳过引导', finish],
        ],
    finish
  );
}
function help() {
  show(
    tag(),
    '采茶手记',
    `<div class="rules">
    <p>${icon('wind')} 四连生山风。与角标所示同类连消，吹走整行或整列。</p>
    <p>${icon('fog')} 拐角或丁字五连生茶雾，清除周围 3×3。两枚茶雾清除 5×5。</p>
    <p>${icon('bolt')} 五连生春雷。与普通棋交换清同类，与特殊棋交换让同类一起发动，两道春雷清全盘。</p>
    <p>双山风清十字。山风与茶雾清三行三列，中心为拖到的格子。</p>
    <p>${icon('cargo')} 红绳茶篓不可交换。让风吹向红色出口，消除前方棋子送出。黄色竹篓可正常消除。</p>
    <p>每枚 10 分，一步内连续消除时每波加一倍，最高五倍。余步达到 12% 得二星，达到 30% 得三星。</p>
  </div>`,
    [['回到茶山', close]]
  );
}
function pause() {
  show(
    tag(),
    '歇一盏茶',
    `<p>本局 ${game.score} 分　·　还剩 ${game.steps} 步</p>` +
      (memoryOnly ? '<p>浏览器无法保存进度，关卡仅在本页解锁。</p>' : ''),
    [
      ['继续采茶', close],
      ['重玩本关', () => start(game.level.id)],
      ['关卡地图', () => map()],
      ['采茶手记', help],
    ]
  );
}
function rating(n) {
  return [1, 2, 3].map((i) => icon('star', i <= n ? 'lit' : '')).join('');
}
function map(m = Math.floor((game.level.id - 1) / 10)) {
  const open = limit(progress.stars);
  const points = [
    [10, 79],
    [30, 66],
    [50, 75],
    [70, 74],
    [90, 61],
    [90, 29],
    [70, 21],
    [50, 33],
    [30, 25],
    [10, 35],
  ];
  const trail = points.map(([a, b]) => a * 4 + ',' + b * 2.4).join(' ');
  const nodes = levels
    .slice(m * 10, m * 10 + 10)
    .map(
      ({ id }, i) =>
        `<button data-level="${id}" style="left:${points[i][0]}%;top:${points[i][1]}%" class="${game.level.id === id ? 'current' : ''}" ${id > open ? 'disabled' : ''}
     aria-label="第 ${id} 关，${id > open ? '未解锁' : progress.stars[id - 1] + ' 星'}">
      ${id}<span>${id > open ? '未开' : rating(progress.stars[id - 1])}</span></button>`
    )
    .join('');
  const total = progress.stars.slice(m * 10, m * 10 + 10).reduce((a, b) => a + b, 0);
  show(
    '茶山行记　·　' + (m + 1) + ' / 4',
    mountains[m],
    `
    <nav>${mountains.map((name, i) => `<button data-m="${i}" class="${i === m ? 'selected' : ''}">${name}</button>`).join('')}</nav>
    <div class="track">
      <svg viewBox="0 0 400 240" aria-hidden="true">
        <circle cx="169" cy="47" r="34" fill="#e9a37a"/>
        <path fill="#c9ded2" d="M0 80Q52 64 98 77L193 39L228 53L330 12L400 32V240H0Z"/>
        <path fill="#9dbfb3" d="M0 47Q32 43 122 99L168 90L266 109L400 55V240H0Z"/>
        <path fill="#e3ebd2" d="M0 150C72 66 213 173 400 85V240H0Z"/>
        <path fill="#a6c18d" d="M0 141Q129 166 280 131Q330 113 400 132V240H0Z"/>
        <path fill="#bad09e" d="M0 159Q113 182 224 148Q338 121 400 147V240H0Z"/>
        <path fill="#739e7e" d="M0 240V203Q100 239 280 193Q335 183 400 213V240Z"/>
        <polyline points="${trail}" fill="none" stroke="#346b5a" stroke-width="3" stroke-dasharray="4 5"/>
      </svg>
      ${nodes}</div>
    <p class="total">${icon('star', 'lit')} 已得 ${total} / 30 星</p>`,
    [['回到本关', game.result ? settle : close]],
    game.result ? settle : close
  );
  for (const b of panel.querySelectorAll('[data-m]')) b.onclick = () => map(Number(b.dataset.m));
  for (const b of panel.querySelectorAll('[data-level]')) b.onclick = () => start(Number(b.dataset.level));
}
function windMenu() {
  show(
    tag(),
    '选择补位方向',
    `<div class="rose">${dirs
      .map(
        (name, d) =>
          `<button data-d="${d}" ${d === game.wind ? 'disabled' : ''}><b>${symbols[d]}</b>向${name}</button>`
      )
      .join('')}</div>
    <p>还可换风 ${game.turns} 次，不消耗步数。</p>
    ${game.level.cargo.length > game.delivered ? '<p>送篓需要向' + dirs[game.level.exit] + '的风。</p>' : ''}`,
    [['保持原风向', close]]
  );
  for (const b of panel.querySelectorAll('[data-d]'))
    b.onclick = () => {
      if (turn(game, Number(b.dataset.d))) {
        cue('wind');
        status(game);
      }
      close();
    };
}
function settle() {
  const id = game.level.id,
    win = game.result === 'win';
  const title = win ? (id === 40 ? '四山尽览' : '满篓而归') : '再试一回';
  const actions = [
    ['重玩本关', () => start(id)],
    ['关卡地图', () => map()],
  ];
  if (win && id < 40) actions.unshift(['下一关', () => start(id + 1)]);
  show(
    tag(),
    title,
    (win ? '<div class="rating">' + rating(stars(game)) + '</div>' : art('bird')) +
      `<p>得分 ${game.score}　·　剩余 ${game.steps} 步</p>` +
      (memoryOnly ? '<p>进度暂存于本页</p>' : ''),
    actions,
    () => map()
  );
}
async function attempt(i, j) {
  if (busy || game.result || panel.open) return;
  select();
  pointer = null;
  busy = true;
  grid.setAttribute('aria-busy', 'true');
  try {
    const valid = legal(game, i, j);
    cue(valid ? 'swap' : 'miss');
    await exchange(i, j, valid);
    if (!valid) return;
    const frames = [],
      beforeWind = game.wind,
      beforeShuffle = game.shuffles;
    const old = { vines: game.vines.slice(), frost: game.frost.slice() };
    play(game, i, j, frames);
    await cascade(game, frames, old);
    if (beforeWind !== game.wind) cue('wind');
    if (game.shuffles !== beforeShuffle) notify('没有可走的步，已重新洗牌');
    if (game.result === 'win') {
      const k = game.level.id - 1;
      progress.stars[k] = Math.max(progress.stars[k], stars(game));
      progress.level = Math.min(k + 2, 40);
      remember();
      cue('win');
    }
  } finally {
    busy = false;
    refresh();
    if (game.result) settle();
  }
}
function available(i) {
  if (game.vines[i]) notify('先消除藤蔓旁的棋子');
  else if (game.board[i] === CARGO) notify('让茶篓随风滑到红色出口');
  else if (game.board[i] === ROCK) notify('石块会挡住补位');
  else return game.board[i] >= 0;
  return false;
}
function tap(i) {
  if (!available(i)) {
    select();
    return;
  }
  if (chosen === i) select();
  else if (chosen !== null && distance(i, chosen) === 1) attempt(chosen, i);
  else select(i);
}
function ready() {
  return !busy && !panel.open && !game.result;
}
grid.addEventListener('pointerdown', (e) => {
  const cell = e.target.closest('[data-i]');
  if (!ready() || pointer || !e.isPrimary || e.button !== 0 || !cell) return;
  hintLater();
  pointer = { id: e.pointerId, i: Number(cell.dataset.i), x: e.clientX, y: e.clientY };
  grid.setPointerCapture(e.pointerId);
});
grid.addEventListener('pointerup', (e) => {
  if (!pointer || pointer.id !== e.pointerId) return;
  const { i, x: px, y: py } = pointer;
  pointer = null;
  if (!ready()) return;
  const a = e.clientX - px,
    b = e.clientY - py;
  if (Math.max(Math.abs(a), Math.abs(b)) < grid.clientWidth / 24) return tap(i);
  select();
  const d = Math.abs(a) > Math.abs(b) ? (a > 0 ? 0 : 2) : b > 0 ? 1 : 3;
  const col = x(i) + dx[d],
    row = y(i) + dy[d],
    j = row * 8 + col;
  if (col >= 0 && col < 8 && row >= 0 && row < 8 && available(i) && available(j)) attempt(i, j);
});
for (const event of ['pointercancel', 'lostpointercapture'])
  grid.addEventListener(event, (e) => {
    if (e.pointerId === pointer?.id) pointer = null;
  });
grid.addEventListener('click', (e) => {
  const cell = e.target.closest('[data-i]');
  if (!e.detail && ready() && cell) tap(Number(cell.dataset.i));
});
$('#sound').onclick = () => {
  progress.muted = !progress.muted;
  listen(!progress.muted);
  remember();
  soundIcon();
  notify(progress.muted ? '已静音' : '已开启乐声');
};
$('#pause').onclick = () => {
  if (ready()) pause();
};
$('#stage').onclick = () => {
  if (ready()) map();
};
$('.swap').onclick = () => {
  if (ready()) windMenu();
};
$('aside').onclick = () => {
  if (ready()) help();
};
$('aside').onkeydown = (e) => {
  if (e.key === 'Enter' || e.key === ' ') $('aside').click();
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && ready()) pause();
  if (!progress.muted) listen(true);
});
document.addEventListener('pointerdown', (e) => {
  if (!progress.muted && !$('#sound').contains(e.target)) listen(true);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    listen(false);
    pointer = null;
  }
});
soundIcon();
start(progress.level);
