import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, SPECIALS, WARM_FULL, createGame, swap, tap, useTool, findGroups, findMove, allSwaps, isNear, starsOf } from '../js/engine.js';

// ---- 판 만들기: 숫자는 장식, 뒤에 붙는 글자 없이 특수 장식은 put으로 얹는다
const GOAL = [{ what: 'sock', n: 999 }];
const blank = (w, h) => Array.from({ length: h }, () => '.'.repeat(w));
/** 짝도 2×2도 없는 바탕무늬. 5(양말)는 쓰지 않는다 */
const quiet = (w, h) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x + 2 * y) % 5).join(''));
function board(rows, { map = blank(rows[0].length, rows.length), goals = GOAL, moves = 20, kinds = 6, seed = 7, put = {} } = {}) {
  const s = createGame({ map, goals, moves, kinds }, seed);
  [...rows.join('')].forEach((ch, i) => {
    if (s.cells[i].piece && ch !== '?') s.cells[i].piece = { ...s.cells[i].piece, kind: Number(ch) };
  });
  for (const [i, over] of Object.entries(put)) Object.assign(s.cells[i], over.cell ?? {}, { piece: over.piece === null ? null : { ...s.cells[i].piece, ...over.piece } });
  return s;
}
const special = (sp) => ({ piece: sp === 'globe' ? { sp, kind: -1 } : { sp } });
const freeze = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); } return o; };
const firstClear = (r) => r.steps.find((p) => p.t === 'clear');
const goneOf = (r) => firstClear(r).gone.map((g) => g.i).sort((a, b) => a - b);
const sorted = (set) => [...new Set(set)].sort((a, b) => a - b);

function assertSound(s, note = '') {
  const ids = new Set();
  s.cells.forEach((c, i) => {
    const should = c.on && !c.box;
    assert.equal(Boolean(c.piece), should, `${note} 칸 ${i}: 장식이 ${should ? '비었다' : '있으면 안 된다'}`);
    if (!c.piece) return;
    assert.ok(!ids.has(c.piece.id), `${note} id ${c.piece.id} 겹침`);
    ids.add(c.piece.id);
    assert.ok(c.piece.sp === 'globe' ? c.piece.kind === -1 : c.piece.kind >= 0 && c.piece.kind < s.kinds, `${note} kind ${c.piece.kind}`);
    assert.ok(c.frost >= 0 && c.box >= 0);
  });
}

// ---- 짝 모양과 보상
const SOCK = 5;
/** 양말 하나를 옆으로 옮겨 원하는 모양이 되는 판을 바탕무늬에서 만든다 */
function shapeBoard(cells, hole, from, w = 7, h = 7) {
  const s = board(quiet(w, h));
  for (const i of cells) if (i !== hole) s.cells[i].piece.kind = SOCK;
  s.cells[from].piece.kind = SOCK;
  return s;
}
const at = (x, y, w = 7) => y * w + x;
const CASES = {
  three: { cells: [at(1, 3), at(2, 3), at(3, 3)], hole: at(3, 3), from: at(3, 2), sp: null },
  row: { cells: [at(1, 3), at(2, 3), at(3, 3), at(4, 3)], hole: at(3, 3), from: at(3, 2), sp: 'rowlights' },
  col: { cells: [at(3, 1), at(3, 2), at(3, 3), at(3, 4)], hole: at(3, 3), from: at(4, 3), sp: 'collights' },
  corner: { cells: [at(1, 3), at(2, 3), at(3, 3), at(3, 4), at(3, 5)], hole: at(3, 3), from: at(3, 2), sp: 'gift' },
  square: { cells: [at(2, 3), at(3, 3), at(2, 4), at(3, 4)], hole: at(3, 3), from: at(3, 2), sp: 'snowball' },
  five: { cells: [1, 2, 3, 4, 5].map((x) => at(x, 3)), hole: at(3, 3), from: at(3, 2), sp: 'globe' },
};
for (const [shape, c] of Object.entries(CASES)) {
  test(`짝 모양 ${shape} → ${c.sp ?? '보상 없음'}`, () => {
    const s = shapeBoard(c.cells, c.hole, c.from);
    assert.equal(findGroups(s).length, 0, '바꾸기 전에는 짝이 없어야 한다');
    const r = swap(s, c.from, c.hole);
    assert.ok(r.ok);
    const step = firstClear(r);
    assert.deepEqual(goneOf(r), sorted(c.cells));
    assert.equal(step.points, c.cells.length * 20);
    if (!c.sp) assert.deepEqual(step.born, []);
    else {
      assert.equal(step.born.length, 1);
      assert.equal(step.born[0].i, c.hole, '옮긴 자리에 생긴다');
      assert.equal(step.born[0].piece.sp, c.sp);
      assert.equal(step.born[0].piece.kind, c.sp === 'globe' ? -1 : SOCK);
    }
    assert.equal(r.state.moves, s.moves - 1);
    assertSound(r.state);
  });
}
test('T자와 +자도 선물, 다섯은 모서리보다 먼저', () => {
  const plus = board(quiet(7, 7));
  [at(3, 2), at(2, 3), at(3, 3), at(4, 3), at(3, 4)].forEach((i) => { plus.cells[i].piece.kind = SOCK; });
  assert.equal(findGroups(plus)[0].shape, 'corner');
  const long = board(quiet(7, 7));
  [1, 2, 3, 4, 5].forEach((x) => { long.cells[at(x, 3)].piece.kind = SOCK; });
  [4, 5].forEach((y) => { long.cells[at(3, y)].piece.kind = SOCK; });
  const groups = findGroups(long);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].shape, 'five');
});

// ---- 특수 장식 하나
const W = 7, H = 7, MID = at(3, 3);
const row = (y) => Array.from({ length: W }, (_, x) => at(x, y));
const col = (x) => Array.from({ length: H }, (_, y) => at(x, y));
const box = (x, y, r) => { const out = []; for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) if (i >= 0 && j >= 0 && i < W && j < H) out.push(at(i, j)); return out; };
const TAP = {
  rowlights: () => row(3), collights: () => col(3), gift: () => box(3, 3, 1),
  snowball: () => [at(3, 3), at(3, 4), at(3, 5), at(3, 6), ...box(3, 6, 1)],
};
for (const sp of Object.keys(TAP)) {
  test(`톡 두드리기: ${sp}`, () => {
    const s = board(quiet(W, H), { put: { [MID]: special(sp) } });
    const r = tap(s, MID);
    assert.ok(r.ok);
    assert.equal(r.steps[0].t, 'fire');
    assert.deepEqual(goneOf(r), sorted(TAP[sp]()));
    assert.equal(r.state.moves, s.moves - 1);
    assertSound(r.state);
  });
}
test('톡 두드리기: globe는 가장 많은 장식을 모두 모은다', () => {
  const s = board(quiet(W, H), { put: { [MID]: special('globe') } });
  const count = [0, 1, 2, 3, 4].map((k) => s.cells.filter((c) => c.piece.kind === k).length);
  const top = count.indexOf(Math.max(...count));
  const want = s.cells.flatMap((c, i) => (c.piece.kind === top ? [i] : []));
  assert.deepEqual(goneOf(tap(s, MID)), sorted([...want, MID]));
});
test('보통 장식·묶인 장식·빈 곳은 두드려도 아무 일 없다', () => {
  const s = board(quiet(W, H));
  for (const i of [MID, -1, 999]) { const r = tap(s, i); assert.equal(r.ok, false); assert.equal(r.state, s); }
});
test('터진 특수 장식은 닿은 특수 장식도 터뜨린다', () => {
  const s = board(quiet(W, H), { put: { [MID]: special('rowlights'), [at(5, 3)]: special('collights') } });
  const r = tap(s, MID);
  assert.deepEqual(goneOf(r), sorted([...row(3), ...col(5)]));
  assert.equal(firstClear(r).bursts.length, 1);
});
test('짝으로 맞은 특수 장식도 터진다', () => {
  const c = CASES.three;
  const s = shapeBoard(c.cells, c.hole, c.from);
  s.cells[at(1, 3)].piece.sp = 'collights';
  assert.deepEqual(goneOf(swap(s, c.from, c.hole)), sorted([...c.cells, ...col(1)]));
});
for (const [name, [dx, dy]] of Object.entries({ 오른쪽: [1, 0], 왼쪽: [-1, 0], 아래: [0, 1], 위: [0, -1] })) {
  test(`눈덩이는 민 쪽(${name})으로 굴러 벽에서 터진다`, () => {
    const s = board(quiet(W, H), { put: { [MID]: special('snowball') } });
    const to = at(3 + dx, 3 + dy);
    const r = swap(s, MID, to);
    assert.ok(r.ok);
    const path = [1, 2, 3].map((n) => at(3 + dx * n, 3 + dy * n));
    const end = box(3 + dx * 3, 3 + dy * 3, 1);
    assert.deepEqual(goneOf(r), sorted([...path, ...end]));
    assert.equal(r.steps[1].look, 'roll');
  });
}
for (const reverse of [false, true]) {
  test(`스노볼과 장식 바꾸기${reverse ? '(거꾸로)' : ''}: 그 장식을 모두 모은다`, () => {
    const s = board(quiet(W, H), { put: { [MID]: special('globe') } });
    const b = at(4, 3), kind = s.cells[b].piece.kind;
    const r = reverse ? swap(s, b, MID) : swap(s, MID, b);
    const want = s.cells.flatMap((c, i) => (c.piece.kind === kind && i !== b ? [i] : []));
    assert.deepEqual(goneOf(r), sorted([...want, MID, b]));
  });
}

// ---- 특수 장식 둘: 다섯 가지의 모든 순서쌍 25가지. A를 (3,3)에서 (4,3)의 B로 민다
const A = MID, B = at(4, 3);
const roll = (wide) => { const out = []; for (let x = 4; x < W; x++) for (let k = -wide; k <= wide; k++) if (3 + k >= 0 && 3 + k < H) out.push(at(x, 3 + k)); return [...out, ...box(6, 3, 1), A]; };
const PAIR = (p, q) => {
  const has = (sp) => p === sp || q === sp;
  if (has('snowball')) return roll(p === q ? 2 : 1);
  if (p === 'gift' && q === 'gift') return [...box(4, 3, 2), A];
  if (has('gift')) return [...row(2), ...row(3), ...row(4), ...col(3), ...col(4), ...col(5)];
  return [...row(3), ...col(4)];
};
for (const p of SPECIALS) for (const q of SPECIALS) {
  test(`둘 바꾸기: ${p} + ${q}`, () => {
    const s = board(quiet(W, H), { put: { [A]: special(p), [B]: special(q) } });
    const r = swap(s, A, B);
    assert.ok(r.ok);
    assert.equal(r.state.moves, s.moves - 1);
    assertSound(r.state);
    if (p === 'globe' && q === 'globe') { assert.equal(goneOf(r).length, W * H); return; }
    if (p !== 'globe' && q !== 'globe') { assert.deepEqual(goneOf(r), sorted(PAIR(p, q))); return; }
    const other = p === 'globe' ? q : p, kind = s.cells[p === 'globe' ? B : A].piece.kind;
    const same = s.cells.filter((c) => c.piece.kind === kind).length;
    const { turned } = r.steps.find((e) => e.t === 'turn');
    assert.equal(turned.length, same);
    if (other.includes('lights')) assert.deepEqual([...new Set(turned.map((e) => e.sp))].sort(), ['collights', 'rowlights']);
    else assert.ok(turned.every((e) => e.sp === other));
    const gone = new Set(goneOf(r));
    turned.forEach((e) => assert.ok(gone.has(e.i)));
    assert.ok(gone.has(A) && gone.has(B));
    assert.ok(gone.size > same + 1, '바뀐 특수 장식이 실제로 터진다');
  });
}

// ---- 방해물
const mapWith = (marks, w = W, h = H) => blank(w, h).map((line, y) => [...line].map((ch, x) => marks[at(x, y, w)] ?? ch).join(''));
test('서리 두 겹은 두 번에 녹고, 겹마다 주문이 준다', () => {
  const s = board(quiet(W, H), { map: mapWith({ [MID]: 'F' }), goals: [{ what: 'frost', n: 2 }], put: { [MID]: special('gift') } });
  assert.equal(s.cells[MID].frost, 2);
  const r = tap(s, MID);
  const step = firstClear(r);
  assert.deepEqual(step.frost, [MID]);
  assert.equal(step.view.cells[MID].frost, 1);
  assert.equal(step.view.goals[0].left, 1);
  assert.equal(step.points, (9 + 1) * 20);
});
test('상자는 옆 짝에 한 겹 뜯기고, 다 뜯겨야 주문이 준다', () => {
  const c = CASES.three;
  for (const [mark, left, layers] of [['b', 0, 0], ['B', 1, 1]]) {
    const s = board(quiet(W, H), { map: mapWith({ [at(2, 4)]: mark }), goals: [{ what: 'box', n: 1 }, ...GOAL] });
    for (const i of c.cells) if (i !== c.hole) s.cells[i].piece.kind = SOCK;
    s.cells[c.from].piece.kind = SOCK;
    const step = firstClear(swap(s, c.from, c.hole));
    assert.deepEqual(step.boxes, [at(2, 4)]);
    assert.equal(step.view.cells[at(2, 4)].box, layers);
    assert.equal(step.view.goals[0].left, left);
  }
});
test('특수 장식은 상자를 맞히지만 옆 상자까지 두드리지는 않는다', () => {
  const s = board(quiet(W, H), { map: mapWith({ [at(5, 3)]: 'b', [at(1, 4)]: 'b' }), put: { [MID]: special('rowlights') } });
  assert.deepEqual(firstClear(tap(s, MID)).boxes, [at(5, 3)]);
});
test('상자는 옮길 수 없다', () => {
  const s = board(quiet(W, H), { map: mapWith({ [MID]: 'b' }) });
  assert.equal(swap(s, MID, at(4, 3)).ok, false);
  assert.equal(swap(s, at(4, 3), MID).ok, false);
});
test('묶인 장식은 못 움직이고, 맞으면 풀려 그 자리에 남는다', () => {
  const s = board(quiet(W, H), { map: mapWith({ [at(5, 3)]: 't' }), put: { [MID]: special('rowlights') } });
  assert.ok(s.cells[at(5, 3)].piece.tied);
  assert.equal(swap(s, at(5, 3), at(5, 2)).ok, false);
  const id = s.cells[at(5, 3)].piece.id, step = firstClear(tap(s, MID));
  assert.deepEqual(step.untied, [at(5, 3)]);
  assert.ok(!step.gone.some((g) => g.id === id));
  assert.equal(step.view.cells[at(5, 3)].tied, false);
});
test('묶인 장식도 짝에 들어가고, 보상은 풀린 장식을 덮어쓰지 않는다', () => {
  const c = CASES.row;
  const s = board(quiet(W, H), { map: mapWith({ [at(1, 3)]: 't' }) });
  for (const i of c.cells) if (i !== c.hole) s.cells[i].piece.kind = SOCK;
  s.cells[c.from].piece.kind = SOCK;
  const step = firstClear(swap(s, c.from, c.hole));
  assert.deepEqual(step.untied, [at(1, 3)]);
  assert.equal(step.gone.length, 3);
  assert.equal(step.born[0].i, c.hole);
});

// ---- 낙하
test('상자·묶인 장식·선반 없는 칸 아래도 채워지고, 막는 것은 제자리에 있다', () => {
  for (const mark of ['b', 't', '#']) {
    const s = board(quiet(W, H), { map: mapWith({ [at(3, 2)]: mark }), put: { [at(3, 4)]: special('rowlights') } });
    const tiedId = s.cells[at(3, 2)].piece?.id;
    const r = tap(s, at(3, 4));
    const fall = r.steps.find((e) => e.t === 'fall');
    const inCol = fall.spawn.filter((e) => e.to % W === 3);
    assert.deepEqual(inCol.map((e) => e.to), [at(3, 3)], `${mark} 바로 아래 칸에 새 장식`);
    assert.equal(inCol[0].top, 3);
    assert.ok(!fall.moves.some((e) => e.from === at(3, 2)));
    if (mark === 't') assert.equal(tiedId, s.cells[at(3, 2)].piece.id);
    assertSound(r.state, mark);
  }
});
test('떨어지는 순서가 유지된다', () => {
  const s = board(quiet(W, H), { put: { [at(3, 5)]: special('rowlights') } });
  const ids = [0, 1, 2, 3, 4].map((y) => s.cells[at(2, y)].piece.id);
  const { moves } = tap(s, at(3, 5)).steps.find((e) => e.t === 'fall');
  ids.forEach((id, y) => assert.deepEqual(moves.find((m) => m.id === id), { id, from: at(2, y), to: at(2, y + 1) }));
});

// ---- 막힌 판
test('막힌 판은 저절로 섞이고 다시 둘 수 있다', () => {
  // 짝을 하나 지운 뒤 막히는 씨앗을 찾는다: 좁고 종류가 많은 판
  let seen = 0;
  for (let seed = 1; seed <= 400 && seen < 5; seed++) {
    let s = createGame({ map: blank(6, 6).map((r, y) => (y % 3 === 2 ? '######' : r)), kinds: 6, moves: 60, goals: GOAL }, seed);
    for (let n = 0; n < 40 && !s.over; n++) {
      const m = findMove(s);
      assert.ok(m, `seed ${seed}: 둘 수가 없는 채로 끝났다`);
      const r = m.a === m.b ? tap(s, m.a) : swap(s, m.a, m.b);
      if (r.steps.some((e) => e.t === 'shuffle')) { seen++; assertSound(r.state); assert.ok(r.state.over || findMove(r.state)); }
      s = r.state;
    }
  }
  assert.ok(seen >= 5, `섞기를 ${seen}번밖에 못 봤다`);
});
test('섞어도 길이 없는 모양이면 특수 장식을 하나 건네 멈추지 않는다', () => {
  // 움직일 수 있는 장식 둘은 서로 떨어져 있고 나머지는 상자다
  const s = board(['0123', '4012'], { map: ['....', '....'], moves: 9 });
  s.cells.forEach((c, i) => { if (![0, 3, 1].includes(i)) { c.piece = null; c.box = 2; } });
  s.warmth = 1;
  const r = useTool(s, 'shake');
  assert.ok(r.ok);
  assertSound(r.state);
  assert.ok(findMove(r.state), '둘 수 있는 것이 있어야 한다');
});

// ---- 도구
test('도구: 움직임은 그대로, 온기 하나를 쓴다', () => {
  const s = board(quiet(W, H));
  for (const r of [useTool(s, 'tongs', MID), useTool(s, 'hands', MID, at(4, 3)), useTool(s, 'shake')]) {
    assert.ok(r.ok);
    assert.equal(r.state.moves, s.moves);
    assert.ok(r.state.warmth <= s.warmth);
    assertSound(r.state);
  }
  assert.deepEqual(goneOf(useTool(s, 'tongs', MID)), [MID]);
});
test('집게: 상자 한 겹, 리본, 특수 장식', () => {
  const s = board(quiet(W, H), { map: mapWith({ [0]: 'b', [6]: 't' }), put: { [MID]: special('gift') } });
  assert.deepEqual(firstClear(useTool(s, 'tongs', 0)).boxes, [0]);
  assert.deepEqual(firstClear(useTool(s, 'tongs', 6)).untied, [6]);
  assert.deepEqual(goneOf(useTool(s, 'tongs', MID)), sorted(box(3, 3, 1)));
});
test('도구: 온기가 없거나 대상이 틀리거나 모르는 이름이면 상태 그대로', () => {
  const s = board(quiet(W, H), { map: mapWith({ [0]: '#' }) });
  const empty = { ...s, warmth: 0 };
  for (const r of [useTool(s, 'tongs', 0), useTool(s, 'tongs'), useTool(s, 'hands', 1, 5), useTool(s, 'hands', 0, 1), useTool(s, 'toString'), useTool(s, 'nothing')]) {
    assert.equal(r.ok, false); assert.equal(r.state, s);
  }
  assert.equal(useTool(empty, 'shake').state, empty);
});
test('흔들기는 장식의 수와 id를 지킨다', () => {
  const s = board(quiet(W, H));
  const r = useTool(s, 'shake');
  assert.deepEqual(r.state.cells.map((c) => c.piece.id).sort((a, b) => a - b), s.cells.map((c) => c.piece.id).sort((a, b) => a - b));
});

// ---- 규칙과 상태
test('짝이 안 되는 바꾸기와 멀리 떨어진 바꾸기는 움직임을 쓰지 않는다', () => {
  const s = board(quiet(W, H));
  const r = swap(s, 0, 1);
  assert.equal(r.ok, false); assert.equal(r.state, s); assert.deepEqual(r.steps, [{ t: 'nope', a: 0, b: 1 }]);
  assert.equal(swap(s, 6, 7).ok, false, '줄 끝과 다음 줄 처음은 이웃이 아니다');
  assert.equal(isNear(s, 6, 7), false);
});
test('allSwaps가 준 수는 모두 통하고, 통하는 수는 모두 들어 있다', () => {
  const s = board(quiet(W, H), { put: { [MID]: special('globe'), [at(1, 1)]: special('snowball'), [at(5, 5)]: special('gift'), [at(5, 4)]: special('rowlights') } });
  const listed = new Set(allSwaps(s).map(({ a, b }) => { assert.ok(swap(s, a, b).ok, `${a}-${b}`); return [a, b].sort((p, q) => p - q).join(); }));
  for (let a = 0; a < s.cells.length; a++) for (const b of [a + 1, a - 1, a + W, a - W]) if (swap(s, a, b).ok) assert.ok(listed.has([a, b].sort((p, q) => p - q).join()), `${a}-${b} 빠짐`);
});
test('allSwaps의 빠른 검사는 판 전체를 훑은 결과와 같다', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const s = createGame({ map: FUZZ_MAPS[seed % FUZZ_MAPS.length], kinds: 4 + (seed % 3), moves: 9, goals: GOAL }, seed), slow = [];
    for (let i = 0; i < s.cells.length; i++) for (const j of [i + 1, i + s.w]) {
      if (j >= s.cells.length || !isNear(s, i, j) || [i, j].some((n) => !s.cells[n].piece || s.cells[n].piece.tied)) continue;
      const t = structuredClone(s);
      [t.cells[i].piece, t.cells[j].piece] = [t.cells[j].piece, t.cells[i].piece];
      if (findGroups(t).some((g) => g.cells.includes(i) || g.cells.includes(j))) slow.push({ a: i, b: j });
    }
    assert.deepEqual(allSwaps(s), slow, `seed ${seed}`);
  }
});
test('이김·짐·별', () => {
  const c = CASES.three;
  const win = shapeBoard(c.cells, c.hole, c.from);
  win.goals = [{ what: 'sock', n: 3, left: 3 }];
  const r = swap(win, c.from, c.hole);
  assert.equal(r.state.over, 'win');
  assert.equal(r.steps.at(-1).t, 'end');
  assert.equal(r.steps.filter((e) => e.party).length, 8);
  assert.ok(!r.steps.at(-1).view.goals.some((g) => g.left));
  assert.equal(swap(r.state, 0, 1).ok, false);
  const lose = { ...shapeBoard(c.cells, c.hole, c.from), moves: 1 };
  assert.equal(swap(lose, c.from, c.hole).state.over, 'lose');
  assert.deepEqual([0, 100, 200].map((n) => starsOf({ stars: [100, 200] }, n)), [1, 2, 3]);
});
test('온기는 장식을 모은 만큼 찬다', () => {
  const s = board(quiet(W, H), { put: { [A]: special('globe'), [B]: special('globe') } });
  const step = firstClear(swap(s, A, B));
  assert.equal(step.view.warmth, s.warmth + Math.floor(49 / WARM_FULL));
  assert.equal(step.view.warm, 49 % WARM_FULL);
});
test('불변: 얼린 상태로 모든 행동을 해도 원래 상태가 바뀌지 않는다', () => {
  const s = freeze(board(quiet(W, H), { map: mapWith({ [0]: 'b', [6]: 't', [8]: 'F' }), put: { [MID]: special('globe'), [at(4, 3)]: special('gift'), [at(1, 5)]: special('snowball') } }));
  const before = structuredClone(s);
  for (const f of [() => findMove(s), () => allSwaps(s), () => findGroups(s), () => swap(s, MID, at(4, 3)), () => swap(s, at(1, 5), at(2, 5)), () => swap(s, 1, 2),
    () => tap(s, at(4, 3)), () => useTool(s, 'tongs', 0), () => useTool(s, 'hands', 1, 2), () => useTool(s, 'shake')]) f();
  assert.deepEqual(s, before);
});
test('steps는 돌려준 상태와 객체를 나눠 갖지 않는다', () => {
  const s = board(quiet(W, H), { put: { [A]: special('globe'), [B]: special('gift') } });
  const r = swap(s, A, B), before = structuredClone(r.state);
  const spoil = (o) => { if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (typeof o[k] === 'object') spoil(o[k]); else o[k] = 'x'; } };
  spoil(r.steps);
  assert.deepEqual(r.state, before);
});

// ---- 무작위로 두기
const FUZZ_MAPS = [
  blank(8, 9), ['######', '......', '......', '######', '......', '......'],
  ['b..tt..b', '.F....F.', '..#..#..', 'B..BB..B', '..f##f..', '.t....t.', '........'],
  ['###..###', '##tttt##', '#bbbbbb#', '........', '#BBBBBB#', '##....##', 'tttttttt', '........'],
];
function mix(seed) { let r = seed; return (n) => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return (r >>> 8) % n; }; }
function randomAct(s, pick) {
  if (s.warmth > 0 && pick(12) === 0) {
    const i = pick(s.cells.length);
    const r = [() => useTool(s, 'tongs', i), () => useTool(s, 'hands', i, i + 1), () => useTool(s, 'shake')][pick(3)]();
    if (r.ok) return r;
  }
  const acts = [...allSwaps(s).map(({ a, b }) => () => swap(s, a, b)), ...s.cells.flatMap((c, i) => (c.piece?.sp && !c.piece.tied ? [() => tap(s, i)] : []))];
  assert.ok(acts.length, '안 끝난 판에 둘 수가 없다');
  return acts[pick(acts.length)]();
}
/** steps만 따라 그려도 마지막 판과 같아야 화면이 어긋나지 않는다 */
function replay(before, steps) {
  const m = new Map(before.cells.flatMap((c, i) => (c.piece ? [[i, c.piece.id]] : [])));
  for (const e of steps) {
    if (e.t === 'swap') { const p = m.get(e.a); m.set(e.a, m.get(e.b)); m.set(e.b, p); }
    if (e.t === 'clear') { e.gone.forEach((g) => { assert.equal(m.get(g.i), g.id); m.delete(g.i); }); e.born.forEach((b) => { assert.ok(!m.has(b.i)); m.set(b.i, b.piece.id); }); }
    if (e.t === 'fall') { e.moves.forEach((v) => { assert.equal(m.get(v.from), v.id); assert.ok(!m.has(v.to)); m.delete(v.from); m.set(v.to, v.id); }); e.spawn.forEach((v) => { assert.ok(!m.has(v.to)); m.set(v.to, v.piece.id); }); }
    if (e.t === 'shuffle') e.places.forEach((p) => m.set(p.i, p.id));
  }
  return m;
}
test('무작위 6000수: 빈칸·id 겹침·남은 짝·막힌 판 없음, steps를 따라가면 같은 판, 연쇄는 끝난다', () => {
  let played = 0, longest = 0;
  for (let seed = 1; played < 6000; seed++) {
    const pick = mix(seed);
    let s = createGame({ map: FUZZ_MAPS[seed % FUZZ_MAPS.length], kinds: 4 + (seed % 3), moves: 40, goals: [{ what: KINDS[seed % 4], n: 60 }] }, seed);
    assert.equal(findGroups(s).length, 0);
    while (!s.over) {
      const r = randomAct(s, pick);
      const note = `seed ${seed} 수 ${played}`;
      assert.ok(r.ok, note);
      assertSound(r.state, note);
      assert.equal(findGroups(r.state).length, 0, note);
      assert.ok(r.state.over || findMove(r.state), note);
      const drawn = replay(s, r.steps);
      r.state.cells.forEach((c, i) => assert.equal(drawn.get(i), c.piece?.id, `${note} 칸 ${i}`));
      longest = Math.max(longest, r.state.best);
      s = r.state; played++;
    }
  }
  assert.ok(longest < 100, `연쇄 ${longest}`);
});
test('같은 seed와 같은 수는 같은 결과, 다른 seed는 다른 판', () => {
  const play = (seed) => {
    const pick = mix(3), log = [];
    let s = createGame({ map: FUZZ_MAPS[2], kinds: 5, moves: 25, goals: GOAL }, seed);
    while (!s.over) { const r = randomAct(s, pick); log.push(r.steps); s = r.state; }
    return { s, log };
  };
  assert.deepEqual(play(11), play(11));
  assert.notDeepEqual(play(11).s.cells, play(12).s.cells);
});
