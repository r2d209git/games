import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEffects, MAX_BITS } from '../js/art/effects.js';
import { SPECIALS } from '../js/engine.js';

// 그림은 브라우저 캡처로 본다. 여기서는 규칙(상한, 끝남, 움직임 줄이기, 상태 복구)만 확인한다
function fakeCtx() {
  let depth = 0;
  const own = { canvas: { width: 700, height: 700 }, measureText: (s) => ({ width: s.length * 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), save: () => { depth++; }, restore: () => { depth--; }, get depth() { return depth; } };
  return new Proxy(own, { get: (o, k) => (k in o ? o[k] : () => {}), set: () => true });
}
globalThis.document = { createElement: () => ({ getContext: () => fakeCtx() }) };

const from = { x: 350, y: 350 };
const board = Array.from({ length: 64 }, (_, i) => ({ x: (i % 8 + 0.5) * 88, y: (Math.floor(i / 8) + 0.5) * 88 }));
const LOOKS = [...SPECIALS, 'cross', 'roll', 'all'];
function runOut(fx, ctx, limit = 6) {
  let t = 0;
  while (fx.busy && t < limit) { fx.update(1 / 60); fx.draw(ctx); t += 1 / 60; }
  return t;
}

test('모든 효과가 그려지고 스스로 끝난다', () => {
  for (const reducedMotion of [false, true]) {
    const actions = {
      pop: (fx) => [-1, 0, 1, 2, 3, 4, 5].forEach((k) => fx.pop(100, 100, k, 88)),
      ice: (fx) => fx.ice(1, 1, 88), paper: (fx) => fx.paper(1, 1, 88), ribbon: (fx) => fx.ribbon(1, 1, 88),
      text: (fx) => fx.text('+60', 0, 0, 40), confetti: (fx) => fx.confetti(700, 700),
      ...Object.fromEntries(LOOKS.map((l) => [l, (fx) => fx.beam(l, from, board, 88, [1, 0])])),
    };
    for (const [name, act] of Object.entries(actions)) {
      const fx = createEffects({ reducedMotion }), ctx = fakeCtx();
      act(fx);
      assert.ok(fx.busy, `${name} 시작`);
      const t = runOut(fx, ctx);
      assert.ok(!fx.busy, `${name} 끝남`);
      if (name !== 'confetti') assert.ok(t < 1.2, `${name} ${t}초`);
      assert.equal(ctx.depth, 0, `${name} save/restore 짝`);
    }
  }
});
test('조각은 300개를 넘지 않는다', () => {
  const fx = createEffects({});
  for (let i = 0; i < 20; i++) { fx.confetti(700, 700); board.forEach((p) => fx.pop(p.x, p.y, 0, 88)); }
  assert.equal(MAX_BITS, 300);
  assert.equal(fx.count, 300);
});
test('움직임을 줄이면 날리는 조각이 없다', () => {
  const fx = createEffects({ reducedMotion: true });
  LOOKS.forEach((l) => fx.beam(l, from, board, 88, [0, 1]));
  fx.pop(1, 1, 0, 88); fx.ice(1, 1, 88); fx.paper(1, 1, 88); fx.ribbon(1, 1, 88); fx.confetti(700, 700);
  assert.equal(fx.count, 0);
  assert.ok(fx.busy);
});
test('닿은 칸이 없어도 견디고 clear는 바로 비운다', () => {
  const fx = createEffects();
  LOOKS.forEach((l) => fx.beam(l, from, [], 88));
  fx.clear();
  assert.equal(fx.busy, false);
});
test('판 전체가 터져도 마지막 칸까지 조각이 난다', () => {
  const fx = createEffects({});
  fx.beam('all', from, board, 88);
  for (const p of board) {
    const before = fx.count;
    fx.pop(p.x, p.y, 0, 88);
    assert.ok(fx.count > before);
  }
});
