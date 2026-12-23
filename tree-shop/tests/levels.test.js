import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../js/levels.js';
import { KINDS, createGame, findGroups, findMove } from '../js/engine.js';
import { FLOORS, ORNAMENT_NAMES, floorOf } from '../js/floors.js';
import { play, regular } from './bots.js';

const CUSTOMERS = ['rabbit', 'bear', 'fox', 'owl', 'penguin', 'hedgehog', 'deer', 'mouse', 'dodam', 'santa'];
const MAX_TALK = 45, MAX_TEACH = 60;
const LETTER = { cocoa: 'c', lamp: 'l', drift: 's' };
const marksOf = (level) => [...level.map.join('')].flatMap((ch, i) => (/[0-5]/.test(ch) ? [{ i, kind: Number(ch) }] : []));
const count = (level, ch) => level.map.join('').split(ch).length - 1;

test('마흔 판, 번호는 1부터 차례로, 배치는 모두 다르다', () => {
  assert.deepEqual(LEVELS.map((l) => l.id), Array.from({ length: 40 }, (_, i) => i + 1));
  assert.equal(new Set(LEVELS.map((l) => l.map.join('/'))).size, 40);
  assert.equal(new Set(LEVELS.map((l) => l.talk)).size, 40);
});
for (const l of LEVELS) {
  test(`${l.id}판 규격`, () => {
    const w = l.map[0].length;
    assert.ok(l.map.every((r) => r.length === w && /^[.#fFbBtclas0-5]+$/.test(r)), '줄 길이와 글자');
    assert.ok(w >= 6 && w <= 7, '폭 320에서 한 칸이 40px를 넘게 7칸까지');
    assert.ok(l.map.length >= 6 && l.map.length <= 9);
    assert.ok(CUSTOMERS.includes(l.customer));
    assert.ok(l.kinds >= 4 && l.kinds <= 6 && Number.isInteger(l.moves) && l.moves > 0);
    assert.ok(l.goals.length >= 1 && l.goals.length <= 3 && new Set(l.goals.map((g) => g.what)).size === l.goals.length);
    for (const g of l.goals) {
      assert.ok(g.n > 0);
      if (g.what === 'frost') assert.equal(g.n, count(l, 'f') + 2 * count(l, 'F'));
      else if (g.what === 'box') assert.equal(g.n, count(l, 'b') + count(l, 'B'));
      else if (g.what === 'star') assert.equal(g.n, marksOf(l).length);
      else if (LETTER[g.what]) assert.equal(g.n, count(l, LETTER[g.what]), '번지기 전의 수만큼만 바라야 늘 채울 수 있다');
      else assert.ok(KINDS.indexOf(g.what) >= 0 && KINDS.indexOf(g.what) < l.kinds, `${g.what}는 이 판에 나오지 않는다`);
    }
    assert.ok(l.stars[0] > 0 && l.stars[1] > l.stars[0]);
    assert.ok(l.talk.length <= MAX_TALK && (l.teach ?? '').length <= MAX_TEACH);
    for (let seed = 1; seed <= 20; seed++) { const s = createGame(l, seed); assert.equal(findGroups(s).length, 0); assert.ok(findMove(s)); }
  });
}
test('새 규칙은 그 층의 첫 판에서 가르치며 처음 나온다', () => {
  const first = (test) => LEVELS.find(test).id, letter = (ch) => first((l) => count(l, ch));
  const seen = { frost: letter('f'), box: letter('b'), cocoa: letter('c'), belt: first((l) => l.belts), lamp: letter('l'), aurora: letter('a'), drift: letter('s'), star: first((l) => marksOf(l).length) };
  for (const f of FLOORS.filter((e) => e.news)) assert.equal(seen[f.news], f.from, f.news);
  assert.equal(letter('t'), 12); assert.equal(letter('F'), 8); assert.equal(letter('B'), 13);
  assert.equal(first((l) => l.kinds === 6), 14);
  for (const id of [1, 2, 3, 4, 5, 8, 12, 13, 14, ...FLOORS.map((f) => f.from)]) assert.ok(LEVELS[id - 1].teach, `${id}판 설명`);
});
test('코코아가 있는 판은 세로줄 가운데가 끊기지 않는다', () => {
  for (const l of LEVELS.filter((e) => count(e, 'c'))) for (let x = 0; x < l.map[0].length; x++) {
    const column = l.map.map((r) => r[x]).join('');
    assert.match(column, /^#*[^#]+#*$/, `${l.id}판 ${x}번 줄`);
    assert.doesNotMatch(column, /c#*$/, `${l.id}판은 시작하자마자 배달된다`);
  }
});
test('벨트 줄에는 막는 칸이 없다', () => {
  for (const l of LEVELS) for (const { y, dir } of l.belts ?? []) { assert.match(l.map[y], /^[^#bBtls]+$/, `${l.id}판`); assert.ok(Math.abs(dir) === 1); }
});
test('별길 칸은 이 판에 나오는 장식이고, 셋이 설 자리가 있다', () => {
  for (const l of LEVELS) for (const { i, kind } of marksOf(l)) {
    const w = l.map[0].length, x = i % w, y = Math.floor(i / w), on = (a, b) => (l.map[b]?.[a] ?? '#') !== '#';
    assert.ok(kind < l.kinds, `${l.id}판`);
    assert.ok([-2, -1, 0].some((d) => [0, 1, 2].every((n) => on(x + d + n, y)) || [0, 1, 2].every((n) => on(x, y + d + n))), `${l.id}판 ${i}번 칸`);
  }
});
test('9층은 산타의 출발장: 손님, 말투, 장치', () => {
  const [first, runway, last] = LEVELS.slice(37);
  assert.deepEqual([first, runway, last].map((l) => l.customer), ['dodam', 'dodam', 'santa']);
  for (const l of [first, runway]) assert.match(l.talk, /딸랑!$/, `${l.id}판`);
  assert.doesNotMatch(last.talk, /[호허하]{2}/, '흔한 웃음소리는 흉내 내지 않는다');
  assert.ok(!first.belts && !/[^.#0-5]/.test(first.map.join('')), '첫 판은 별길만');
  assert.ok(runway.belts || count(runway, 'a'), '둘째 판은 벨트나 오로라와 섞는다');
  assert.ok(last.belts && ['l', 'a', 's', 'b'].every((ch) => count(last, ch)), '마지막 판은 장치를 모은다');
  for (const l of LEVELS) assert.doesNotMatch(`${l.talk} ${l.teach ?? ''}`, /별자리|전망대|혜성|행성/, `${l.id}판`);
});
test('마지막 판의 별길은 맨 윗줄까지 한 걸음씩 이어진다', () => {
  const { map } = LEVELS[39], w = map[0].length, path = marksOf(LEVELS[39]).map(({ i }) => ({ x: i % w, y: Math.floor(i / w) }));
  assert.equal(path[0].y, 0);
  path.slice(1).forEach((p, n) => assert.ok(p.y - path[n].y >= 1 && p.y - path[n].y <= 2 && Math.abs(p.x - path[n].x) <= 1, `${n + 1}번째 걸음`));
});
test('대사와 설명은 다른 층의 장식 이름을 부르지 않는다', () => {
  for (const l of LEVELS) {
    const own = floorOf(l.id).set.map((k) => ORNAMENT_NAMES[k]), text = `${l.talk} ${l.teach ?? ''}`;
    for (const name of Object.values(ORNAMENT_NAMES)) if (name.length > 2 && !own.some((o) => o.includes(name))) assert.ok(!text.includes(name), `${l.id}판의 ${name}`);
  }
});
test('움직임을 넉넉히 주면 봇이 모든 판을 깬다', () => {
  for (const l of LEVELS) for (const seed of [1, 2]) assert.ok(play({ ...l, moves: 300 }, seed, regular).won, `${l.id}판 seed ${seed}`);
});
