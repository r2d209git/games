import test from 'node:test';
import assert from 'node:assert/strict';
import { bulbAt, treeHeight, scrollFor, floorBand, drawTown, drawShop, drawCustomer, CUSTOMERS } from '../js/art/scenes.js';
import { FLOORS } from '../js/floors.js';

const TOTAL = 40;
const TOUCH = 44;
const WIDTHS = [320, 360, 390, 414, 600, 768, 844, 1024, 1440, 1920];
const all = (w) => Array.from({ length: TOTAL }, (_, i) => ({ n: i + 1, ...bulbAt(i + 1, w) }));

for (const w of WIDTHS) {
  test(`폭 ${w}: 전구끼리 ${TOUCH}px 이상 떨어진다`, () => {
    const b = all(w);
    for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
      const d = Math.hypot(b[i].x - b[j].x, b[i].y - b[j].y);
      assert.ok(d >= TOUCH, `${b[i].n}번과 ${b[j].n}번 사이가 ${d.toFixed(1)}px`);
    }
  });
  test(`폭 ${w}: 누를 자리가 화면과 트리 안에 다 들어온다`, () => {
    const height = treeHeight(w, TOTAL);
    for (const { n, x, y } of all(w)) {
      assert.ok(x >= TOUCH / 2 && x <= w - TOUCH / 2, `${n}번 x=${x}`);
      assert.ok(y >= TOUCH / 2 && y <= height - TOUCH / 2, `${n}번 y=${y}`);
    }
  });
}

test('1번이 가장 아래 가지, 40번이 꼭대기에 있다', () => {
  const b = all(390);
  assert.ok(b.slice(0, 5).every((p) => b.slice(5).every((q) => p.y > q.y)));
  assert.ok(b.slice(0, -1).every((p) => p.y > b.at(-1).y));
});

test('scrollFor는 고른 전구를 화면 안에 두고 끝을 넘지 않는다', () => {
  for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1440, 900], [2560, 2600]]) {
    for (let n = 1; n <= TOTAL; n++) {
      const s = scrollFor(n, w, h, TOTAL);
      const y = bulbAt(n, w).y - s;
      assert.ok(y >= 0 && y <= h, `${w}x${h} ${n}번 화면 y=${y}`);
      assert.ok(s <= treeHeight(w, TOTAL) - h + 1e-6);
    }
  }
});

test('floorBand: 아홉 층이 빈틈없이 이어지고 제 층의 전구를 품는다', () => {
  for (const w of WIDTHS) {
    assert.equal(floorBand(1, w).bottom, treeHeight(w, TOTAL));
    assert.equal(floorBand(9, w).top, 0);
    for (const f of FLOORS) {
      const { top, bottom } = floorBand(f.id, w);
      if (f.id > 1) assert.equal(bottom, floorBand(f.id - 1, w).top);
      for (let n = f.from; n <= f.to; n++) { const { y } = bulbAt(n, w); assert.ok(y > top && y < bottom, `폭 ${w} ${n}번`); }
    }
  }
});

test('약속한 함수와 손님 열이 있다', () => {
  for (const f of [drawTown, drawShop, drawCustomer]) assert.equal(typeof f, 'function');
  assert.deepEqual([...CUSTOMERS].sort(), ['bear', 'deer', 'dodam', 'fox', 'hedgehog', 'mouse', 'owl', 'penguin', 'rabbit', 'santa']);
});

test('모르는 손님은 조용히 넘기지 않고 알린다', () => {
  assert.throws(() => drawCustomer({}, 'cat', 0, 0, 10), /cat/);
});

// ── 가짜 캔버스로 그리기 코드를 끝까지 돌려 본다 ──
function fakeCanvas() {
  const made = { depth: 0, lowest: 0, canvases: 0 };
  const context = (canvas) => { let scale = 2; const kept = []; return new Proxy({ canvas, globalAlpha: 1 }, {
    get(target, name) {
      if (name in target) return target[name];
      if (name === 'getTransform') return () => ({ a: scale, b: 0 }); // 배율이 바뀌면 층을 다시 굽게 되므로 실제처럼 따라간다
      if (name === 'createLinearGradient' || name === 'createRadialGradient') return () => ({ addColorStop() {} });
      return (...args) => {
        for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), `${String(name)}에 ${a}`);
        if (name === 'scale') scale *= Math.abs(args[0]);
        if (name === 'save') { made.depth++; kept.push(scale); }
        if (name === 'restore') { made.lowest = Math.min(made.lowest, --made.depth); scale = kept.pop() ?? scale; }
      };
    },
  }); };
  globalThis.document = { createElement: () => { made.canvases++; const c = { width: 0, height: 0 }; c.getContext = () => context(c); return c; } };
  globalThis.Path2D = class { constructor() { return new Proxy({}, { get: (_, name) => (...args) => { for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), `Path2D.${String(name)}에 ${a}`); } }); } };
  return { made, ctx: context({ width: 780, height: 1688 }) };
}
const balanced = (made) => { assert.equal(made.depth, 0, 'save와 restore 수가 다르다'); assert.equal(made.lowest, 0, 'restore가 앞섰다'); };

test('마을: 전구 수와 스크롤의 끝에서도 오류 없이 그린다', () => {
  const { made, ctx } = fakeCanvas();
  for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1440, 900], [2560, 2600]]) for (const lit of [0, 1, 39, 40]) {
    const end = treeHeight(w, TOTAL) - h;
    for (const scroll of [-80, 0, 333.3, end, end + 80]) for (const current of [null, lit + 1]) drawTown(ctx, w, h, 1.5, { lit, total: TOTAL, current, scroll });
  }
  balanced(made);
});

test('마을: 같은 화면을 다시 그릴 때 새 캔버스를 만들지 않고, 높이가 조금 바뀌어도 그렇다', () => {
  const { made, ctx } = fakeCanvas();
  const draw = (h, t) => drawTown(ctx, 390, h, t, { lit: 7, total: TOTAL, current: 8, scroll: 900 });
  draw(844, 0);
  const before = made.canvases;
  draw(844, 1); draw(820, 2); draw(810, 3);
  assert.equal(made.canvases, before);
});

test('가게: 아홉 층과 벗어난 값을 모두 그린다', () => {
  const { made, ctx } = fakeCanvas();
  for (const [w, h] of [[320, 568], [844, 390], [1440, 900]]) for (const floor of [undefined, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12]) for (const t of [0, 2, 7.3]) drawShop(ctx, w, h, t, { floor });
  balanced(made);
});

test('손님: 열×표정 셋을 그리고, 되풀이하면 새 캔버스를 만들지 않는다', () => {
  const { made, ctx } = fakeCanvas();
  const round = () => { for (const id of CUSTOMERS) for (const mood of ['wait', 'happy', 'sad']) drawCustomer(ctx, id, 50, 50, 120, { mood, t: 1 }); };
  round();
  const before = made.canvases;
  round();
  assert.equal(made.canvases, before);
  balanced(made);
});

test('마을: 마흔 판을 다 깨면 썰매가 별을 돌고, 그동안 새 캔버스를 만들지 않는다', () => {
  const { made, ctx } = fakeCanvas();
  const images = (lit, t) => { let n = 0; const spy = new Proxy(ctx, { get: (c, name) => (name === 'drawImage' ? () => { n++; } : c[name]), set: (c, name, v) => { c[name] = v; return true; } }); drawTown(spy, 390, 844, t, { lit, total: TOTAL, current: lit + 1, scroll: 0 }); return n; };
  images(40, 0); images(40, 5);
  const before = made.canvases;
  for (let t = 0; t < 9; t += 0.4) images(40, t);
  assert.equal(made.canvases, before);
  balanced(made);
});

test('출발장: 썰매가 뜨고 사라지는 한 바퀴 내내 오류 없이 그리고, 새 캔버스를 만들지 않는다', () => {
  const { made, ctx } = fakeCanvas();
  for (const [w, h] of [[320, 568], [390, 844], [844, 390], [1440, 900]]) {
    drawShop(ctx, w, h, 0, { floor: 9 }); drawShop(ctx, w, h, 1, { floor: 9 });
    const before = made.canvases;
    for (let t = 0; t < 14; t += 0.5) drawShop(ctx, w, h, t, { floor: 9 });
    assert.equal(made.canvases, before, `${w}x${h}`);
  }
  balanced(made);
});
