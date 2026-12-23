// 4층 코코아 카페, 5층 장난감 공방
import { COLOR, CREAM, dot, rounded, blob, stroke, line, shape, inside, turned } from './paint.js';

// ---- 4층
function berry(ctx, t) {
  turned(ctx, 0, 0, 0.2, (c) => {
    shape(c, t.main, (p) => { p.moveTo(0, 44); p.bezierCurveTo(-14, 42, -42, 6, -34, -13); p.bezierCurveTo(-28, -30, -8, -26, 0, -21); p.bezierCurveTo(8, -26, 28, -30, 34, -13); p.bezierCurveTo(42, 6, 14, 42, 0, 44); });
    for (const [x, y] of [[-20, -5], [0, -3], [20, -5], [-11, 10], [11, 10], [0, 24]]) dot(c, x, y, 2.7, '#ffe08d', 3.8);
    line(c, COLOR.fir, 6.5, [0, -24], [3, -42]);
    for (const [rot, long] of [[-1.35, 28], [1.35, 28], [-0.6, 23], [0.6, 23], [0, 20]]) turned(c, 0, -27, rot, (p) => blob(p, [[-3, -4], [-8, long * 0.5], [0, long], [8, long * 0.5], [3, -4]], 2.5, rot ? '#429c69' : '#5fb47d'));
  });
}

function macaron(ctx, t) {
  const lid = (d) => (c) => { c.moveTo(-41, d * 9); c.bezierCurveTo(-41, d * 36, -20, d * 34, 0, d * 34); c.bezierCurveTo(20, d * 34, 41, d * 36, 41, d * 9); };
  shape(ctx, t.main, lid(1)); shape(ctx, t.main, lid(-1));
  rounded(ctx, -36, -9, 72, 18, 7, CREAM);
  for (const y of [-10, 10]) for (let x = -34; x <= 34; x += 11.3) dot(ctx, x, y, 6, t.pale, 4.6);
  for (const [x, y] of [[-16, -23], [2, -26], [18, -21]]) dot(ctx, x, y, 2.7, CREAM);
}

function lemon(ctx, t) {
  turned(ctx, 0, -8, -0.24, (c) => {
    const half = (r) => (p) => p.arc(0, -7, r, 0, Math.PI);
    shape(c, t.main, half(43)); shape(c, CREAM, half(35));
    for (let i = 0; i < 4; i++) turned(c, 0, -5, (i + 0.5) * Math.PI / 4 - Math.PI / 2, (p) => blob(p, [[0, 4], [10, 26], [0, 31], [-10, 26]], 3.5, '#ffd257'));
    line(c, t.main, 5, [-40, -7], [40, -7]);
  });
}

function mug(ctx, t) {
  dot(ctx, -2, 32, 38, t.deep, 9); dot(ctx, -2, 29, 38, t.pale, 8);
  stroke(ctx, t.main, 8.5, (c) => c.ellipse(28, -3, 12, 11, 0, 0, 7));
  shape(ctx, t.main, (c) => { c.moveTo(-34, -20); c.bezierCurveTo(-34, 14, -26, 30, -4, 30); c.bezierCurveTo(19, 30, 28, 14, 28, -20); });
  dot(ctx, -3, -20, 31, CREAM, 9.5); dot(ctx, -3, -19, 25, '#c78247', 6);
  for (const a of [0, 1, 2, 3, 4]) dot(ctx, -3 + Math.cos(a * 1.257 - 1.57) * 7, 8 + Math.sin(a * 1.257 - 1.57) * 7, 4.6, CREAM);
  dot(ctx, -3, 8, 4, '#ffc95f');
}

function muffin(ctx, t) {
  blob(ctx, [[-29, 4], [29, 4], [21, 43], [-21, 43]], 5, t.deep);
  for (const x of [-16, -5.5, 5.5, 16]) line(ctx, t.pale, 4, [x, 14], [x * 0.8, 38]);
  shape(ctx, t.main, (c) => { c.moveTo(-34, 11); c.bezierCurveTo(-52, -6, -32, -20, -28, -19); c.bezierCurveTo(-24, -44, 24, -44, 28, -19); c.bezierCurveTo(32, -20, 52, -6, 34, 11); c.quadraticCurveTo(0, 17, -34, 11); });
  shape(ctx, CREAM, (c) => { c.moveTo(-27, -14); c.bezierCurveTo(-22, -40, 22, -40, 27, -14); c.quadraticCurveTo(20, -2, 13, -11); c.quadraticCurveTo(4, 5, -6, -10); c.quadraticCurveTo(-18, 0, -27, -14); });
  dot(ctx, 0, -35, 8, '#d0443d'); dot(ctx, -3, -38, 2.2, '#ffc6b0');
  for (const [x, y] of [[-26, 3], [22, 1], [2, 7]]) dot(ctx, x, y, 3, t.deep);
}

function grape(ctx, t) {
  line(ctx, COLOR.wood, 7, [3, -26], [-3, -43]);
  blob(ctx, [[0, -29], [12, -45], [24, -39], [38, -41], [34, -27], [21, -20]], 4, '#429c69');
  line(ctx, '#9ed8a2', 2.8, [9, -29], [29, -35]);
  const rows = [[-19, [-28, -9.5, 9.5, 28]], [-2, [-19, 0, 19]], [15, [-10, 10]], [32, [0]]];
  for (const [y, xs] of rows) for (const x of xs) { dot(ctx, x, y, 12.4, t.deep); dot(ctx, x - 0.6, y - 1, 10.4, t.main); dot(ctx, x - 3.4, y - 4, 3.2, t.pale); }
}

// ---- 5층
function car(ctx, t) {
  shape(ctx, t.deep, (c) => { c.moveTo(-25, 2); c.lineTo(-18, -25); c.quadraticCurveTo(-16, -30, -10, -30); c.lineTo(10, -30); c.quadraticCurveTo(15, -30, 18, -25); c.lineTo(28, 2); });
  blob(ctx, [[-17, 0], [-12, -23], [-2, -23], [-2, 0]], 3, '#cfeaf5'); blob(ctx, [[4, 0], [4, -23], [12, -23], [20, 0]], 3, '#cfeaf5');
  rounded(ctx, -43, -4, 86, 27, 11, t.main);
  rounded(ctx, -40, 9, 80, 5.5, 2, CREAM);
  dot(ctx, 39, 4, 5, COLOR.lamp);
  for (const x of [-22, 22]) { dot(ctx, x, 22, 14, t.line); dot(ctx, x, 22, 8.5, '#f2d3a0'); dot(ctx, x, 22, 3, COLOR.wood); }
  line(ctx, '#d69c64', 4, [-12, -33], [12, -33]);
  blob(ctx, [[-13, -40], [13, -40], [10, -32], [-10, -32]], 2, '#429c69');
}

// 목이 긴 나무 공룡. 등에 나뭇잎 모양 돌기가 나 있다
function dino(ctx, t) {
  for (const [x, y, r] of [[-25, -2, -0.5], [-12, -10, -0.2], [2, -9, 0.15]]) turned(ctx, x, y, r, (c) => blob(c, [[-8, 6], [0, -13], [8, 6]], 2.5, '#ffc95f'));
  shape(ctx, t.main, (c) => {
    c.moveTo(-43, 19); c.bezierCurveTo(-34, 14, -34, -6, -10, -6); c.bezierCurveTo(6, -6, 11, -8, 11, -24);
    c.bezierCurveTo(11, -47, 42, -46, 42, -27); c.bezierCurveTo(42, -17, 34, -16, 28, -16);
    c.bezierCurveTo(29, 6, 28, 14, 20, 23); c.lineTo(-20, 25); c.bezierCurveTo(-30, 25, -38, 25, -43, 19);
  });
  for (const x of [-17, 12]) rounded(ctx, x - 8, 14, 17, 26, 6, t.main);
  line(ctx, t.deep, 3, [-4, 23], [0, 23]);
  shape(ctx, t.pale, (c) => { c.moveTo(-6, 22); c.bezierCurveTo(10, 20, 20, 8, 21, -10); c.quadraticCurveTo(27, 14, 12, 24); });
  dot(ctx, 25, -30, 4, '#0f3029', 4.8); dot(ctx, 34, -22, 3.6, '#ee8468', 2.6);
  for (const [x, y] of [[-20, 8], [-8, 4], [-12, 15]]) dot(ctx, x, y, 3.2, t.pale);
}

function drum(ctx, t) {
  for (const d of [-1, 1]) { line(ctx, '#d69c64', 6, [d * -6, -14], [d * 31, -39]); dot(ctx, d * 32, -40, 6.5, '#e2574c'); }
  shape(ctx, t.main, (c) => { c.moveTo(-35, -11); c.lineTo(-35, 27); c.bezierCurveTo(-30, 43, 30, 43, 35, 27); c.lineTo(35, -11); });
  line(ctx, CREAM, 4, [-33, 0], [-22, 30], [-11, 5], [0, 34], [11, 5], [22, 30], [33, 0]);
  stroke(ctx, '#c8413b', 7, (c) => { c.moveTo(-35, 25); c.bezierCurveTo(-28, 41, 28, 41, 35, 25); });
  dot(ctx, 0, -11, 38, '#c8413b', 14); dot(ctx, 0, -13, 32, CREAM, 9.5);
}

function robot(ctx, t) {
  line(ctx, t.deep, 5, [0, -30], [0, -40]); dot(ctx, 0, -41, 5.5, '#e2574c');
  for (const d of [-1, 1]) { rounded(ctx, d * 34 - 6, 4, 12, 24, 5, t.deep); rounded(ctx, d * 13 - 8, 32, 16, 11, 4, t.deep); rounded(ctx, d * 31 - 5, -23, 10, 14, 4, '#ffc95f'); }
  rounded(ctx, -26, 1, 52, 35, 7, t.main);
  rounded(ctx, -30, -33, 60, 34, 10, t.main);
  rounded(ctx, -23, -26, 46, 20, 8, '#22406c');
  dot(ctx, -10, -16, 5, '#ffe08d'); dot(ctx, 10, -16, 5, '#ffe08d');
  rounded(ctx, -16, 9, 32, 18, 5, CREAM);
  dot(ctx, -7, 18, 4.4, '#e2574c'); dot(ctx, 7, 18, 4.4, '#5fb47d');
}

function horse(ctx, t) {
  stroke(ctx, '#d0443d', 8, (c) => c.arc(0, -22, 62, 0.85, Math.PI - 0.85));
  for (const [a, b] of [[-15, -22], [13, 21]]) line(ctx, t.deep, 9, [a, 12], [b, 33]);
  stroke(ctx, CREAM, 9, (c) => { c.moveTo(-26, -1); c.quadraticCurveTo(-42, 0, -39, 18); });
  shape(ctx, t.main, (c) => {
    c.moveTo(-29, -5); c.bezierCurveTo(-18, -12, -2, -3, 4, -12); c.lineTo(10, -34); c.lineTo(17, -43); c.lineTo(21, -33);
    c.bezierCurveTo(31, -30, 40, -18, 40, -12); c.quadraticCurveTo(34, -5, 24, -13); c.bezierCurveTo(25, 4, 24, 20, 14, 20); c.lineTo(-20, 20); c.bezierCurveTo(-34, 19, -34, 2, -29, -5);
  });
  stroke(ctx, CREAM, 8, (c) => { c.moveTo(12, -36); c.quadraticCurveTo(1, -28, 1, -13); });
  rounded(ctx, -17, -9, 21, 17, 6, '#429c69'); line(ctx, '#ffc95f', 3.4, [-15, 7], [2, 7]);
  dot(ctx, 22, -23, 3.6, '#36190f', 4.4); line(ctx, '#d0443d', 3.6, [31, -26], [27, -13]);
}

function top(ctx, t) {
  rounded(ctx, -5, -44, 10, 23, 4, '#d69c64'); dot(ctx, 0, -40, 8, '#ffc95f', 5.5);
  const body = (c) => { c.moveTo(-41, -9); c.bezierCurveTo(-34, -26, 34, -26, 41, -9); c.bezierCurveTo(40, 9, 14, 24, 4, 42); c.quadraticCurveTo(0, 47, -4, 42); c.bezierCurveTo(-14, 24, -40, 9, -41, -9); };
  shape(ctx, t.main, body);
  inside(ctx, body, (c) => {
    stroke(c, CREAM, 8, (p) => { p.moveTo(-44, -8); p.quadraticCurveTo(0, 14, 44, -8); });
    stroke(c, '#ffc95f', 5, (p) => { p.moveTo(-34, 9); p.quadraticCurveTo(0, 26, 34, 9); });
    dot(c, 0, 45, 12, t.deep, 14);
  });
  for (const x of [-20, 0, 20]) dot(ctx, x, x ? -13 : -12, 3.6, t.pale, 2.8);
}

export const PAINT_3 = { berry, macaron, lemon, mug, muffin, grape, car, dino, drum, robot, horse, top };
