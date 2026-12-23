// 진행 저장. 저장소가 막힌 브라우저(사생활 보호 모드 등)에서도 게임은 된다.
const KEY = 'treeshop.v1';
const EMPTY = { stars: {}, best: {}, losses: {}, met: {}, volume: { music: 0.6, sfx: 0.8 }, run: null };

export function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!raw || typeof raw !== 'object') return EMPTY;
    return { ...EMPTY, ...raw, volume: { ...EMPTY.volume, ...raw.volume } };
  } catch { return EMPTY; }
}
export function store(save) {
  try { localStorage.setItem(KEY, JSON.stringify(save)); return true; } catch { return false; }
}
export const cleared = (save) => { let n = 0; while (save.stars[n + 1]) n++; return n; };
export function withWin(save, id, stars, score) {
  return { ...save, run: null, stars: { ...save.stars, [id]: Math.max(save.stars[id] ?? 0, stars) }, best: { ...save.best, [id]: Math.max(save.best[id] ?? 0, score) }, losses: { ...save.losses, [id]: 0 } };
}
export const withLoss = (save, id) => ({ ...save, run: null, losses: { ...save.losses, [id]: (save.losses[id] ?? 0) + 1 } });
export const wiped = (save) => ({ ...EMPTY, volume: save.volume });
