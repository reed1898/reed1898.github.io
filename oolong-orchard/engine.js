// Pure rules shared by the browser, the replay tests and both simulation policies.
// A non-negative piece stores its colour in the low base-six digit.
export const EMPTY = -1,
  CARGO = -2,
  ROCK = -3,
  GAP = -4;
export const ROW = 1,
  COLUMN = 2,
  FOG = 3,
  BOLT = 4;
export const kind = (t) => (t < 0 ? -1 : Math.floor(t / 6));
export const colour = (t) => (t < 0 ? -1 : t % 6);
export const dirs = ['右', '下', '左', '上'];
export const dx = [1, 0, -1, 0],
  dy = [0, 1, 0, -1];
export const cells = Array.from({ length: 64 }, (_, i) => i);
export const x = (i) => i % 8,
  y = (i) => i >> 3;
export const distance = (i, j) => Math.abs(x(i) - x(j)) + Math.abs(y(i) - y(j));
export const neighbors = cells.map((i) => cells.filter((j) => distance(i, j) === 1));
const pairs = cells.flatMap((i) => neighbors[i].filter((j) => i < j).map((j) => [i, j]));
// Lanes run from the leeward end towards the source of the wind.
const lanes = dirs.map((_, d) =>
  Array.from({ length: 8 }, (_, n) =>
    Array.from({ length: 8 }, (_, k) => [8 * n + 7 - k, 8 * (7 - k) + n, 8 * n + k, 8 * k + n][d])
  )
);
export const edge = (i, d) => [7 - x(i), 7 - y(i), x(i), y(i)][d];
const lines = [...lanes[2], ...lanes[3]];
const triples = cells.map((i) =>
  lines
    .filter((line) => line.includes(i))
    .flatMap((line) => {
      const p = line.indexOf(i),
        out = [];
      for (let j = Math.max(0, p - 2); j <= Math.min(p, 5); j++)
        out.push(line.slice(j, j + 3).filter((v) => v !== i));
      return out;
    })
);
export function random(seed) {
  // Mulberry32, one stream per game. Decisions have their own independent stream.
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const next = (s) => Math.floor(6 * s.rng());
const swap = (b, i, j) => {
  const t = b[i];
  b[i] = b[j];
  b[j] = t;
};
const free = (s, i) => s.board[i] >= 0 && !s.vines[i];
const matchColour = (s, i) => (s.vines[i] ? -1 : colour(s.board[i]));
function makesLine(s, to, from) {
  const c = colour(s.board[from]);
  for (const [a, b] of triples[to]) {
    if (a !== from && b !== from && matchColour(s, a) === c && matchColour(s, b) === c) return true;
  }
  return false;
}
export function legal(s, i, j) {
  if (!free(s, i) || !free(s, j) || distance(i, j) !== 1) return false;
  const a = s.board[i],
    b = s.board[j];
  return (
    (a >= 6 && b >= 6) ||
    kind(a) === BOLT ||
    kind(b) === BOLT ||
    (colour(a) !== colour(b) && (makesLine(s, i, j) || makesLine(s, j, i)))
  );
}
export const moves = (s) => pairs.filter(([a, b]) => legal(s, a, b));
const hasMove = (s) => pairs.some(([a, b]) => legal(s, a, b));
export function create(level, seed) {
  const s = {
    level,
    board: cells.map(() => EMPTY),
    frost: cells.map(() => 0),
    vines: cells.map(() => false),
    rng: random(seed),
    steps: level.steps,
    wind: level.wind,
    turns: level.turns,
    collected: [0, 0, 0, 0, 0, 0],
    score: 0,
    delivered: 0,
    result: '',
    shuffles: 0,
  };
  for (const i of level.gaps) s.board[i] = GAP;
  for (const i of level.rocks) s.board[i] = ROCK;
  for (const i of level.cargo) s.board[i] = CARGO;
  for (const i of level.frost) s.frost[i]++;
  for (const i of level.vines) s.vines[i] = true;
  for (const i of cells) {
    if (s.board[i] !== EMPTY) continue;
    do s.board[i] = next(s);
    while (
      (x(i) > 1 && s.board[i] === s.board[i - 1] && s.board[i] === s.board[i - 2]) ||
      (i >= 16 && s.board[i] === s.board[i - 8] && s.board[i] === s.board[i - 16])
    );
  }
  ensureMove(s);
  return s;
}
export function turn(s, d) {
  if (s.result || !Number.isInteger(d) || !dirs[d] || d === s.wind || s.turns <= 0) return false;
  s.wind = d;
  s.turns--;
  return true;
}
export const countdown = (s) =>
  s.level.period ? s.level.period - ((s.level.steps - s.steps) % s.level.period) : 0;
export const afterWind = (s) => (s.wind + s.level.spin + 4) % 4;
export function matches(s) {
  const runs = [];
  for (let l = 0; l < 16; l++) {
    const line = lines[l];
    let start = 0;
    while (start < 8) {
      const c = matchColour(s, line[start]);
      let end = start + 1;
      if (c >= 0) {
        while (end < 8 && matchColour(s, line[end]) === c) end++;
        if (end - start >= 3) runs.push({ indexes: line.slice(start, end), type: l < 8 ? ROW : COLUMN });
      }
      start = end;
    }
  }
  return runs;
}
// Partition intersecting runs. Five straight takes precedence over a junction.
function formations(s, runs, preferred) {
  const created = new Map();
  while (runs.length) {
    const group = [runs.pop()];
    const members = new Set(group[0].indexes);
    let junction;
    for (let p = 0; p < group.length; p++) {
      for (let k = runs.length - 1; k >= 0; k--) {
        const hit = runs[k].indexes.find((i) => members.has(i));
        if (hit === undefined) continue;
        junction ??= hit;
        for (const i of runs[k].indexes) members.add(i);
        group.push(runs.splice(k, 1)[0]);
      }
    }
    const longest = group.reduce((a, b) => (a.indexes.length >= b.indexes.length ? a : b));
    const n = longest.indexes.length;
    const type = n >= 5 ? BOLT : junction !== undefined ? FOG : n === 4 ? longest.type : 0;
    if (!type) continue;
    const i = preferred.find((p) => members.has(p)) ?? junction ?? longest.indexes[n >> 1];
    created.set(i, type * 6 + colour(s.board[i]));
  }
  return created;
}
const rows = lanes[2],
  columns = lanes[3];
const box = (i, r) => cells.filter((j) => Math.max(Math.abs(x(i) - x(j)), Math.abs(y(i) - y(j))) <= r);
const fogAreas = cells.map((i) => box(i, 1));
const wideCross = cells.map((i) =>
  cells.filter((j) => Math.min(Math.abs(x(i) - x(j)), Math.abs(y(i) - y(j))) <= 1)
);
function addAll(set, list) {
  for (const i of list) set.add(i);
}

function effect(s, runs, first) {
  const board = s.board,
    hit = new Set(),
    fired = new Set(),
    converted = [];
  const made = formations(s, runs.slice(), first);
  const same = (c) => cells.filter((i) => colour(board[i]) === c);
  function fire(i, type) {
    if (type === ROW) addAll(hit, rows[y(i)]);
    if (type === COLUMN) addAll(hit, columns[x(i)]);
    if (type === FOG) addAll(hit, fogAreas[i]);
    if (type === BOLT) addAll(hit, same(colour(board[i])));
  }
  for (const run of runs) addAll(hit, run.indexes);
  if (first.length) {
    // After the swap the dragged piece is at a, the drop site.
    const [a, b] = first;
    const ka = kind(board[a]),
      kb = kind(board[b]);
    if (ka === BOLT || kb === BOLT || (ka && kb)) {
      hit.add(a);
      hit.add(b);
      fired.add(a);
      fired.add(b);
      if (ka === BOLT && kb === BOLT) addAll(hit, cells);
      else if (ka === BOLT || kb === BOLT) {
        const other = ka === BOLT ? b : a,
          type = kind(board[other]);
        for (const i of same(colour(board[other]))) {
          hit.add(i);
          if (type && !s.vines[i]) {
            fired.add(i);
            converted.push([i, type * 6 + colour(board[other])]);
            fire(i, type);
          }
        }
      } else if (ka === FOG && kb === FOG) addAll(hit, box(a, 2));
      else if (ka === FOG || kb === FOG) addAll(hit, wideCross[a]);
      else {
        fire(a, ROW);
        fire(a, COLUMN);
      }
    }
  }
  // Set iterators visit newly added cells too, and never trigger a piece twice.
  for (const i of hit) {
    if (!free(s, i) || fired.has(i)) continue;
    if (kind(board[i]) > 0) fire(i, kind(board[i]));
  }
  const clear = [],
    unlock = new Set();
  for (const i of hit) {
    if (s.vines[i]) unlock.add(i);
    if (!free(s, i)) continue;
    clear.push(i);
    for (const j of neighbors[i]) if (s.vines[j]) unlock.add(j);
  }
  return { clear, made, unlock, converted };
}
// Only the visible first wave. No random draws, refill or future cascades.
export function preview(s, i, j) {
  swap(s.board, i, j);
  const a = kind(s.board[i]),
    b = kind(s.board[j]);
  const combo = (a > 0 && b > 0) || a === BOLT || b === BOLT;
  const wave = effect(s, combo ? [] : matches(s), [j, i]);
  swap(s.board, i, j);
  return wave;
}

export function segments(s, d = s.wind) {
  const result = [];
  for (const lane of lanes[d]) {
    let chain = [];
    for (const i of lane) {
      if (s.board[i] <= ROCK || s.vines[i]) {
        if (chain.length) result.push(chain);
        chain = [];
      } else chain.push(i);
    }
    if (chain.length) result.push(chain);
  }
  return result;
}
// Compact each segment independently. Motion records are expressed in cells.
// A new piece starts just beyond the source edge of its own segment.
export function refill(s, motion) {
  const b = s.board,
    d = s.wind;
  for (const line of segments(s)) {
    let write = 0;
    for (let k = 0; k < line.length; k++) {
      const from = line[k],
        value = b[from];
      if (value === EMPTY) continue;
      const to = line[write];
      const exits = value === CARGO && d === s.level.exit && edge(to, d) === 0;
      if (motion && (write !== k || exits)) motion.push({ to, from, value, travel: k - write, exits });
      if (exits) {
        s.delivered++;
        continue;
      }
      b[to] = value;
      write++;
    }
    const vacancies = line.length - write;
    for (; write < line.length; write++) {
      const to = line[write];
      b[to] = next(s);
      if (motion) motion.push({ to, from: null, value: b[to], travel: vacancies, source: line.at(-1) });
    }
  }
}
export function ensureMove(s) {
  if (hasMove(s)) return false;
  const indexes = cells.filter((i) => free(s, i));
  for (let attempt = 0; attempt < 128; attempt++) {
    for (let p = indexes.length - 1; p > 0; p--)
      swap(s.board, indexes[p], indexes[Math.floor((p + 1) * s.rng())]);
    if (!matches(s).length && hasMove(s)) {
      s.shuffles++;
      return true;
    }
  }
  // Extremely skewed colour bags can have no playable permutation. Re-deal
  // colours without moving terrain, losing powers or crediting any objective.
  const route = pairs.find(([i, j]) => free(s, i) && free(s, j));
  if (!route) throw Error('棋盘没有相邻的可移动格');
  for (const i of indexes) {
    const banned = new Set();
    if (x(i) >= 2 && matchColour(s, i - 1) === matchColour(s, i - 2)) banned.add(matchColour(s, i - 1));
    if (i >= 16 && matchColour(s, i - 8) === matchColour(s, i - 16)) banned.add(matchColour(s, i - 8));
    let c = next(s);
    while (banned.has(c)) c = (c + 1) % 6;
    s.board[i] = kind(s.board[i]) * 6 + c;
  }
  if (!hasMove(s)) s.board[route[0]] = BOLT * 6 + colour(s.board[route[0]]);
  s.shuffles++;
  return true;
}
export const won = (s) =>
  s.delivered === s.level.cargo.length &&
  !s.frost.some(Boolean) &&
  s.score >= s.level.score &&
  s.level.goals.every(([c, n]) => s.collected[c] >= n);
export const stars = (s) =>
  s.result === 'win'
    ? 1 + Number(s.steps >= s.level.steps * 0.12) + Number(s.steps >= s.level.steps * 0.3)
    : 0;

export function play(s, i, j, frames) {
  if (s.result || !legal(s, i, j)) return false;
  let wave = preview(s, i, j);
  swap(s.board, i, j);
  const rotate = countdown(s) === 1;
  s.steps--;
  let chain = 0;
  while (wave) {
    const { clear, made, unlock, converted } = wave;
    const before = frames && s.board.slice();
    for (const p of clear) {
      s.collected[colour(s.board[p])]++;
      s.board[p] = EMPTY;
      if (s.frost[p]) s.frost[p]--;
    }
    for (const p of unlock) s.vines[p] = false;
    for (const [p, t] of made) s.board[p] = t;
    s.score += clear.length * 10 * Math.min(++chain, 5);
    const motion = frames && [];
    refill(s, motion);
    if (frames)
      frames.push({
        before,
        clear,
        made,
        converted,
        motion,
        wind: s.wind,
        board: s.board.slice(),
        vines: s.vines.slice(),
        frost: s.frost.slice(),
        collected: s.collected.slice(),
        score: s.score,
        delivered: s.delivered,
      });
    const runs = matches(s);
    wave = runs.length ? effect(s, runs, []) : null;
  }
  if (rotate) s.wind = afterWind(s);
  if (won(s)) s.result = 'win';
  else if (!s.steps) s.result = 'lose';
  else ensureMove(s);
  return true;
}
