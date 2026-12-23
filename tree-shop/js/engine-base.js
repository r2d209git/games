// 엔진의 밑돌: 상수, 난수, 칸과 조각을 다루는 작은 함수. engine-*.js가 함께 쓴다.
export const KINDS = ['bauble', 'tree', 'bell', 'flake', 'cookie', 'sock'];
export const SPECIALS = ['rowlights', 'collights', 'gift', 'snowball', 'globe'];
export const TOOLS = { tongs: '집게', hands: '바꿔 걸기', shake: '흔들기' };
export const WARM_FULL = 45;   // 이만큼 장식을 모으면 온기 하나
export const POINT = 20;
export const ANY = -1;         // 스노볼과 코코아 잔은 어느 장식과도 짝이 아니다

function nextRandom(s) { // mulberry32
  s.rng = (s.rng + 0x6d2b79f5) >>> 0;
  let r = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
}
export const pickInt = (s, n) => Math.floor(nextRandom(s) * n);
export const copy = (s) => ({ ...s, goals: s.goals.map((g) => ({ ...g })), cells: s.cells.map((c) => ({ ...c, piece: c.piece && { ...c.piece } })) });
export const piece = (s, kind, sp = null) => ({ id: s.nextId++, kind, sp, tied: false, item: null, shift: false });

/** 장식 대신 자리를 차지하고 낙하를 막는 것 */
export const blocked = (c) => Boolean(c.box || c.lamp || c.drift);
export const isNear = (s, a, b) => { const dx = Math.abs(a % s.w - b % s.w), dy = Math.abs(Math.floor(a / s.w) - Math.floor(b / s.w)); return dx + dy === 1; };
export const movable = (s, i) => Boolean(s.cells[i]?.piece) && !s.cells[i].piece.tied;
export const inside = (s, x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h && s.cells[y * s.w + x].on;
export function trade(s, a, b) { [s.cells[a].piece, s.cells[b].piece] = [s.cells[b].piece, s.cells[a].piece]; }

export const NEIGHBORS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** 선반이 있는 이웃 칸 번호 */
export const around = (s, i) => NEIGHBORS.map(([dx, dy]) => [i % s.w + dx, Math.floor(i / s.w) + dy]).filter(([x, y]) => inside(s, x, y)).map(([x, y]) => y * s.w + x);
/** 섞거나 바꿔도 되는 장식. 묶인 것과 코코아 잔은 제자리에 둔다 */
export const looseCells = (s) => s.cells.flatMap((c, i) => (c.piece && !c.piece.tied && !c.piece.item ? [i] : []));
export function progress(s, what) { const g = s.goals.find((o) => o.what === what); if (g && g.left > 0) g.left--; }
export const view = (s) => ({
  score: s.score, moves: s.moves, warm: s.warm, warmth: s.warmth, goals: s.goals.map((g) => ({ ...g })),
  cells: s.cells.map((c) => ({ frost: c.frost, box: c.box, on: c.on, tied: Boolean(c.piece?.tied), lamp: c.lamp, drift: c.drift, mark: c.mark, starred: c.starred })),
});
