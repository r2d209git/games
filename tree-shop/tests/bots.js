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
const WORTH = { goal: 10, layer: 7, untie: 3, piece: 0.3, low: 0.05, jitter: 1.5 };
const SPECIAL_WORTH = { rowlights: 12, collights: 12, snowball: 11, gift: 15, globe: 28 };
function worthOf(state, result, rand) {
  const step = result.steps.find((e) => e.t === 'clear');
  const need = (what) => (state.goals.find((g) => g.what === what)?.left ?? 0) > 0;
  const done = state.goals.reduce((sum, g, n) => sum + g.left - step.view.goals[n].left, 0);
  const layers = need('box') ? step.boxes.length : 0;
  const spent = new Set(step.gone.map((g) => g.id));
  const cost = state.cells.reduce((sum, c) => sum + (c.piece?.sp && spent.has(c.piece.id) ? SPECIAL_WORTH[c.piece.sp] : 0), 0);
  const made = step.born.reduce((sum, b) => sum + SPECIAL_WORTH[b.piece.sp], 0);
  const low = step.gone.reduce((sum, g) => sum + Math.floor(g.i / state.w), 0);
  return done * WORTH.goal + layers * WORTH.layer + step.untied.length * WORTH.untie + step.gone.length * WORTH.piece + low * WORTH.low + made - cost + rand() * WORTH.jitter;
}
export function regular(state, rand) {
  let best = null, top = -Infinity;
  for (const m of actionsOf(state)) {
    const result = act(state, m), worth = worthOf(state, result, rand);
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
