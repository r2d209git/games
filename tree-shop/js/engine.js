// 판의 규칙. 화면도 시계도 모른다. 모든 행동은 새 상태와, 화면이 차례로 보여 줄 steps를 돌려준다.
// 나눠 둔 곳: engine-base(상수·칸) engine-match(짝 찾기) engine-clear(치우기·낙하) engine-turn(배달·벨트·오로라·눈더미)
import { TOOLS, ANY, blocked, copy, inside, isNear, looseCells, movable, pickInt, piece, trade, view } from './engine-base.js';
import { allSwaps, findGroups, findMove } from './engine-match.js';
import { clear, clearGroups, colOf, reach, rollPath, rowOf, settle, square } from './engine-clear.js';
import { endTurn } from './engine-turn.js';

export { KINDS, SPECIALS, TOOLS, WARM_FULL, isNear } from './engine-base.js';
export { allSwaps, findGroups, findMove } from './engine-match.js';
const LAMP_KNOCKS = 3;

// 판 글자: . 빈 선반  f/F 서리 한두 겹  b/B 포장 상자 한두 겹  t 리본에 묶인 장식  # 선반 없음
//          c 코코아 잔  l 등불  a 오로라 장식  s 눈더미  0~5 별자리 칸(그 번호의 장식)
export function createGame(level, seed = 1) {
  const rows = level.map;
  const s = {
    v: 2, w: rows[0].length, h: rows.length, kinds: level.kinds, rng: seed >>> 0, nextId: 1, over: null,
    moves: level.moves, score: 0, warm: 0, warmth: 1, best: 0, goals: level.goals.map((g) => ({ ...g, left: g.n })), cells: [],
    belts: (level.belts ?? []).map((b) => ({ ...b })), auroras: rows.join('').split('a').length - 1,
  };
  s.cells = [...rows.join('')].map((ch) => ({
    on: ch !== '#', frost: ch === 'f' ? 1 : ch === 'F' ? 2 : 0, box: ch === 'b' ? 1 : ch === 'B' ? 2 : 0,
    lamp: ch === 'l' ? LAMP_KNOCKS : 0, drift: ch === 's', mark: /[0-5]/.test(ch) ? Number(ch) : null, starred: false, wants: ch, piece: null,
  }));
  do {
    s.cells.forEach((c, i) => { if (c.on && !blocked(c)) c.piece = firstPiece(s, i, c.wants); });
  } while (!findMove(s));
  s.cells.forEach((c) => { delete c.wants; });
  return s;
}
const firstPiece = (s, i, ch) => (ch === 'c' ? { ...piece(s, ANY), item: 'cocoa' } : { ...piece(s, freshKind(s, i)), tied: ch === 't', shift: ch === 'a' });
// 처음부터 짝이 맞아 있지 않게 고른다
function freshKind(s, i) {
  const { w } = s;
  const at = (x, y) => (x < 0 || y < 0 ? null : s.cells[y * w + x].piece?.kind);
  const x = i % w, y = Math.floor(i / w);
  const bad = (k) => (at(x - 1, y) === k && at(x - 2, y) === k) || (at(x, y - 1) === k && at(x, y - 2) === k) || (at(x - 1, y) === k && at(x, y - 1) === k && at(x - 1, y - 1) === k);
  const good = Array.from({ length: s.kinds }, (_, k) => k).filter((k) => !bad(k));
  return good[pickInt(s, good.length)];
}

// ---- 손님이 하는 일
export function swap(state, a, b) {
  if (state.over || !isNear(state, a, b) || !movable(state, a) || !movable(state, b)) return { state, steps: [], ok: false };
  const s = copy(state), steps = [{ t: 'swap', a, b }];
  const pa = s.cells[a].piece, pb = s.cells[b].piece;
  trade(s, a, b);
  const dir = [b % s.w - a % s.w, Math.floor(b / s.w) - Math.floor(a / s.w)];
  const groups = findGroups(s);
  const hasItem = pa.item || pb.item; // 코코아 잔은 스노볼에 담기지 않는다
  const isSpecial = (pa.sp && pb.sp) || (!hasItem && (pa.sp === 'globe' || pb.sp === 'globe')) || (pa.sp === 'snowball' && !groups.length);
  if (!isSpecial && !groups.length) return { state, steps: [{ t: 'nope', a, b }], ok: false };
  s.moves--;
  if (isSpecial) fireSwap(s, steps, a, b, pa, pb, dir); else clearGroups(s, steps, groups, 1, [b, a]);
  return finishTurn(s, steps);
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
  return finishTurn(s, steps);
}
/** 온기 하나를 쓰는 도구. 움직임은 줄지 않는다 */
export function useTool(state, tool, a, b) {
  if (state.over || state.warmth < 1 || !Object.hasOwn(TOOLS, tool)) return { state, steps: [], ok: false };
  const s = copy(state), steps = [];
  if (tool === 'tongs') {
    const c = s.cells[a];
    if (!c || c.piece?.item || (!c.piece && !blocked(c))) return { state, steps, ok: false };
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
  const free = looseCells(s);
  for (let tries = 0; tries < 200; tries++) {
    const bag = free.map((i) => s.cells[i].piece);
    for (let i = bag.length - 1; i > 0; i--) { const j = pickInt(s, i + 1); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    if (tries > 60) bag.forEach((p) => { if (!p.sp) p.kind = pickInt(s, s.kinds); }); // 섞어도 길이 없으면 새 장식으로
    free.forEach((i, n) => { s.cells[i].piece = bag[n]; });
    if (!findGroups(s).length && findMove(s)) break;
  }
  steps.push({ t: 'shuffle', places: free.map((i) => ({ i, id: s.cells[i].piece.id, kind: s.cells[i].piece.kind })) });
}

/** 한 수가 끝나면 가게의 장치가 움직이고, 그래서 생긴 짝까지 치운다 */
function finishTurn(s, steps) {
  const chain = settle(s, steps, 1);
  if (!isDone(s) && endTurn(s, steps)) settle(s, steps, chain);
  return finish(s, steps);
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
  const free = looseCells(s);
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
    const free = looseCells(s);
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
