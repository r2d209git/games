// 1층의 장식 여섯과 자리마다의 물감. 나머지 층은 ornaments-2~5.js에 있다. 색을 가려도 윤곽(원, 세모, 종, 육각 별, 사람, ㄴ자)으로 구별된다.
import { COLOR, CREAM, dot, rounded, blob, stroke, line, star } from './paint.js';
import { FLOORS } from '../floors.js';
import { PAINT_2 } from './ornaments-2.js';
import { PAINT_3 } from './ornaments-3.js';
import { PAINT_4 } from './ornaments-4.js';
import { PAINT_5 } from './ornaments-5.js';

/** main 물감색, deep 그늘색, pale 밝은색. 테두리는 검정 대신 제 색을 아주 짙게 */
export const TONES = [
  { main: '#d0443d', deep: '#96282f', pale: '#ff9a80', line: '#4a1119' },
  { main: '#429c69', deep: '#246046', pale: '#9ed8a2', line: '#0f3029' },
  { main: '#f2b03c', deep: '#bd7420', pale: '#ffe08d', line: '#5a3009' },
  { main: '#86c3e6', deep: '#4c86b8', pale: '#e4f5fb', line: '#173a63' },
  { main: '#c78247', deep: '#8f4f2c', pale: '#efbe88', line: '#41200f' },
  { main: '#8b64ae', deep: '#5d3e83', pale: '#d2b4e6', line: '#2c1a45' },
];

function bauble(ctx, t) {
  stroke(ctx, '#e7a93f', 4.5, (c) => c.arc(0, -39, 5, 0, 7));
  rounded(ctx, -10, -36, 20, 13, 4, '#e7a93f');
  dot(ctx, 0, 6, 35, t.main);
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 6, 35, 0, 7); ctx.clip();
  stroke(ctx, CREAM, 17, (c) => { c.moveTo(-40, 1); c.quadraticCurveTo(0, 19, 40, 1); });
  for (const [x, y] of [[-26, 6], [-13, 9.5], [0, 10.5], [13, 9.5], [26, 6]]) dot(ctx, x, y, 4, t.main);
  for (const [x, y] of [[-14, 30], [0, 33], [14, 30]]) dot(ctx, x, y, 2.6, t.pale);
  ctx.restore();
  stroke(ctx, 'rgba(255,190,150,.38)', 9, (c) => c.arc(0, 6, 24, 3.7, 4.5));
}

function tree(ctx, t) {
  rounded(ctx, -8, 26, 16, 17, 4, COLOR.wood);
  const tiers = [[40, 35, 2], [31, 14, -17], [21, -8, -42]];
  for (const [w, low, top] of tiers) {
    blob(ctx, [[0, top], [w + 2, low], [-w - 2, low]], 6, t.main);
    stroke(ctx, CREAM, 5.5, (c) => {
      const n = 4, step = (w * 2 - 14) / n;
      c.moveTo(-w + 7, low - 4);
      for (let i = 0; i < n; i++) c.quadraticCurveTo(-w + 7 + step * (i + 0.5), low + 3.5, -w + 7 + step * (i + 1), low - 4);
    });
  }
  dot(ctx, -13, 22, 4.6, '#e2574c'); dot(ctx, 13, 21, 4.6, '#ffc95f');
  dot(ctx, 3, 1, 4.4, '#e2574c'); dot(ctx, -8, 3, 3.4, '#ffc95f');
  star(ctx, 0, -36, 11, '#ffc95f');
}

function bell(ctx, t) {
  stroke(ctx, t.deep, 5, (c) => c.arc(0, -37, 5.5, 0, 7));
  dot(ctx, 0, 34, 9, t.deep);
  ctx.fillStyle = t.main;
  ctx.beginPath(); ctx.moveTo(0, -34);
  ctx.bezierCurveTo(27, -34, 24, -4, 29, 10);
  ctx.bezierCurveTo(32, 17, 38, 18, 38, 25);
  ctx.lineTo(-38, 25);
  ctx.bezierCurveTo(-38, 18, -32, 17, -29, 10);
  ctx.bezierCurveTo(-24, -4, -27, -34, 0, -34);
  ctx.fill();
  rounded(ctx, -40, 19, 80, 12, 6, t.pale);
  stroke(ctx, CREAM, 4, (c) => { c.moveTo(-25, 7); c.quadraticCurveTo(0, 12, 25, 7); });
  stroke(ctx, 'rgba(255,240,190,.5)', 8, (c) => { c.moveTo(-14, -18); c.quadraticCurveTo(-18, -10, -18, -3); });
  for (const d of [-1, 1]) blob(ctx, [[0, -29], [d * 10, -37], [d * 23, -30], [d * 13, -20]], 4, COLOR.fir);
  dot(ctx, -4, -25, 5, '#e2574c'); dot(ctx, 5, -26, 5, '#d0443d');
}

function flake(ctx, t) {
  const spoke = (i, paint) => { ctx.save(); ctx.rotate(i * Math.PI / 3); paint(); ctx.restore(); };
  for (let i = 0; i < 6; i++) spoke(i, () => {
    line(ctx, t.main, 13, [0, 0], [0, -37]);
    line(ctx, t.main, 9, [-9, -28], [0, -19], [9, -28]);
  });
  for (let i = 0; i < 6; i++) spoke(i, () => {
    line(ctx, t.pale, 4.5, [0, 0], [0, -37]);
    line(ctx, t.pale, 3.6, [-8.5, -27.5], [0, -19], [8.5, -27.5]);
  });
  dot(ctx, 0, 0, 15, t.main);
  dot(ctx, 0, 0, 10, CREAM);
  dot(ctx, 0, 0, 5, t.deep);
}

function cookie(ctx, t) {
  line(ctx, t.main, 18, [-30, 3], [0, 6], [30, 3]);
  line(ctx, t.main, 20, [-17, 33], [0, 10], [17, 33]);
  rounded(ctx, -16, -4, 32, 30, 11, t.main);
  dot(ctx, 0, -20, 23, t.main, 21.5);
  const icing = (...p) => line(ctx, CREAM, 4, ...p);
  icing([-32, -4], [-29, 3], [-32, 10]); icing([32, -4], [29, 3], [32, 10]);
  icing([-24, 28], [-17, 29], [-12, 35]); icing([24, 28], [17, 29], [12, 35]);
  stroke(ctx, CREAM, 4, (c) => { c.moveTo(-13, -33); c.quadraticCurveTo(-7, -28, 0, -33); c.quadraticCurveTo(7, -28, 13, -33); });
  dot(ctx, -8.5, -20, 3.6, '#36190f', 4.4); dot(ctx, 8.5, -20, 3.6, '#36190f', 4.4);
  dot(ctx, -14.5, -13, 4, '#ee8468', 3); dot(ctx, 14.5, -13, 4, '#ee8468', 3);
  stroke(ctx, '#36190f', 2.8, (c) => c.arc(0, -15, 5, 0.35, Math.PI - 0.35));
  dot(ctx, 0, 7, 4, '#e2574c'); dot(ctx, 0, 18, 4, '#5fb47d');
}

function sock(ctx, t) {
  const body = () => {
    ctx.beginPath(); ctx.moveTo(-26, -26); ctx.lineTo(12, -26); ctx.lineTo(12, 2);
    ctx.bezierCurveTo(14, 9, 38, 5, 39, 23);
    ctx.bezierCurveTo(40, 35, 32, 39, 22, 39);
    ctx.lineTo(-10, 39);
    ctx.bezierCurveTo(-24, 39, -28, 30, -27, 16);
    ctx.closePath();
  };
  body(); ctx.fillStyle = t.main; ctx.fill();
  ctx.save(); body(); ctx.clip();
  dot(ctx, 39, 27, 17, CREAM); dot(ctx, -27, 35, 17, CREAM);
  line(ctx, CREAM, 6, [-30, -8], [16, -8]);
  line(ctx, t.pale, 4, [-30, 3], [16, 3]);
  ctx.restore();
  rounded(ctx, -32, -42, 50, 21, 9, CREAM);
  for (const x of [-21, -11, -1, 9]) line(ctx, '#dcc6b4', 2.6, [x, -36], [x, -27]);
}

const PAINT = { bauble, tree, bell, flake, cookie, sock, ...PAINT_2, ...PAINT_3, ...PAINT_4, ...PAINT_5 };
const SLOT = Object.fromEntries(FLOORS.flatMap(({ set }) => set.map((name, kind) => [name, kind])));
export const FIRST_SET = FLOORS[0].set;
export const isOrnament = (name) => name in SLOT;
/** 장식이 놓이는 자리(0~5)의 물감 */
export const toneOf = (name) => TONES[SLOT[name]];
export const paintOrnament = (ctx, name) => PAINT[name](ctx, toneOf(name));
