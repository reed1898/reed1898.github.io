import {
  dirs,
  dx,
  dy,
  x,
  y,
  edge,
  cells,
  CARGO,
  ROCK,
  GAP,
  kind,
  colour,
  countdown,
  afterWind,
} from './engine.js';
import { names } from './levels.js';
import { cue } from './sound.js';

export const $ = (selector) => document.querySelector(selector);
export const grid = $('.grid');
export const icon = (id, cls = '') => `<svg aria-hidden="true" class="${cls}"><use href="#${id}"/></svg>`;
const ordinary = ['bud', 'flower', 'drop', 'basket', 'pot', 'bird'];
const powers = ['', 'wind', 'column', 'fog', 'bolt'];
const powerNames = ['', '横向山风', '纵向山风', '茶雾', '春雷'];
export const symbols = ['→', '↓', '←', '↑'];

function piece(t) {
  if (t === GAP) return '';
  if (t === ROCK) return icon('stone');
  if (t === CARGO) return icon('cargo');
  const motif = ordinary[colour(t)];
  if (!kind(t)) return icon(motif);
  return icon(powers[kind(t)], 'power') + icon(motif, 'base');
}
function label(t) {
  if (t === GAP) return '山谷';
  if (t === ROCK) return '石块';
  if (t === CARGO) return '红绳茶篓';
  return names[colour(t)] + powerNames[kind(t)];
}
function goal(id, n, total, what) {
  return `<div aria-label="${what} ${n} / ${total}">${icon(id)}<b>${Math.min(n, total)}</b>/${total}</div>`;
}
function goals(s) {
  const l = s.level;
  const parts = l.goals.map(([c, n]) => goal(ordinary[c], s.collected[c], n, names[c]));
  if (l.frost.length)
    parts.push(goal('snow', l.frost.length - s.frost.reduce((a, b) => a + b, 0), l.frost.length, '融霜'));
  if (l.cargo.length) parts.push(goal('cargo', s.delivered, l.cargo.length, '送篓'));
  if (l.score) parts.push(`<div class="points">${icon('star')}<b>${s.score}</b>/${l.score}</div>`);
  const word =
    parts.length > 1
      ? '目标'
      : l.frost.length
        ? '融霜'
        : l.cargo.length
          ? '送篓'
          : l.score
            ? '得分'
            : '采集';
  const compact = parts.length > 2 || (l.score && parts.length > 1);
  $('.goals').classList.toggle('compact', !!compact);
  $('.goals').innerHTML =
    (compact ? '' : '<span>' + word + '</span>') +
    parts.join('') +
    `<div class="steps"><span>步数</span><b>${s.steps}</b></div>`;
}
export function status(s) {
  $('#stage').textContent = '第 ' + s.level.id + ' 关';
  $('.compass strong').textContent = '向' + dirs[s.wind] + '补位';
  const left = countdown(s);
  $('.compass small').textContent = left
    ? (left === 1 ? '1 步后转向' : '再走 ' + left + ' 步转向') + dirs[afterWind(s)]
    : '';
  $('.compass small').classList.toggle('soon', left === 1);
  $('.arrow').style.transform = 'rotate(' + 90 * s.wind + 'deg) scale(' + (s.wind % 2 ? 0.76 : 1) + ')';
  $('.swap span').textContent = s.turns + ' 次';
  $('.swap').disabled = !s.turns;
  goals(s);
}
export function board(view, level) {
  grid.innerHTML = cells
    .map((i) => {
      const t = view.board[i],
        ice = view.frost[i],
        vine = view.vines[i];
      const classes = [
        'cell',
        (x(i) + y(i)) % 2 ? 'celadon' : '',
        t === GAP ? 'gap' : '',
        ice ? 'frozen ice' + ice : '',
      ].join(' ');
      const exit = t !== GAP && t !== ROCK && level.cargo.length && edge(i, level.exit) === 0;
      const hint =
        (ice ? '霜冻' + ice + '层，' : '') + (vine ? '藤蔓，' : '') + label(t) + (exit ? '，出口' : '');
      return `<button type="button" class="${classes}" data-i="${i}" data-piece="${t}"
      aria-label="第${y(i) + 1}行第${x(i) + 1}列，${hint}">
      <span class="token">${piece(t)}</span>
      ${ice ? icon('snow', 'crystal') : ''}${vine ? icon('vine', 'vine') : ''}
      ${exit ? `<i class="exit side${level.exit}">${symbols[level.exit]}</i>` : ''}
    </button>`;
    })
    .join('');
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const animate = (el, keyframes, duration, easing = 'ease-out') =>
  el.animate(keyframes, { duration: reduced.matches ? 1 : duration, easing, fill: 'forwards' }).finished;
const offset = (u, v) => 'translate(' + u * 100 + '%,' + v * 100 + '%)';
const token = (i) => grid.children[i].querySelector('.token');
export async function exchange(i, j, valid) {
  await Promise.all(
    [
      [i, j],
      [j, i],
    ].map(([a, b]) => {
      const path = [{ transform: 'none' }, { transform: offset(x(b) - x(a), y(b) - y(a)) }];
      if (!valid) path.push({ transform: 'none' });
      return animate(token(a), path, valid ? 135 : 240, 'ease-in-out');
    })
  );
}
async function slide(frame) {
  const d = frame.wind,
    u = dx[d],
    v = dy[d],
    tasks = [];
  // A clipped lane prevents new pieces from crossing an upstream blocker.
  const layer = document.createElement('div');
  layer.className = 'motion';
  grid.append(layer);
  const extra = Math.max(0, ...frame.motion.map((m) => m.travel));
  for (const m of frame.motion) {
    let el = token(m.to);
    if (m.exits || m.from === null) {
      const source = m.source ?? m.to;
      const w = 1 + Math.abs(x(source) - x(m.to)),
        h = 1 + Math.abs(y(source) - y(m.to));
      const lane = document.createElement('div');
      lane.className = 'lane';
      lane.style.cssText = `left:${Math.min(x(source), x(m.to)) * 12.5}%;top:${Math.min(y(source), y(m.to)) * 12.5}%;width:${w * 12.5}%;height:${h * 12.5}%`;
      if (m.exits) lane.style.overflow = 'visible';
      else el.style.visibility = 'hidden';
      el = document.createElement('span');
      el.className = 'token';
      el.style.cssText = `width:${100 / w}%;height:${100 / h}%;right:${u > 0 ? 0 : 'auto'};bottom:${v > 0 ? 0 : 'auto'}`;
      el.innerHTML = piece(m.value);
      lane.append(el);
      layer.append(lane);
    }
    const start = { transform: offset(-u * m.travel, -v * m.travel) };
    const path = m.exits
      ? [
          start,
          { transform: 'none', offset: 0.74 },
          { transform: offset(0.6 * u, 0.6 * v) + ' scale(.4)', opacity: 0 },
        ]
      : [start, { transform: 'none' }];
    tasks.push(animate(el, path, 155 + extra * 30, 'cubic-bezier(.27,.6,.46,1)'));
  }
  await Promise.all(tasks);
}
export async function cascade(s, frames, initial) {
  for (const [n, f] of frames.entries()) {
    board({ ...(frames[n - 1] ?? initial), board: f.before }, s.level);
    if (f.converted.length) {
      for (const [i, t] of f.converted) token(i).innerHTML = piece(t);
      await animate(grid, [{ opacity: 0.7 }, { opacity: 1 }], 170);
    }
    cue('clear', n);
    await Promise.all(
      f.clear.map((i) =>
        animate(
          token(i),
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.16)', offset: 0.32 },
            { transform: 'scale(.3)', opacity: 0 },
          ],
          145
        )
      )
    );
    board(f, s.level);
    goals({ ...f, steps: s.steps, level: s.level });
    await slide(f);
  }
}
