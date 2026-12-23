// 층의 장치: 코코아 배달, 벨트, 등불, 오로라, 눈더미, 별자리
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, allSwaps, createGame, findGroups, findMove, swap, tap, useTool } from '../js/engine.js';

const W = 7, at = (x, y) => y * W + x, SOCK = 5, MID = at(3, 3);
const FAR = [{ what: 'sock', n: 999 }];
const mapWith = (marks, h = 7) => Array.from({ length: h }, (_, y) => Array.from({ length: W }, (_, x) => marks[at(x, y)] ?? '.').join(''));
/** 짝이 없는 바탕무늬 위에 판 글자와 조각을 얹는다 */
function board(marks = {}, { goals = FAR, moves = 20, belts, put = {}, seed = 7, h = 7, kinds = 6 } = {}) {
  const s = createGame({ map: mapWith(marks, h), goals, moves, kinds, belts }, seed);
  s.cells.forEach((c, i) => { if (c.piece && !c.piece.item) c.piece.kind = (i % W + 2 * Math.floor(i / W)) % 5; });
  for (const [i, over] of Object.entries(put)) Object.assign(s.cells[i].piece, over);
  return s;
}
/** (1..3, 3)에 양말 셋이 서게 하는 한 수 */
const LINE = { [at(1, 3)]: { kind: SOCK }, [at(2, 3)]: { kind: SOCK }, [at(3, 2)]: { kind: SOCK } };
const match = (s) => swap(s, at(3, 2), at(3, 3));
const steps = (r, t) => r.steps.filter((e) => e.t === t);
const order = (r) => r.steps.map((e) => e.t);
const goal = (what, n) => [{ what, n }, ...FAR];

test('판 글자: 새 칸과 조각, v 2', () => {
  const s = createGame({ map: ['cla.s..', '012345.', '.......'], goals: FAR, moves: 9, kinds: 6, belts: [{ y: 2, dir: 1 }] }, 3);
  assert.equal(s.v, 2);
  const [c, l, a, p, d] = s.cells;
  assert.deepEqual([c.piece.item, c.piece.kind, l.lamp, l.piece, a.piece.shift, p.piece.shift, d.drift, d.piece], ['cocoa', -1, 3, null, true, false, true, null]);
  assert.deepEqual(s.cells.slice(7, 14).map((e) => e.mark), [0, 1, 2, 3, 4, 5, null]);
  assert.ok(s.cells.every((e) => e.starred === false && !('wants' in e)));
});

// ---- 코코아
test('코코아: 맨 아래 칸에 닿으면 배달되고 빈자리는 채워진다', () => {
  const s = board({ [at(2, 5)]: 'c' }, { goals: goal('cocoa', 1), put: { [at(1, 6)]: { kind: SOCK }, [at(2, 6)]: { kind: SOCK }, [at(3, 5)]: { kind: SOCK } } });
  const { id } = s.cells[at(2, 5)].piece, r = swap(s, at(3, 5), at(3, 6));
  const [step] = steps(r, 'deliver');
  assert.deepEqual(step.items, [{ i: at(2, 6), id }]);
  assert.equal(step.view.goals[0].left, 0);
  assert.ok(r.state.cells.every((c) => c.piece && c.piece.id !== id));
});
test('코코아: 선반이 없는 줄 끝에서는 그 위 칸이 맨 아래다', () => {
  const s = board({ [at(2, 6)]: '#', [at(2, 4)]: 'c' }, { put: { [at(2, 5)]: { sp: 'gift' } } });
  assert.equal(steps(tap(s, at(2, 5)), 'deliver')[0].items[0].i, at(2, 5));
});
test('코코아: 특수 장식, 스노볼 둘, 집게, 흔들기에도 그대로 있다', () => {
  const s = board({ [at(3, 1)]: 'c' }, { put: { [at(4, 1)]: { sp: 'rowlights' }, [at(5, 4)]: { sp: 'globe', kind: -1 }, [at(5, 5)]: { sp: 'globe', kind: -1 } } });
  const { id } = s.cells[at(3, 1)].piece, alive = (r) => r.steps.every((e) => e.t !== 'clear' || !e.gone.some((g) => g.id === id));
  assert.ok(alive(tap(s, at(4, 1))));
  assert.ok(alive(swap(s, at(5, 4), at(5, 5))));
  assert.equal(useTool(s, 'tongs', at(3, 1)).ok, false);
  assert.equal(useTool(s, 'shake').state.cells[at(3, 1)].piece.id, id);
});
test('코코아: 짝이 생길 때만 옮겨지고, 스노볼과는 안 바뀐다', () => {
  const s = board({ [at(3, 3)]: 'c' }, { put: { ...LINE, [at(4, 3)]: { sp: 'globe', kind: -1 } } });
  assert.equal(swap(s, at(3, 3), at(4, 3)).ok, false);
  assert.equal(swap(s, at(3, 3), at(3, 4)).ok, false);
  const r = match(s);
  assert.ok(r.ok);
  const listed = allSwaps(s).map(({ a, b }) => [a, b].sort((p, q) => p - q).join());
  for (let i = 0; i < s.cells.length; i++) for (const j of [i + 1, i - 1, i + W, i - W]) if (swap(s, i, j).ok) assert.ok(listed.includes([i, j].sort((p, q) => p - q).join()), `${i}-${j}`);
});

// ---- 벨트
test('벨트: 한 수마다 한 칸, 끝에서 반대쪽으로 돈다', () => {
  for (const dir of [1, -1]) {
    const s = board({}, { belts: [{ y: 6, dir }], put: LINE });
    const ids = Array.from({ length: W }, (_, x) => s.cells[at(x, 6)].piece.id), [step] = steps(match(s), 'belt');
    assert.deepEqual(step.moves, ids.map((id, x) => ({ id, from: at(x, 6), to: at((x + dir + W) % W, 6) })));
  }
});
test('벨트: 실어 온 코코아도 맨 아래면 배달된다', () => {
  const s = board({ [at(2, 6)]: '#', [at(3, 5)]: 'c' }, { belts: [{ y: 5, dir: -1 }], put: LINE });
  const r = match(s);
  assert.deepEqual(steps(r, 'deliver')[0]?.items.map((e) => e.i), [at(2, 5)]);
  assert.ok(order(r).indexOf('belt') < order(r).indexOf('deliver'));
});
test('도구를 쓰면 벨트·오로라·눈더미는 멈춰 있다', () => {
  const s = board({ [at(0, 0)]: 's', [at(6, 0)]: 'a' }, { belts: [{ y: 6, dir: 1 }] });
  for (const r of [useTool(s, 'tongs', MID), useTool(s, 'hands', MID, at(4, 3)), useTool(s, 'shake')]) {
    assert.ok(r.ok); assert.ok(!order(r).some((t) => ['belt', 'aurora', 'drift'].includes(t)));
  }
});

// ---- 등불
test('등불: 옆 짝에 한 번만 줄고, 셋이면 가로세로를 비춘다', () => {
  const s = board({ [at(2, 4)]: 'l' }, { goals: goal('lamp', 1), put: LINE });
  let step = steps(match(s), 'clear')[0];
  assert.deepEqual(step.lamps, [{ i: at(2, 4), left: 2 }]);
  assert.equal(step.view.cells[at(2, 4)].lamp, 2);
  s.cells[at(2, 4)].lamp = 1;
  const r = match(s);
  assert.deepEqual(order(r).slice(0, 4), ['swap', 'clear', 'fire', 'clear']);
  assert.equal(r.steps[2].look, 'lantern'); assert.equal(r.steps[2].i, at(2, 4));
  assert.deepEqual([...r.steps[2].cells].sort((a, b) => a - b), [...new Set([0, 1, 2, 3, 4, 5, 6].flatMap((n) => [at(n, 4), at(2, n)]))].sort((a, b) => a - b));
  step = steps(r, 'clear')[1];
  assert.equal(step.view.goals[0].left, 0);
  assert.ok(step.gone.some((g) => g.i === at(6, 4)) && step.gone.some((g) => g.i === at(2, 0)));
  assert.ok(r.state.cells[at(2, 4)].piece);
});
test('등불: 불빛이 다른 등불을 켜 이어지고, 방금 만든 특수 장식은 남긴다', () => {
  const s = board({ [at(2, 4)]: 'l', [at(6, 4)]: 'l' }, { put: { ...LINE, [at(4, 3)]: { kind: SOCK } } });
  s.cells[at(2, 4)].lamp = 1; s.cells[at(6, 4)].lamp = 1;
  const r = match(s);
  assert.deepEqual(steps(r, 'fire').slice(0, 2).map((e) => [e.look, e.i]), [['lantern', at(2, 4)], ['lantern', at(6, 4)]]);
  const born = steps(r, 'clear')[0].born[0];
  assert.equal(born.piece.sp, 'rowlights');
  assert.ok(!steps(r, 'clear').slice(1, 3).some((e) => e.gone.some((g) => g.id === born.piece.id)));
});

// ---- 오로라
test('오로라: 한 수마다 다음 장식이 되고 마지막 다음은 처음이다', () => {
  const s = board({ [at(6, 6)]: 'a', [at(0, 6)]: 'a' }, { put: { ...LINE, [at(6, 6)]: { kind: 5 }, [at(0, 6)]: { kind: 1 } } });
  assert.deepEqual(steps(match(s), 'aurora')[0].changed.map(({ i, kind }) => [i, kind]), [[at(0, 6), 2], [at(6, 6), 0]]);
});
test('오로라: 치워도 새 장식에 섞여 돌아오고 처음 수를 넘지 않는다', () => {
  let s = board({ [at(1, 1)]: 'a', [at(5, 1)]: 'a', [at(3, 5)]: 'a' }, { moves: 60, put: LINE }), seen = 0;
  while (!s.over) {
    const m = findMove(s), r = m.a === m.b ? tap(s, m.a) : swap(s, m.a, m.b);
    seen += steps(r, 'fall').flatMap((e) => e.spawn).filter((e) => e.piece.shift).length;
    s = r.state;
    assert.ok(s.cells.filter((c) => c.piece?.shift).length <= 3);
  }
  assert.ok(seen > 3);
});

// ---- 눈더미
test('눈더미: 한 번에 치워지고, 치운 수에는 번지지 않는다', () => {
  const r = match(board({ [at(2, 4)]: 's', [at(6, 0)]: 's' }, { goals: goal('drift', 1), put: LINE })), [step] = steps(r, 'clear');
  assert.deepEqual(step.drifts, [at(2, 4)]);
  assert.equal(step.view.cells[at(2, 4)].drift, false);
  assert.equal(step.view.goals[0].left, 0);
  assert.equal(steps(r, 'drift').length, 0);
});
test('눈더미: 안 치우면 이웃한 보통 장식 하나만 덮는다', () => {
  const marks = { [at(6, 6)]: 's', [at(5, 6)]: 't' }, r = match(board(marks, { put: LINE })), [step] = steps(r, 'drift');
  assert.deepEqual(step.grown.map(({ from, i }) => [from, i]), [[at(6, 6), at(6, 5)]]);
  assert.equal(step.view.cells[at(6, 5)].drift, true);
  assert.equal(r.state.cells.filter((c) => c.drift).length, 2);
  for (const over of [{ sp: 'gift' }, { item: 'cocoa', kind: -1 }]) assert.equal(steps(match(board(marks, { put: { ...LINE, [at(6, 5)]: over } })), 'drift').length, 0);
});
test('눈더미: 벨트 줄로는 번지지 않는다', () => {
  const s = board({ [at(6, 5)]: 's', [at(5, 5)]: 't', [at(6, 4)]: 't' }, { belts: [{ y: 6, dir: 1 }], put: LINE });
  assert.equal(steps(match(s), 'drift').length, 0);
});

// ---- 별자리
test('별자리: 그려진 장식을 그 자리에서 치워야 켜진다', () => {
  for (const [mark, lit] of [['5', true], ['1', false]]) {
    const [step] = steps(match(board({ [at(2, 3)]: mark }, { goals: goal('star', 1), put: LINE })), 'clear');
    assert.deepEqual(step.marks, lit ? [at(2, 3)] : []);
    assert.deepEqual([step.view.cells[at(2, 3)].starred, step.view.cells[at(2, 3)].mark], lit ? [true, null] : [false, 1]);
    assert.equal(step.view.goals[0].left, lit ? 0 : 1);
  }
});

test('한 수의 끝 순서: 벨트 → 오로라 → 눈더미', () => {
  const r = match(board({ [at(0, 0)]: 's', [at(6, 0)]: 'a' }, { belts: [{ y: 6, dir: 1 }], put: LINE }));
  assert.deepEqual(order(r).filter((t) => ['belt', 'aurora', 'drift'].includes(t)), ['belt', 'aurora', 'drift']);
});
test('이긴 수에는 장치가 움직이지 않는다', () => {
  const r = match(board({ [at(0, 0)]: 's' }, { goals: [{ what: 'sock', n: 3 }], belts: [{ y: 6, dir: 1 }], put: LINE }));
  assert.equal(r.state.over, 'win'); assert.equal(steps(r, 'belt').length + steps(r, 'drift').length, 0);
});

// ---- 섞어서 무작위로
const MIXED = [
  { map: ['c.c.c.c', '..a.a..', 'l..0..l', '...4...', '.b.s.b.', '.......', '..f.f..'], belts: [{ y: 5, dir: 1 }] },
  { map: ['..c.c..', 's..t..s', '.a.1.a.', '.......', '.l.3.l.', '.......', '#.....#'], belts: [{ y: 3, dir: -1 }, { y: 5, dir: 1 }] },
  { map: ['sss.sss', '.......', 'ls.a.sl', '..c.c..', '.0.2.4.', 'F.....F', '.......'] },
];
/** steps만 따라 그린 판. 화면이 어긋나지 않는지 본다 */
function replay(before, list) {
  const m = new Map(before.cells.flatMap((c, i) => (c.piece ? [[i, { id: c.piece.id, kind: c.piece.kind }]] : [])));
  const take = (i, id) => { const p = m.get(i); assert.equal(p?.id, id); m.delete(i); return p; };
  const set = (i, p) => { assert.ok(!m.has(i)); m.set(i, p); };
  const move = (moves) => { const held = moves.map((v) => [v.to, take(v.from, v.id)]); held.forEach(([to, p]) => set(to, p)); };
  const PLAY = {
    swap: ({ a, b }) => { const p = m.get(a), q = m.get(b); m.set(a, q); m.set(b, p); },
    clear: (e) => { e.gone.forEach((g) => take(g.i, g.id)); e.born.forEach((b) => set(b.i, b.piece)); },
    fall: (e) => { move(e.moves); e.spawn.forEach((v) => set(v.to, v.piece)); },
    shuffle: (e) => e.places.forEach((p) => m.set(p.i, p)),
    deliver: (e) => e.items.forEach((v) => take(v.i, v.id)),
    belt: (e) => move(e.moves),
    aurora: (e) => e.changed.forEach((v) => { assert.equal(m.get(v.i).id, v.id); m.set(v.i, v); }),
    drift: (e) => e.grown.forEach((v) => take(v.i, v.id)),
  };
  list.forEach((e) => PLAY[e.t]?.(e));
  return m;
}
test('무작위로 두어도 판이 온전하고 steps와 같으며, 넘겨준 상태는 그대로다', () => {
  let played = 0;
  for (let seed = 1; played < 4000; seed++) {
    const level = MIXED[seed % 3];
    let r32 = seed;
    const pick = (n) => { r32 = (Math.imul(r32, 1103515245) + 12345) >>> 0; return (r32 >>> 8) % n; };
    let s = createGame({ ...level, kinds: 5 + (seed % 2), moves: 40, goals: [{ what: KINDS[seed % 5], n: 90 }] }, seed);
    while (!s.over) {
      const all = [...allSwaps(s), ...s.cells.flatMap((c, i) => (c.piece?.sp && !c.piece.tied ? [{ tap: i }] : []))], m = all[pick(all.length)], note = `seed ${seed} 수 ${played}`;
      const before = JSON.stringify(s), tool = s.warmth && pick(10) === 0 ? useTool(s, ['tongs', 'hands', 'shake'][pick(3)], pick(49), pick(49)) : null;
      const r = tool?.ok ? tool : m.tap === undefined ? swap(s, m.a, m.b) : tap(s, m.tap);
      assert.ok(r.ok, note);
      assert.equal(JSON.stringify(s), before, note);
      const drawn = replay(s, r.steps), { view } = r.steps.at(-1);
      r.state.cells.forEach((c, i) => {
        assert.equal(Boolean(c.piece), c.on && !c.box && !c.lamp && !c.drift, `${note} 칸 ${i}`);
        assert.deepEqual([drawn.get(i)?.id, drawn.get(i)?.kind], [c.piece?.id, c.piece?.kind], `${note} 칸 ${i}`);
        for (const key of ['lamp', 'drift', 'mark', 'starred', 'box', 'frost']) assert.equal(view.cells[i][key], c[key]);
      });
      if (!r.state.over) { assert.equal(findGroups(r.state).length, 0, note); assert.ok(findMove(r.state), note); }
      s = r.state; played++;
    }
  }
});
