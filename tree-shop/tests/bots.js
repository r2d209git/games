// 난이도를 재는 봇 둘. 도구는 쓰지 않는다.
import { allSwaps, createGame, swap, tap } from '../js/engine.js';

/** 봇이 쓰는 난수. 판의 난수와 섞이지 않게 따로 둔다 */
export function dice(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x9e3779b9) >>> 0; let r = Math.imul(s ^ (s >>> 16), 0x21f0aaad); r = Math.imul(r ^ (r >>> 15), 0x735a2d97); return ((r ^ (r >>> 15)) >>> 0) / 4294967296; };
}
export function actionsOf(state) {
  const taps = state.cells.flatMap((c, i) => (c.piece?.sp && !c.piece.tied ? [{ tap: i }] : []));
  return [...allSwaps(state), ...taps];
}
export const act = (state, m) => (m.tap === undefined ? swap(state, m.a, m.b) : tap(state, m.tap));

/** 초보: 눈에 띈 아무 수 */
export function novice(state, rand) {
  const all = actionsOf(state);
  return act(state, all[Math.floor(rand() * all.length)]);
}

// 보통: 이 수로 바로 치워지는 것까지만 본다. 위에서 무엇이 떨어질지는 모르므로 첫 clear 뒤는 셈에 넣지 않는다.
// 코코아 잔은 아래가 비는 만큼, 등불은 두드린 만큼, 눈더미는 번짐을 막는 값도 쳐준다.
const WORTH = { goal: 10, layer: 7, sink: 4, dig: 3, sweep: 4, untie: 3, piece: 0.3, low: 0.05, jitter: 1.5 };
const SPECIAL_WORTH = { rowlights: 12, collights: 12, snowball: 11, gift: 15, globe: 28 };
/** 이 치우기로 코코아 잔들이 내려앉는 칸 수와, 잔 아래에서 두드린 상자·등불·눈더미 수 */
function sinkOf(state, m, step) {
  const spotOf = (i) => (i === m.a ? m.b : i === m.b ? m.a : i);
  const gone = new Set(step.gone.map((g) => g.i)), knocked = new Set([...step.boxes, ...step.lamps.map((l) => l.i), ...step.drifts]);
  let sink = 0, dig = 0;
  state.cells.forEach((c, from) => {
    if (c.piece?.item !== 'cocoa') return;
    const start = spotOf(from);
    sink += Math.floor(start / state.w) - Math.floor(from / state.w);
    for (let i = start + state.w; i < state.cells.length && state.cells[i].on; i += state.w) {
      if (knocked.has(i)) dig++;
      if (!state.cells[i].piece || state.cells[i].piece.tied) break;
      if (gone.has(i)) sink++;
    }
  });
  return { sink, dig };
}
function worthOf(state, m, result, rand) {
  const step = result.steps.find((e) => e.t === 'clear');
  const need = (what) => (state.goals.find((g) => g.what === what)?.left ?? 0) > 0;
  const done = state.goals.reduce((sum, g, n) => sum + g.left - step.view.goals[n].left, 0);
  const layers = (need('box') ? step.boxes.length : 0) + (need('lamp') ? step.lamps.length : 0);
  const { sink, dig } = need('cocoa') ? sinkOf(state, m, step) : { sink: 0, dig: 0 };
  const sweep = step.drifts.length ? WORTH.sweep : 0;
  const spent = new Set(step.gone.map((g) => g.id));
  const cost = state.cells.reduce((sum, c) => sum + (c.piece?.sp && spent.has(c.piece.id) ? SPECIAL_WORTH[c.piece.sp] : 0), 0);
  const made = step.born.reduce((sum, b) => sum + SPECIAL_WORTH[b.piece.sp], 0);
  const low = step.gone.reduce((sum, g) => sum + Math.floor(g.i / state.w), 0);
  return done * WORTH.goal + layers * WORTH.layer + sink * WORTH.sink + dig * WORTH.dig + sweep + step.untied.length * WORTH.untie + step.gone.length * WORTH.piece + low * WORTH.low + made - cost + rand() * WORTH.jitter;
}
export function regular(state, rand) {
  let best = null, top = -Infinity;
  for (const m of actionsOf(state)) {
    const result = act(state, m), worth = worthOf(state, m, result, rand);
    if (worth > top) { top = worth; best = result; }
  }
  return best;
}
export const BOTS = { novice, regular };

/** 한 판을 끝까지 → {won, turns(쓴 수), score} */
export function play(level, seed, bot) {
  const rand = dice(seed * 7919 + 13);
  let state = createGame(level, seed), turns = 0;
  while (!state.over) { state = bot(state, rand).state; turns++; }
  return { won: state.over === 'win', turns, score: state.score };
}
