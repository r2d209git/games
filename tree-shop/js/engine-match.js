// 짝 찾기와 둘 수 있는 수 찾기. 상태를 바꾸지 않는다.
import { ANY, isNear, movable, trade } from './engine-base.js';

/** → [{cells, kind, shape:'three'|'row'|'col'|'corner'|'square'|'five'}] */
export function findGroups(s) {
  const { w, h } = s;
  const kind = (x, y) => (x < w && y < h ? s.cells[y * w + x].piece?.kind ?? null : null);
  const parts = [];
  const scan = (n, m, at, dir) => {
    for (let a = 0; a < n; a++) for (let b = 0; b < m;) {
      const k = kind(...at(a, b));
      let e = b + 1;
      while (k !== null && k !== ANY && e < m && kind(...at(a, e)) === k) e++;
      if (k !== null && k !== ANY && e - b >= 3) parts.push({ dir, kind: k, cells: Array.from({ length: e - b }, (_, i) => { const [x, y] = at(a, b + i); return y * w + x; }) });
      b = e;
    }
  };
  scan(h, w, (y, x) => [x, y], 'row');
  scan(w, h, (x, y) => [x, y], 'col');
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const k = kind(x, y);
    if (k !== null && k !== ANY && kind(x + 1, y) === k && kind(x, y + 1) === k && kind(x + 1, y + 1) === k) parts.push({ dir: 'square', kind: k, cells: [0, 1, w, w + 1].map((d) => y * w + x + d) });
  }
  const groups = [];
  for (const part of parts) {
    const touching = groups.filter((g) => g.kind === part.kind && g.cells.some((c) => part.cells.includes(c)));
    const merged = { kind: part.kind, parts: [part, ...touching.flatMap((g) => g.parts)], cells: [...new Set([...part.cells, ...touching.flatMap((g) => g.cells)])] };
    touching.forEach((g) => groups.splice(groups.indexOf(g), 1));
    groups.push(merged);
  }
  return groups.map((g) => ({ ...g, shape: shapeOf(g.parts) }));
}
function shapeOf(parts) {
  const longest = (dir) => Math.max(0, ...parts.filter((p) => p.dir === dir).map((p) => p.cells.length));
  const row = longest('row'), col = longest('col');
  if (Math.max(row, col) >= 5) return 'five';
  if (row >= 3 && col >= 3) return 'corner';
  if (row === 4) return 'row';
  if (col === 4) return 'col';
  return parts.some((p) => p.dir === 'square') ? 'square' : 'three';
}

/** 이 칸이 짝에 드는가. 판 전체를 훑지 않고 둘레만 본다 */
function joins(s, i) {
  const { w, h, cells } = s, x = i % w, y = Math.floor(i / w), kind = cells[i].piece?.kind ?? ANY;
  if (kind === ANY) return false;
  const same = (dx, dy) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < w && b < h && cells[b * w + a].piece?.kind === kind; };
  const run = (dx, dy) => { let n = 0; while (same(dx * (n + 1), dy * (n + 1))) n++; return n; };
  if (run(-1, 0) + run(1, 0) >= 2 || run(0, -1) + run(0, 1) >= 2) return true;
  return [-1, 1].some((dx) => [-1, 1].some((dy) => same(dx, 0) && same(0, dy) && same(dx, dy)));
}
function matches(s, i, j) {
  trade(s, i, j);
  const ok = joins(s, i) || joins(s, j);
  trade(s, i, j);
  return ok;
}
/** 할 수 있는 수 하나, 없으면 null */
export function findMove(s) {
  for (let i = 0; i < s.cells.length; i++) if (s.cells[i].piece?.sp && !s.cells[i].piece.tied) return { a: i, b: i };
  return allSwaps(s)[0] ?? null;
}
/** 통하는 바꾸기 전부. 눈덩이는 미는 쪽이 중요하므로 a가 눈덩이다 */
export function allSwaps(state) {
  const s = { ...state, cells: state.cells.map((c) => ({ ...c })) }; // 잠깐 바꿔 보므로 넘겨받은 상태는 건드리지 않는다
  const out = [];
  for (let i = 0; i < s.cells.length; i++) for (const j of [i + 1, i + s.w]) {
    if (j >= s.cells.length || !isNear(s, i, j) || !movable(s, i) || !movable(s, j)) continue;
    const [p, q] = [s.cells[i].piece.sp, s.cells[j].piece.sp];
    const hasItem = s.cells[i].piece.item || s.cells[j].piece.item; // 코코아 잔은 스노볼에 담기지 않는다
    if ((p && q) || (!hasItem && (p === 'globe' || q === 'globe')) || p === 'snowball') { out.push({ a: i, b: j }); continue; }
    if (q === 'snowball') { out.push({ a: j, b: i }); continue; }
    if (matches(s, i, j)) out.push({ a: i, b: j });
  }
  return out;
}

