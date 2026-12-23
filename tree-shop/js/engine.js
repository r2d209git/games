// 판의 규칙. 화면도 시계도 모른다. 모든 행동은 새 상태와, 화면이 차례로 보여 줄 steps를 돌려준다.
export const KINDS = ['bauble', 'tree', 'bell', 'flake', 'cookie', 'sock'];
export const SPECIALS = ['rowlights', 'collights', 'gift', 'snowball', 'globe'];
export const TOOLS = { tongs: '집게', hands: '바꿔 걸기', shake: '흔들기' };
export const WARM_FULL = 45;   // 이만큼 장식을 모으면 온기 하나
const POINT = 20;
const ANY = -1;                // 스노볼은 어느 장식과도 짝이 아니다

function nextRandom(s) { // mulberry32
  s.rng = (s.rng + 0x6d2b79f5) >>> 0;
  let r = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
}
const pickInt = (s, n) => Math.floor(nextRandom(s) * n);
const copy = (s) => ({ ...s, goals: s.goals.map((g) => ({ ...g })), cells: s.cells.map((c) => ({ ...c, piece: c.piece && { ...c.piece } })) });
const piece = (s, kind, sp = null) => ({ id: s.nextId++, kind, sp, tied: false });

// 판 글자: . 빈 선반  f/F 서리 한두 겹  b/B 포장 상자 한두 겹  t 리본에 묶인 장식  # 선반 없음
export function createGame(level, seed = 1) {
  const rows = level.map;
  const s = {
    w: rows[0].length, h: rows.length, kinds: level.kinds, rng: seed >>> 0, nextId: 1, over: null,
    moves: level.moves, score: 0, warm: 0, warmth: 1, best: 0, goals: level.goals.map((g) => ({ ...g, left: g.n })), cells: [],
  };
  s.cells = [...rows.join('')].map((ch) => ({
    on: ch !== '#', frost: ch === 'f' ? 1 : ch === 'F' ? 2 : 0, box: ch === 'b' ? 1 : ch === 'B' ? 2 : 0, wants: ch === 't', piece: null,
  }));
  do {
    s.cells.forEach((c, i) => { if (c.on && !c.box) { c.piece = piece(s, freshKind(s, i)); c.piece.tied = c.wants; } });
  } while (!findMove(s));
  s.cells.forEach((c) => { delete c.wants; });
  return s;
}
// 처음부터 짝이 맞아 있지 않게 고른다
function freshKind(s, i) {
  const { w } = s;
  const at = (x, y) => (x < 0 || y < 0 ? null : s.cells[y * w + x].piece?.kind);
  const x = i % w, y = Math.floor(i / w);
  const bad = (k) => (at(x - 1, y) === k && at(x - 2, y) === k) || (at(x, y - 1) === k && at(x, y - 2) === k) || (at(x - 1, y) === k && at(x, y - 1) === k && at(x - 1, y - 1) === k);
  const good = Array.from({ length: s.kinds }, (_, k) => k).filter((k) => !bad(k));
  return good[pickInt(s, good.length)];
}

export const isNear = (s, a, b) => { const dx = Math.abs(a % s.w - b % s.w), dy = Math.abs(Math.floor(a / s.w) - Math.floor(b / s.w)); return dx + dy === 1; };
const movable = (s, i) => Boolean(s.cells[i]?.piece) && !s.cells[i].piece.tied;
const inside = (s, x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h && s.cells[y * s.w + x].on;
function trade(s, a, b) { [s.cells[a].piece, s.cells[b].piece] = [s.cells[b].piece, s.cells[a].piece]; }

// ---- 짝 찾기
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
const REWARD = { five: 'globe', corner: 'gift', row: 'rowlights', col: 'collights', square: 'snowball', three: null };

/** 이 칸이 짝에 드는가. 판 전체를 훑지 않고 둘레만 본다 */
function joins(s, i) {
  const { w, h, cells } = s, x = i % w, y = Math.floor(i / w), kind = cells[i].piece?.kind ?? ANY;
  if (kind === ANY) return false;
  const same = (dx, dy) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < w && b < h && cells[b * w + a].piece?.kind === kind; };
  const run = (dx, dy) => { let n = 0; while (same(dx * (n + 1), dy * (n + 1))) n++; return n; };
  if (run(-1, 0) + run(1, 0) >= 2 || run(0, -1) + run(0, 1) >= 2) return true;
  return [-1, 1].some((dx) => [-1, 1].some((dy) => same(dx, 0) && same(0, dy) && same(dx, dy)));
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
    if ((p && q) || p === 'globe' || q === 'globe' || p === 'snowball') { out.push({ a: i, b: j }); continue; }
    if (q === 'snowball') { out.push({ a: j, b: i }); continue; }
    trade(s, i, j);
    const ok = joins(s, i) || joins(s, j);
    trade(s, i, j);
    if (ok) out.push({ a: i, b: j });
  }
  return out;
}

// ---- 특수 장식이 닿는 곳
const rowOf = (s, y) => Array.from({ length: s.w }, (_, x) => [x, y]);
const colOf = (s, x) => Array.from({ length: s.h }, (_, y) => [x, y]);
const square = (x, y, r) => { const out = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) out.push([x + i, y + j]); return out; };
function rollPath(x, y, [dx, dy], s, wide = 0) {
  const out = [];
  let cx = x, cy = y;
  while (cx >= 0 && cy >= 0 && cx < s.w && cy < s.h) { for (let k = -wide; k <= wide; k++) out.push([cx + (dy ? k : 0), cy + (dx ? k : 0)]); cx += dx; cy += dy; }
  return [...out, ...square(cx - dx, cy - dy, 1)];
}
function reach(s, i, sp, aim) {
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
/** hits: 지울 칸, matched: 짝으로 맞은 칸(옆 상자를 두드린다), made: 새로 생길 특수 장식 */
function clear(s, steps, { hits, matched = [], made = [], fired = [], chain }) {
  const gone = new Map(), bursts = [], queue = [...hits], boxes = new Set(), frost = [], untied = [];
  const spare = new Set(fired);
  const visit = (i) => {
    const c = s.cells[i];
    if (gone.has(i)) return;
    if (c.box) { boxes.add(i); return; }
    if (!c.piece) return;
    if (c.piece.tied) { if (!untied.includes(i)) { untied.push(i); c.piece.tied = false; melt(i); } return; }
    if (untied.includes(i)) return;
    gone.set(i, c.piece);
    melt(i);
    if (c.piece.sp && !spare.has(i)) { const cells = reach(s, i, c.piece.sp); bursts.push({ i, sp: c.piece.sp, dir: [0, 1], cells }); queue.push(...cells); }
  };
  const melt = (i) => { if (s.cells[i].frost) { s.cells[i].frost--; frost.push(i); progress(s, 'frost'); } };
  while (queue.length) visit(queue.shift());
  for (const i of matched) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = i % s.w + dx, y = Math.floor(i / s.w) + dy;
    if (inside(s, x, y) && s.cells[y * s.w + x].box) boxes.add(y * s.w + x);
  }
  for (const i of boxes) { s.cells[i].box--; if (!s.cells[i].box) progress(s, 'box'); }
  for (const [i, p] of gone) { if (p.kind >= 0) progress(s, KINDS[p.kind]); s.cells[i].piece = null; }
  const points = (gone.size + boxes.size * 2 + frost.length) * POINT * chain;
  s.score += points;
  s.best = Math.max(s.best, chain);
  s.warm += gone.size;
  while (s.warm >= WARM_FULL) { s.warm -= WARM_FULL; s.warmth++; }
  const born = made.filter((m) => !s.cells[m.i].piece && !s.cells[m.i].box).map((m) => { s.cells[m.i].piece = piece(s, m.sp === 'globe' ? ANY : m.kind, m.sp); return { i: m.i, piece: { ...s.cells[m.i].piece } }; });
  steps.push({ t: 'clear', chain, points, gone: [...gone].map(([i, p]) => ({ i, id: p.id, kind: p.kind })), boxes: [...boxes], frost, untied, bursts, born, view: view(s) });
}
function progress(s, what) { const g = s.goals.find((o) => o.what === what); if (g && g.left > 0) g.left--; }
const view = (s) => ({ score: s.score, moves: s.moves, warm: s.warm, warmth: s.warmth, goals: s.goals.map((g) => ({ ...g })), cells: s.cells.map((c) => ({ frost: c.frost, box: c.box, on: c.on, tied: Boolean(c.piece?.tied) })) });

// 세로로 떨어진다. 상자와 묶인 장식은 제자리에 있고, 그 아래 빈칸은 새 장식이 채운다
function fall(s, steps) {
  const moves = [], spawn = [];
  for (let x = 0; x < s.w; x++) {
    let floor = s.h - 1;
    for (let y = s.h - 1; y >= -1; y--) {
      const c = y >= 0 ? s.cells[y * s.w + x] : null;
      if (c && c.on && !c.box && !c.piece?.tied) continue;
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
    s.cells[i].piece = piece(s, pickInt(s, s.kinds));
    spawn.push({ piece: { ...s.cells[i].piece }, to: i, drop: count, top });
  }
}

function settle(s, steps, chain, focus = []) {
  for (;;) {
    fall(s, steps);
    const groups = findGroups(s);
    if (!groups.length) break;
    chain++;
    clearGroups(s, steps, groups, chain, focus);
  }
  return chain;
}
function clearGroups(s, steps, groups, chain, focus) {
  const cells = groups.flatMap((g) => g.cells);
  const made = groups.filter((g) => REWARD[g.shape]).map((g) => ({ sp: REWARD[g.shape], kind: g.kind, i: g.cells.find((c) => focus.includes(c) && !s.cells[c].piece.tied) ?? g.cells.find((c) => !s.cells[c].piece.tied && !s.cells[c].piece.sp) ?? g.cells[0] }));
  clear(s, steps, { hits: cells, matched: cells, made, chain });
}

// ---- 손님이 하는 일
export function swap(state, a, b) {
  if (state.over || !isNear(state, a, b) || !movable(state, a) || !movable(state, b)) return { state, steps: [], ok: false };
  const s = copy(state), steps = [{ t: 'swap', a, b }];
  const pa = s.cells[a].piece, pb = s.cells[b].piece;
  trade(s, a, b);
  const dir = [b % s.w - a % s.w, Math.floor(b / s.w) - Math.floor(a / s.w)];
  const groups = findGroups(s);
  const isSpecial = (pa.sp && pb.sp) || pa.sp === 'globe' || pb.sp === 'globe' || (pa.sp === 'snowball' && !groups.length);
  if (!isSpecial && !groups.length) return { state, steps: [{ t: 'nope', a, b }], ok: false };
  s.moves--;
  if (isSpecial) fireSwap(s, steps, a, b, pa, pb, dir); else clearGroups(s, steps, groups, 1, [b, a]);
  settle(s, steps, 1);
  return finish(s, steps);
}
// pa는 b로, pb는 a로 옮겨 간 뒤다
function fireSwap(s, steps, a, b, pa, pb, dir) {
  const x = b % s.w, y = Math.floor(b / s.w), kinds = [pa.sp, pb.sp];
  const both = (t) => kinds.every((k) => k && k.includes(t)), any = (t) => kinds.some((k) => k?.includes(t));
  let spots = [], fired = [a, b], look = 'cross';
  if (both('globe')) { spots = s.cells.map((_, i) => [i % s.w, Math.floor(i / s.w)]); look = 'all'; }
  else if (any('globe')) return fireGlobe(s, steps, pa.sp === 'globe' ? b : a, pa.sp === 'globe' ? a : b);
  else if (!pb.sp) { fired = [b]; spots = rollPath(x, y, dir, s); look = 'roll'; }
  else if (any('snowball')) { spots = rollPath(x, y, dir, s, both('snowball') ? 2 : 1); look = 'roll'; }
  else if (both('gift')) { spots = square(x, y, 2); look = 'gift'; }
  else if (any('gift')) { for (const d of [-1, 0, 1]) spots.push(...rowOf(s, y + d), ...colOf(s, x + d)); }
  else spots = [...rowOf(s, y), ...colOf(s, x)];
  const cells = spots.filter(([i, j]) => inside(s, i, j)).map(([i, j]) => j * s.w + i);
  steps.push({ t: 'fire', i: b, look, dir, cells });
  clear(s, steps, { hits: [...fired, ...cells], fired, chain: 1 });
}
// 스노볼을 장식과 바꾸면 그 장식을 모두 모으고, 특수 장식과 바꾸면 같은 무늬가 모두 그 특수 장식이 된다
function fireGlobe(s, steps, at, other) {
  const { kind, sp } = s.cells[other].piece;
  const cells = reach(s, at, 'globe', { kind });
  if (sp) {
    const turned = cells.filter((i) => i !== at && !s.cells[i].piece.tied).map((i, n) => { const p = s.cells[i].piece; p.sp = sp.includes('lights') ? ['rowlights', 'collights'][n % 2] : sp; return { i, sp: p.sp, id: p.id }; });
    steps.push({ t: 'turn', turned });
  }
  steps.push({ t: 'fire', i: at, look: 'globe', cells });
  clear(s, steps, { hits: cells, fired: [at], chain: 1 });
}
/** 특수 장식을 톡 두드려 그 자리에서 터뜨린다 */
export function tap(state, i) {
  const p = state.cells[i]?.piece;
  if (state.over || !p?.sp || p.tied) return { state, steps: [], ok: false };
  const s = copy(state), steps = [], cells = reach(s, i, p.sp);
  s.moves--;
  steps.push({ t: 'fire', i, look: p.sp, dir: [0, 1], cells });
  clear(s, steps, { hits: [i, ...cells], fired: [i], chain: 1 });
  settle(s, steps, 1);
  return finish(s, steps);
}
/** 온기 하나를 쓰는 도구. 움직임은 줄지 않는다 */
export function useTool(state, tool, a, b) {
  if (state.over || state.warmth < 1 || !Object.hasOwn(TOOLS, tool)) return { state, steps: [], ok: false };
  const s = copy(state), steps = [];
  if (tool === 'tongs') {
    if (!s.cells[a]?.piece && !s.cells[a]?.box) return { state, steps, ok: false };
    clear(s, steps, { hits: [a], chain: 1 });
  } else if (tool === 'hands') {
    if (!isNear(s, a, b) || !movable(s, a) || !movable(s, b)) return { state, steps, ok: false };
    trade(s, a, b); steps.push({ t: 'swap', a, b });
    const groups = findGroups(s);
    if (groups.length) clearGroups(s, steps, groups, 1, [b, a]);
  } else shuffle(s, steps);
  s.warmth--;
  settle(s, steps, 1);
  return finish(s, steps);
}
function shuffle(s, steps) {
  const free = s.cells.flatMap((c, i) => (c.piece && !c.piece.tied ? [i] : []));
  for (let tries = 0; tries < 200; tries++) {
    const bag = free.map((i) => s.cells[i].piece);
    for (let i = bag.length - 1; i > 0; i--) { const j = pickInt(s, i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    if (tries > 60) bag.forEach((p) => { if (!p.sp) p.kind = pickInt(s, s.kinds); }); // 섞어도 길이 없으면 새 장식으로
    free.forEach((i, n) => { s.cells[i].piece = bag[n]; });
    if (!findGroups(s).length && findMove(s)) break;
  }
  steps.push({ t: 'shuffle', places: free.map((i) => ({ i, id: s.cells[i].piece.id, kind: s.cells[i].piece.kind })) });
}

function finish(s, steps) {
  if (s.moves > 0) unblock(s, steps); // 섞다가 이어진 짝이 마지막 주문을 채울 수도 있어 이김보다 먼저 본다
  if (isDone(s)) { s.over = 'win'; celebrate(s, steps); }
  else if (s.moves <= 0 || !findMove(s)) s.over = 'lose';
  steps.push({ t: 'end', view: view(s) });
  return { state: s, steps, ok: true };
}
const isDone = (s) => s.goals.every((g) => g.left === 0);
const SHUFFLES = 3;
/** 둘 수가 없으면 섞고, 그래도 없는 모양이면 장식 하나를 선물로 바꿔 건넨다 */
function unblock(s, steps) {
  for (let n = 0; n < SHUFFLES && !isDone(s) && !findMove(s); n++) { shuffle(s, steps); settle(s, steps, 1); }
  if (isDone(s) || findMove(s)) return;
  const free = s.cells.flatMap((c, i) => (c.piece && !c.piece.tied ? [i] : []));
  if (!free.length) return;
  const i = free[pickInt(s, free.length)], p = s.cells[i].piece;
  p.sp = 'gift';
  steps.push({ t: 'turn', turned: [{ i, sp: p.sp, id: p.id }] });
}
/** 남은 움직임은 문 닫기 전 불꽃놀이가 된다 */
const PARTY_MAX = 8;
function celebrate(s, steps) {
  const bonus = Math.min(PARTY_MAX, s.moves);
  s.score += Math.max(0, s.moves - bonus) * 200;
  steps.push({ t: 'win' });
  for (let n = 0; n < bonus; n++) {
    const free = s.cells.flatMap((c, i) => (c.piece && !c.piece.tied ? [i] : []));
    if (!free.length) break;
    const i = free[pickInt(s, free.length)];
    const sp = ['rowlights', 'collights', 'gift'][pickInt(s, 3)], cells = reach(s, i, sp);
    s.moves--; s.score += 200;
    steps.push({ t: 'fire', i, look: sp, cells, party: true });
    clear(s, steps, { hits: [i, ...cells], fired: [i], chain: 1 });
    settle(s, steps, 1);
  }
}
/** 이긴 판의 별. 첫 별은 주문을 채우면 받는다 */
export const starsOf = (level, score) => 1 + level.stars.filter((n) => score >= n).length;
