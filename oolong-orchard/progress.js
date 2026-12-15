export const storageKey = 'teawind-1';
export function read() {
  let data;
  try {
    data = JSON.parse(localStorage.getItem(storageKey));
  } catch {
    /* Use the in-memory defaults. */
  }
  const stars = Array.from({ length: 40 }, (_, i) => {
    const n = data?.stars?.[i];
    return [1, 2, 3].includes(n) ? n : 0;
  });
  const unlocked = limit(stars);
  const level =
    Number.isInteger(data?.level) && data.level >= 1 && data.level <= unlocked ? data.level : unlocked;
  return {
    stars,
    level,
    guide: data?.guide === true,
    muted: data?.muted !== false,
    seen: Array.isArray(data?.seen) ? data.seen.filter(Number.isInteger) : [],
  };
}
export function limit(stars) {
  const n = stars.indexOf(0);
  return n < 0 ? 40 : n + 1;
}
export function save(game) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(game));
    return true;
  } catch {
    return false;
  }
}
