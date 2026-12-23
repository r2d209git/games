import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../js/levels.js';
import { KINDS, createGame, findGroups, findMove } from '../js/engine.js';

const CUSTOMERS = ['rabbit', 'bear', 'fox', 'owl', 'penguin', 'hedgehog', 'deer', 'mouse'];
const MAX_TALK = 45, MAX_TEACH = 60;
const count = (level, ch) => level.map.join('').split(ch).length - 1;

test('마흔 판, 번호는 1부터 차례로, 배치는 모두 다르다', () => {
  assert.deepEqual(LEVELS.map((l) => l.id), Array.from({ length: 40 }, (_, i) => i + 1));
  assert.equal(new Set(LEVELS.map((l) => l.map.join('/'))).size, 40);
  assert.equal(new Set(LEVELS.map((l) => l.talk)).size, 40);
});
for (const l of LEVELS) {
  test(`${l.id}판 규격`, () => {
    const w = l.map[0].length;
    assert.ok(l.map.every((r) => r.length === w && /^[.#fFbBt]+$/.test(r)), '줄 길이와 글자');
    assert.ok(w >= 6 && w <= 7, '폭 320에서 한 칸이 40px를 넘게 7칸까지');
    assert.ok(l.map.length >= 6 && l.map.length <= 9);
    assert.ok(CUSTOMERS.includes(l.customer));
    assert.ok(l.kinds >= 4 && l.kinds <= 6 && Number.isInteger(l.moves) && l.moves > 0);
    assert.ok(l.goals.length >= 1 && l.goals.length <= 3 && new Set(l.goals.map((g) => g.what)).size === l.goals.length);
    for (const g of l.goals) {
      assert.ok(g.n > 0);
      if (g.what === 'frost') assert.equal(g.n, count(l, 'f') + 2 * count(l, 'F'));
      else if (g.what === 'box') assert.equal(g.n, count(l, 'b') + count(l, 'B'));
      else assert.ok(KINDS.indexOf(g.what) >= 0 && KINDS.indexOf(g.what) < l.kinds, `${g.what}는 이 판에 나오지 않는다`);
    }
    assert.ok(l.stars[0] > 0 && l.stars[1] > l.stars[0]);
    assert.ok(l.talk.length <= MAX_TALK && (l.teach ?? '').length <= MAX_TEACH);
    for (let seed = 1; seed <= 20; seed++) { const s = createGame(l, seed); assert.equal(findGroups(s).length, 0); assert.ok(findMove(s)); }
  });
}
test('새 규칙은 가르친 뒤에만 나온다', () => {
  const first = (ch) => LEVELS.find((l) => count(l, ch)).id;
  assert.equal(first('f'), 8); assert.equal(first('F'), 11); assert.equal(first('b'), 13); assert.equal(first('B'), 16); assert.equal(first('t'), 20);
  for (const id of [1, 2, 3, 4, 5, 6, 8, 11, 13, 16, 20]) assert.ok(LEVELS[id - 1].teach, `${id}판 설명`);
  assert.equal(LEVELS.find((l) => l.kinds === 6).id, 23);
});
