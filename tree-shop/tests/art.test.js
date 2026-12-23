import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEffects, MAX_BITS } from '../js/art/effects.js';
import { KINDS, SPECIALS } from '../js/engine.js';
import { FLOORS } from '../js/floors.js';
import { createAtlas, iconOf } from '../js/art/pieces.js';
import { PAINT_5 } from '../js/art/ornaments-5.js';

// 그림은 브라우저 캡처로 본다. 여기서는 규칙(상한, 끝남, 움직임 줄이기, 상태 복구)만 확인한다
function fakeCtx() {
  let depth = 0;
  const own = { canvas: { width: 700, height: 700 }, createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), measureText: (s) => ({ width: s.length * 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), save: () => { depth++; }, restore: () => { depth--; }, get depth() { return depth; } };
  return new Proxy(own, { get: (o, k) => (k in o ? o[k] : () => {}), set: () => true });
}
let canvases = 0;
globalThis.document = { createElement: () => { const ctx = fakeCtx(); canvases++; return { width: 0, height: 0, getContext: () => ctx }; } };

const from = { x: 350, y: 350 };
const board = Array.from({ length: 64 }, (_, i) => ({ x: (i % 8 + 0.5) * 88, y: (Math.floor(i / 8) + 0.5) * 88 }));
const LOOKS = [...SPECIALS, 'cross', 'roll', 'all', 'lantern'];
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
      snow: (fx) => fx.snow(1, 1, 88), spark: (fx) => fx.spark(1, 1, 88), steam: (fx) => fx.steam(1, 1, 88),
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
  fx.pop(1, 1, 0, 88); fx.ice(1, 1, 88); fx.paper(1, 1, 88); fx.ribbon(1, 1, 88); fx.snow(1, 1, 88); fx.spark(1, 1, 88); fx.steam(1, 1, 88); fx.confetti(700, 700);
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

test('아홉 층의 장식 54종과 장치, 도구가 모두 그림을 가진다', () => {
  const names = FLOORS.flatMap((f) => f.set);
  assert.equal(new Set(names).size, 54);
  const devices = ['frost', 'box', 'cocoa', 'lamp', 'drift', 'star_mark', 'belt', 'aurora', 'tongs', 'hands', 'shake', 'star', 'warmth'];
  for (const what of [...names, ...SPECIALS, ...devices]) assert.equal(iconOf(what, 40).width, 40, what);
  for (const { set } of FLOORS) for (const what of [...KINDS, ...SPECIALS, 'aurora']) iconOf(what, 40, set);
  assert.throws(() => iconOf('없는 그림', 40), /모르는 그림/);
});
test('9층은 산타의 출발장 장식 여섯이고 옛 전망대 그림은 남지 않는다', () => {
  assert.deepEqual(FLOORS[8].set, ['santahat', 'sack', 'jingle', 'letter', 'dodam', 'sleigh']);
  for (const name of FLOORS[8].set) assert.equal(typeof PAINT_5[name], 'function', name);
  for (const old of ['rocket', 'planet', 'sun', 'comet', 'telescope', 'nebula']) {
    assert.ok(!(old in PAINT_5), old);
    assert.throws(() => iconOf(old, 40), /모르는 그림/);
  }
});
test('도장첩은 모든 조각과 칸을 그리고 save/restore 짝이 맞는다', () => {
  for (const { set } of FLOORS) {
    const atlas = createAtlas(40, set), ctx = fakeCtx();
    for (let kind = 0; kind < 6; kind++) {
      for (const sp of [null, ...SPECIALS]) atlas.draw(ctx, { kind, sp, tied: true, shift: true }, 0, 0, { glow: 1 });
      atlas.drawCell(ctx, { on: true, mark: kind }, 0, 0); atlas.drawCell(ctx, { on: false, mark: kind }, 0, 0);
    }
    atlas.draw(ctx, { kind: -1, item: 'cocoa' }, 0, 0);
    for (const lamp of [0, 1, 2, 3]) atlas.drawCell(ctx, { on: true, frost: 2, box: 1, lamp, drift: true, mark: null, starred: true }, 0, 0);
    for (const dir of [1, -1]) for (const phase of [0, 0.5, 1]) atlas.drawBelt(ctx, 20, 20, 7, dir, phase);
    assert.equal(ctx.depth, 0);
  }
});
test('도장첩을 열 때는 장식 여섯과 선반만 굽는다', () => {
  canvases = 0; iconOf('teddy', 40);
  const one = canvases - 1; // 아이콘 바탕 한 장을 뺀, 장식 하나를 굽는 데 드는 캔버스
  canvases = 0; createAtlas(40, FLOORS[2].set);
  assert.ok(canvases <= one * 6 + 1, `캔버스 ${canvases}장`);
});
