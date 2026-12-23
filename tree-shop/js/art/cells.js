// 선반 칸과 그 위를 덮는 것: 서리, 상자, 등불, 눈더미, 별길, 벨트. pieces.js의 도장첩이 불러 쓴다.
import { COLOR, CREAM, newCanvas, layer, stamp, carve, dot, rounded, blob, stroke, line, star, bow, shape } from './paint.js';

// ---- 칸
export function shelf(px) {
  return layer(px, (ctx) => {
    rounded(ctx, -49, -49, 98, 98, 13, '#7d5138');
    rounded(ctx, -46, -46, 92, 92, 11, '#2f1d20');
    rounded(ctx, -46, -42, 92, 88, 11, '#432c2d');
    const pool = ctx.createRadialGradient(0, -8, 4, 0, 0, 56);
    pool.addColorStop(0, 'rgba(255,190,104,.3)'); pool.addColorStop(1, 'rgba(255,190,104,0)');
    rounded(ctx, -46, -42, 92, 88, 11, pool);
    line(ctx, 'rgba(255,205,140,.35)', 2, [-36, 45], [36, 45]);
  });
}
// 장식 위에 덮이므로 가운데는 비쳐 보이고, 한 겹은 귀퉁이에만, 두 겹은 둘레에 눈이 쌓인다
const DRIFT = [
  [[-42, -42, 15], [-28, -45, 9], [-45, -27, 9], [42, 42, 15], [27, 45, 10], [45, 27, 9], [42, -44, 9], [-43, 43, 11], [-31, 46, 6]],
  [[-41, -41, 18], [41, -41, 17], [-41, 41, 18], [41, 41, 19], [-22, -46, 13], [-3, -47, 10], [18, -46, 13], [-22, 45, 14], [0, 47, 12], [21, 45, 14], [-46, -20, 12], [-47, 0, 9], [-46, 20, 13], [46, -20, 12], [47, 1, 10], [46, 20, 13]],
];
export function frost(px, depth) {
  const pane = (ctx, color) => { rounded(ctx, -46, -46, 92, 92, 11, color); ctx.clip(); };
  const drift = carve(px, (ctx) => {
    pane(ctx, 'rgba(0,0,0,0)');
    DRIFT[depth - 1].forEach(([x, y, r]) => dot(ctx, x, y, r, '#f6fbfd'));
  }, { line: '#6b9dc2', width: 1.6, shadow: 0, dusk: '#4f8fbd', warm: '#b5dcf0' });
  return layer(px, (ctx) => {
    ctx.save(); pane(ctx, depth > 1 ? 'rgba(160,214,246,.22)' : 'rgba(160,214,246,.08)');
    for (const x of depth > 1 ? [-18, 20] : [20]) line(ctx, 'rgba(255,255,255,.34)', 5, [x + 12, -32], [x - 6, -6]);
    ctx.restore();
    ctx.save(); pane(ctx, 'rgba(0,0,0,0)'); stamp(ctx, drift, px); ctx.restore();
    const flakes = depth > 1 ? [[-34, -34], [34, 34], [34, -34], [-34, 34]] : [[-37, -37], [37, 37]];
    for (const [x, y] of flakes) for (let i = 0; i < 3; i++) { const X = Math.cos(i * 1.047 + 0.3) * 6.5, Y = Math.sin(i * 1.047 + 0.3) * 6.5; line(ctx, '#6fa6cb', 2.4, [x - X, y - Y], [x + X, y + Y]); }
  });
}
export function crate(px, depth) {
  return carve(px, (ctx) => {
    rounded(ctx, -42, -41, 84, 83, 9, '#cf9c62');
    if (depth > 1) {
      for (const x of [-27, 27]) for (const y of [-25, 27]) star(ctx, x, y, 7, '#f2d3a0');
      rounded(ctx, -8, -41, 16, 83, 0.1, COLOR.berry); rounded(ctx, -42, -8, 84, 16, 0.1, COLOR.berry);
      bow(ctx, 0, -1, 1.5, '#e2574c', '#96282f');
    } else {
      rounded(ctx, -42, -41, 84, 25, 9, '#e0b478');
      line(ctx, '#8f5f36', 3, [-42, -16], [42, -16]);
      rounded(ctx, -9, -41, 18, 40, 1, '#f4e3bd');
      blob(ctx, [[42, 14], [30, 19], [31, 28], [18, 31], [16, 43], [33, 42], [42, 34]], 0, '#5b3826');
      line(ctx, '#f4dcae', 3.4, [42, 14], [30, 19], [31, 28], [18, 31], [16, 42]);
      stroke(ctx, '#8f5f36', 4, (c) => c.arc(-20, 16, 9, 0, 7));
      line(ctx, '#8f5f36', 4, [-20, 11], [-20, 21]); line(ctx, '#8f5f36', 4, [-25, 16], [-15, 16]);
    }
  }, { line: '#452413' });
}

// 한 칸을 가득 채운 네모 등. 켜진 불의 수가 남은 횟수를 알린다(3번 남으면 모두 꺼짐)
export function lampPost(px, left) {
  const lit = Math.max(0, 3 - left), warm = ['#33476b', '#8c6a4c', '#e8a04a'][Math.min(2, lit)];
  const body = carve(px, (ctx) => {
    stroke(ctx, '#7f8ea8', 5, (c) => c.arc(0, -38, 6, 0, 7));
    blob(ctx, [[-13, -36], [13, -36], [34, -18], [-34, -18]], 4, '#5a6b8c');
    rounded(ctx, -29, -20, 58, 45, 4, '#465676');
    rounded(ctx, -23, -16, 46, 37, 3, warm);
    if (lit) { const g = ctx.createRadialGradient(0, 4, 2, 0, 4, 25); g.addColorStop(0, '#fff0b0'); g.addColorStop(1, 'rgba(255,190,90,0)'); rounded(ctx, -23, -16, 46, 37, 3, g); }
    rounded(ctx, -6, 4, 12, 17, 2, CREAM);
    if (lit) shape(ctx, '#ff8a3c', (c) => { c.moveTo(0, -12); c.bezierCurveTo(9, 1, 6, 6, 0, 6); c.bezierCurveTo(-6, 6, -9, 1, 0, -12); });
    else line(ctx, '#1b2840', 3, [0, 4], [0, -3]);
    line(ctx, '#465676', 4, [-13, -16], [-13, 21]); line(ctx, '#465676', 4, [13, -16], [13, 21]);
    rounded(ctx, -39, 23, 78, 20, 7, '#5a6b8c');
  }, { line: '#141d35', dusk: '#101a38' });
  return layer(px, (ctx) => {
    stamp(ctx, body, px);
    [-22, 0, 22].forEach((x, i) => { dot(ctx, x, 33, 8, '#141d35'); dot(ctx, x, 33, 6, i < lit ? COLOR.lamp : '#2b3a5c'); if (i < lit) dot(ctx, x, 32, 3, '#fff6d2'); });
  });
}

/** 칸을 다 덮는 눈더미. 서리와 달리 속이 비치지 않는다 */
export const snowdrift = (px) => carve(px, (ctx) => {
  // 뒤의 큰 더미와 앞의 낮은 더미. 바닥은 칸 끝까지 평평해 구름과 헷갈리지 않는다
  line(ctx, COLOR.wood, 5.5, [25, 0], [34, -37]); line(ctx, COLOR.wood, 4.5, [30, -20], [42, -29]); line(ctx, COLOR.wood, 4, [31, -25], [23, -35]);
  shape(ctx, '#dbeaf3', (c) => { c.moveTo(-46, 45); c.bezierCurveTo(-47, 2, -34, -35, -9, -36); c.bezierCurveTo(14, -36, 20, -13, 32, -8); c.bezierCurveTo(44, -3, 47, 18, 46, 45); });
  shape(ctx, '#f7fafb', (c) => { c.moveTo(-43, 14); c.bezierCurveTo(-39, -12, -28, -33, -9, -33); c.bezierCurveTo(9, -33, 15, -13, 26, -6); c.bezierCurveTo(12, -1, 2, -10, -7, -2); c.bezierCurveTo(-19, 9, -30, 1, -43, 14); });
  shape(ctx, '#b4d2e5', (c) => { c.moveTo(-46, 45); c.bezierCurveTo(-36, 27, -16, 11, 6, 11); c.bezierCurveTo(26, 11, 40, 22, 46, 34); c.lineTo(46, 45); });
  shape(ctx, '#f7fafb', (c) => { c.moveTo(-41, 45); c.bezierCurveTo(-30, 29, -14, 17, 6, 17); c.bezierCurveTo(25, 17, 38, 28, 44, 41); c.lineTo(44, 45); });
  for (const [x, y, r] of [[-19, -16, 5.5], [5, 30, 6], [35, 8, 4.5]]) star(ctx, x, y, r, '#7fb0d2', 0.32, 0.05);
}, { line: '#3b6189', dusk: '#3d6f9c', warm: '#ffd9a0' });

/** 별길 칸에 붙는 작은 표: 이 자리에서 맞출 장식 */
export function markBadge(px, art, tone) {
  return layer(px, (ctx) => { dot(ctx, 32, 32, 18.5, '#0b142c'); dot(ctx, 32, 32, 16.5, tone.main); dot(ctx, 32, 32, 13.5, '#14264d'); stamp(ctx, art, px, 32, 32, 0.31); });
}
// 썰매가 지나간 두 줄 날 자국. 별이 그 위에 점점이 놓인다
const TRAIL = [[-39, 30], [-39, -14], [-26, -38], [26, -37]];
const track = (ctx, color) => { for (const k of [0, 7]) stroke(ctx, color, 2.4, (c) => { const [a, b, d, e] = TRAIL.map(([x, y]) => [x + k, y + k]); c.moveTo(...a); c.bezierCurveTo(...b, ...d, ...e); }); };
// 바닥에 그리므로 장식이 얹혀도 보이도록 테두리 색이 자리(kind)를 알린다
export function starCell(px, art, tone) {
  return layer(px, (ctx) => {
    rounded(ctx, -49, -49, 98, 98, 13, '#0b142c');
    rounded(ctx, -47, -47, 94, 94, 12, tone.main);
    rounded(ctx, -39, -39, 78, 78, 8, '#14264d');
    ctx.globalAlpha = 0.5; stamp(ctx, art, px, 0, 0, 0.74); ctx.globalAlpha = 1;
    track(ctx, 'rgba(200,220,255,.7)');
    for (const [x, y, r] of [[-35, 31, 5], [-33, 1, 6.5], [-25, -25, 9], [2, -33, 6.5], [30, -34, 5]]) star(ctx, x, y, r, '#fff0b8', 0.42, 0.08);
  });
}
export function starredCell(px) {
  return layer(px, (ctx) => {
    rounded(ctx, -47, -47, 94, 94, 12, COLOR.lamp);
    const g = ctx.createRadialGradient(0, 0, 6, 0, 0, 62);
    g.addColorStop(0, '#fff0b8'); g.addColorStop(0.5, '#e0a24a'); g.addColorStop(1, '#5a4a86');
    rounded(ctx, -42, -42, 84, 84, 9, g);
    star(ctx, 0, 0, 40, 'rgba(255,248,214,.75)', 0.42, 0.08);
    for (const x of [-34, 34]) for (const y of [-34, 34]) star(ctx, x, y, 9, '#fffaf0', 0.42, 0.08);
  });
}

/** 이어 붙이면 끊김이 없는 벨트 한 칸. 화살은 칸과 칸 사이에 와서 장식에 가리지 않는다 */
export function beltTile(px, dir) {
  const c = newCanvas(px), ctx = c.getContext('2d'), k = px / 100;
  ctx.scale(k, k); ctx.lineCap = ctx.lineJoin = 'round';
  const band = ctx.createLinearGradient(0, 8, 0, 92);
  band.addColorStop(0, '#2c4a48'); band.addColorStop(0.5, '#41706a'); band.addColorStop(1, '#294543');
  ctx.fillStyle = band; ctx.fillRect(0, 8, 100, 84);
  for (const x of [25, 50, 75]) line(ctx, 'rgba(15,34,36,.55)', 3, [x, 15], [x, 85]);
  const tip = 11 * dir;
  for (const x of [0, 100]) { line(ctx, '#142c2d', 15, [x - tip, 30], [x + tip, 50], [x - tip, 70]); line(ctx, '#ffcf6e', 8, [x - tip, 30], [x + tip, 50], [x - tip, 70]); }
  return c;
}
/** 벨트의 위아래 난간. 움직이지 않는다 */
export function beltRail(px) {
  const c = newCanvas(px), ctx = c.getContext('2d');
  ctx.scale(px / 100, px / 100);
  for (const y of [3, 87]) {
    ctx.fillStyle = '#3a1e12'; ctx.fillRect(0, y, 100, 11); ctx.fillStyle = '#c98b52'; ctx.fillRect(0, y + 2, 100, 6);
    for (const x of [25, 75]) dot(ctx, x, y + 5, 2.6, '#ffe08d');
  }
  return c;
}
export const beltEnd = (px) => carve(px, (ctx) => {
  rounded(ctx, -7, -46, 14, 92, 6, '#c98b52');
  for (const y of [-34, 34]) dot(ctx, 0, y, 3.6, '#ffe08d');
}, { line: '#3a1e12' });
