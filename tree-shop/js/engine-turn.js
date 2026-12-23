// 층의 장치: 코코아 배달, 그리고 한 수의 끝에 움직이는 벨트·오로라·눈더미.
import { POINT, around, blocked, pickInt, progress, view } from './engine-base.js';

const DELIVERY_POINTS = POINT * 10;

/** 자기 줄의 맨 아래 칸에 닿은 코코아 잔을 내보낸다. 하나라도 나갔으면 true */
export function deliver(s, steps) {
  const items = [];
  for (let x = 0; x < s.w; x++) {
    let y = s.h - 1;
    while (y >= 0 && !s.cells[y * s.w + x].on) y--;
    const i = y * s.w + x;
    if (y < 0 || s.cells[i].piece?.item !== 'cocoa') continue;
    items.push({ i, id: s.cells[i].piece.id });
    s.cells[i].piece = null;
    s.score += DELIVERY_POINTS;
    progress(s, 'cocoa');
  }
  if (items.length) steps.push({ t: 'deliver', items, view: view(s) });
  return items.length > 0;
}

/** 벨트 → 오로라 → 눈더미. 무엇이든 움직였으면 true */
export function endTurn(s, steps) {
  const before = steps.length, swept = steps.some((e) => e.t === 'clear' && e.drifts.length);
  moveBelts(s, steps);
  shiftAuroras(s, steps);
  if (!swept) growDrift(s, steps);
  return steps.length > before;
}
function moveBelts(s, steps) {
  const moves = [];
  for (const { y, dir } of s.belts) {
    const row = Array.from({ length: s.w }, (_, x) => y * s.w + x), pieces = row.map((i) => s.cells[i].piece);
    if (pieces.some((p) => !p || p.tied)) continue; // 막는 칸이 있는 벨트는 멈춰 있다
    pieces.forEach((p, x) => { const to = row[(x + dir + s.w) % s.w]; s.cells[to].piece = p; moves.push({ id: p.id, from: row[x], to }); });
  }
  if (moves.length) steps.push({ t: 'belt', moves });
}
function shiftAuroras(s, steps) {
  const changed = s.cells.flatMap(({ piece: p }, i) => {
    if (!p?.shift || p.kind < 0) return [];
    p.kind = (p.kind + 1) % s.kinds;
    return [{ i, id: p.id, kind: p.kind }];
  });
  if (changed.length) steps.push({ t: 'aurora', changed });
}
/** 이웃한 보통 장식 하나를 덮는다. 벨트 줄은 멈추지 않도록 비켜 간다 */
function growDrift(s, steps) {
  const onBelt = (i) => s.belts.some((b) => b.y === Math.floor(i / s.w));
  const plain = (i) => { const { piece: p } = s.cells[i]; return p && !p.sp && !p.tied && !p.item && !blocked(s.cells[i]) && !onBelt(i); };
  const ways = s.cells.flatMap((c, from) => (c.drift ? around(s, from).filter(plain).map((i) => ({ from, i })) : []));
  if (!ways.length) return;
  const { from, i } = ways[pickInt(s, ways.length)], { id } = s.cells[i].piece;
  s.cells[i].piece = null;
  s.cells[i].drift = true;
  steps.push({ t: 'drift', grown: [{ from, i, id }], view: view(s) });
}
