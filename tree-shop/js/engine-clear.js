// 치우고, 떨어뜨리고, 이어지는 짝이 없을 때까지 되풀이한다.
import { ANY, KINDS, POINT, WARM_FULL, around, blocked, inside, piece, pickInt, progress, view } from './engine-base.js';
import { findGroups } from './engine-match.js';
import { deliver } from './engine-turn.js';

const REWARD = { five: 'globe', corner: 'gift', row: 'rowlights', col: 'collights', square: 'snowball', three: null };

// ---- 특수 장식이 닿는 곳
export const rowOf = (s, y) => Array.from({ length: s.w }, (_, x) => [x, y]);
export const colOf = (s, x) => Array.from({ length: s.h }, (_, y) => [x, y]);
export const square = (x, y, r) => { const out = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) out.push([x + i, y + j]); return out; };
export function rollPath(x, y, [dx, dy], s, wide = 0) {
  const out = [];
  let cx = x, cy = y;
  while (cx >= 0 && cy >= 0 && cx < s.w && cy < s.h) { for (let k = -wide; k <= wide; k++) out.push([cx + (dy ? k : 0), cy + (dx ? k : 0)]); cx += dx; cy += dy; }
  return [...out, ...square(cx - dx, cy - dy, 1)];
}
export function reach(s, i, sp, aim) {
  const x = i % s.w, y = Math.floor(i / s.w);
  const spots = {
    rowlights: () => rowOf(s, y), collights: () => colOf(s, x), gift: () => square(x, y, 1),
    snowball: () => rollPath(x, y, aim?.dir ?? [0, 1], s),
    globe: () => { const k = aim?.kind ?? commonKind(s); return s.cells.flatMap((c, j) => (c.piece?.kind === k ? [[j % s.w, Math.floor(j / s.w)]] : [])).concat([[x, y]]); },
  }[sp]();
  return spots.filter(([a, b]) => inside(s, a, b)).map(([a, b]) => b * s.w + a);
}
function commonKind(s) {
  const count = Array(s.kinds).fill(0);
  s.cells.forEach((c) => { if (c.piece && c.piece.kind >= 0) count[c.piece.kind]++; });
  return count.indexOf(Math.max(...count));
}

// ---- 치우기
/** hits: 지울 칸, matched: 짝으로 맞은 칸(옆의 상자·등불·눈더미를 두드린다), made: 새로 생길 특수 장식, safe: 건드리지 않을 조각 id */
export function clear(s, steps, { hits, matched = [], made = [], fired = [], safe = [], chain }) {
  const gone = new Map(), bursts = [], queue = [...hits], knocked = new Set(), frost = [], untied = [], marks = [];
  const spare = new Set(fired);
  const visit = (i) => {
    const c = s.cells[i];
    if (gone.has(i)) return;
    if (blocked(c)) { knocked.add(i); return; }
    if (!c.piece || c.piece.item || safe.includes(c.piece.id)) return;
    if (c.piece.tied) { if (!untied.includes(i)) { untied.push(i); c.piece.tied = false; melt(i); } return; }
    if (untied.includes(i)) return;
    gone.set(i, c.piece);
    melt(i);
    if (c.piece.sp && !spare.has(i)) { const cells = reach(s, i, c.piece.sp); bursts.push({ i, sp: c.piece.sp, dir: [0, 1], cells }); queue.push(...cells); }
  };
  const melt = (i) => { if (s.cells[i].frost) { s.cells[i].frost--; frost.push(i); progress(s, 'frost'); } };
  while (queue.length) visit(queue.shift());
  for (const i of matched) for (const j of around(s, i)) if (blocked(s.cells[j])) knocked.add(j);
  const { boxes, lamps, drifts } = knock(s, knocked);
  for (const [i, p] of gone) {
    const c = s.cells[i];
    if (p.kind >= 0) progress(s, KINDS[p.kind]);
    if (p.kind >= 0 && p.kind === c.mark) { c.mark = null; c.starred = true; marks.push(i); progress(s, 'star'); }
    c.piece = null;
  }
  const points = (gone.size + (knocked.size + marks.length) * 2 + frost.length) * POINT * chain;
  s.score += points;
  s.best = Math.max(s.best, chain);
  s.warm += gone.size;
  while (s.warm >= WARM_FULL) { s.warm -= WARM_FULL; s.warmth++; }
  const born = made.filter((m) => !s.cells[m.i].piece && !blocked(s.cells[m.i])).map((m) => { s.cells[m.i].piece = piece(s, m.sp === 'globe' ? ANY : m.kind, m.sp); return { i: m.i, piece: { ...s.cells[m.i].piece } }; });
  steps.push({ t: 'clear', chain, points, gone: [...gone].map(([i, p]) => ({ i, id: p.id, kind: p.kind })), boxes, frost, untied, bursts, born, lamps, drifts, marks, view: view(s) });
  const spared = [...safe, ...born.map((b) => b.piece.id)]; // 방금 만든 특수 장식은 등불이 건드리지 않는다
  for (const { i, left } of lamps) if (!left) shine(s, steps, i, spared, chain);
}
/** 자리를 차지한 것을 한 번씩 두드린다 */
function knock(s, cells) {
  const boxes = [], lamps = [], drifts = [];
  for (const i of cells) {
    const c = s.cells[i];
    if (c.box) { c.box--; boxes.push(i); if (!c.box) progress(s, 'box'); }
    else if (c.lamp) { c.lamp--; lamps.push({ i, left: c.lamp }); if (!c.lamp) progress(s, 'lamp'); }
    else { c.drift = false; drifts.push(i); progress(s, 'drift'); }
  }
  return { boxes, lamps, drifts };
}
/** 다 켜진 등불이 가로세로 한 줄을 비춘다 */
function shine(s, steps, i, safe, chain) {
  const cells = [...rowOf(s, Math.floor(i / s.w)), ...colOf(s, i % s.w)].filter(([x, y]) => inside(s, x, y)).map(([x, y]) => y * s.w + x);
  steps.push({ t: 'fire', look: 'lantern', i, cells: [...new Set(cells)] });
  clear(s, steps, { hits: cells, safe, chain });
}
// 세로로 떨어진다. 상자·등불·눈더미와 묶인 장식은 제자리에 있고, 그 아래 빈칸은 새 장식이 채운다
function fall(s, steps) {
  const moves = [], spawn = [];
  for (let x = 0; x < s.w; x++) {
    let floor = s.h - 1;
    for (let y = s.h - 1; y >= -1; y--) {
      const c = y >= 0 ? s.cells[y * s.w + x] : null;
      if (c && c.on && !blocked(c) && !c.piece?.tied) continue;
      settleColumn(s, x, y + 1, floor, moves, spawn);
      floor = y - 1;
    }
  }
  if (moves.length || spawn.length) steps.push({ t: 'fall', moves, spawn });
}
function settleColumn(s, x, top, bottom, moves, spawn) {
  let to = bottom;
  for (let y = bottom; y >= top; y--) {
    const from = y * s.w + x;
    if (!s.cells[from].piece) continue;
    const dest = to * s.w + x;
    if (dest !== from) { s.cells[dest].piece = s.cells[from].piece; s.cells[from].piece = null; moves.push({ id: s.cells[dest].piece.id, from, to: dest }); }
    to--;
  }
  const count = to - top + 1;
  for (; to >= top; to--) {
    const i = to * s.w + x;
    s.cells[i].piece = { ...piece(s, pickInt(s, s.kinds)), shift: bringsAurora(s) };
    spawn.push({ piece: { ...s.cells[i].piece }, to: i, drop: count, top });
  }
}

// 오로라 장식은 치워도 사라지지 않고, 처음 수를 채울 때까지 새 장식에 섞여 돌아온다
const AURORA_CHANCE = 3;
const bringsAurora = (s) => s.auroras > 0 && s.cells.filter((c) => c.piece?.shift).length < s.auroras && pickInt(s, AURORA_CHANCE) === 0;

export function settle(s, steps, chain, focus = []) {
  for (;;) {
    fall(s, steps);
    const groups = findGroups(s);
    if (!groups.length) { if (deliver(s, steps)) continue; break; }
    chain++;
    clearGroups(s, steps, groups, chain, focus);
  }
  return chain;
}
export function clearGroups(s, steps, groups, chain, focus) {
  const cells = groups.flatMap((g) => g.cells);
  const made = groups.filter((g) => REWARD[g.shape]).map((g) => ({ sp: REWARD[g.shape], kind: g.kind, i: g.cells.find((c) => focus.includes(c) && !s.cells[c].piece.tied) ?? g.cells.find((c) => !s.cells[c].piece.tied && !s.cells[c].piece.sp) ?? g.cells[0] }));
  clear(s, steps, { hits: cells, matched: cells, made, chain });
}
