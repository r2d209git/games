// 2층 얼어붙은 연못, 3층 선물 포장 작업실. t는 자리(빨강 초록 금색 하늘 갈색 보라)의 물감
import { COLOR, CREAM, dot, rounded, blob, stroke, line, star, shape, inside, turned } from './paint.js';

// ---- 2층
function mitten(ctx, t) {
  line(ctx, t.main, 21, [14, 10], [29, -9]);
  const hand = (c) => { c.moveTo(-28, 20); c.lineTo(-29, -14); c.bezierCurveTo(-29, -50, 19, -50, 19, -14); c.lineTo(19, 20); };
  shape(ctx, t.main, hand);
  inside(ctx, hand, (c) => {
    line(c, CREAM, 5, [-32, 2], [-22, -7], [-13, 2], [-4, -7], [5, 2], [14, -7], [23, 2]);
    for (const x of [-18, -4, 10]) dot(c, x, -19, 3, t.pale);
  });
  rounded(ctx, -34, 18, 58, 23, 10, CREAM);
  for (const x of [-22, -11, 0, 11]) line(ctx, '#dcc6b4', 2.8, [x, 24], [x, 35]);
}

function fir(ctx, t) {
  turned(ctx, 0, 0, 0.62, (c) => {
    line(c, COLOR.wood, 7, [0, 44], [0, -20]);
    const needles = [[24, 27], [10, 29], [-4, 25], [-18, 19]];
    for (const [color, w, k] of [[t.deep, 12, 1], [t.main, 8, 0.94]]) {
      for (const [y, reach] of needles) for (const d of [-1, 1]) line(c, color, w, [0, y], [d * reach * k, y - 15 * k]);
      line(c, color, w, [0, -18], [0, -42 * k]);
    }
    for (const [y, reach] of needles) for (const d of [-1, 1]) line(c, t.pale, 2.6, [d * 4, y - 2], [d * reach * 0.8, y - 12]);
    line(c, COLOR.wood, 4.5, [0, 42], [0, -16]);
  });
  dot(ctx, -9, 17, 7, '#e2574c'); dot(ctx, 6, 14, 7, '#d0443d'); dot(ctx, -11, 15, 2, '#ffc6b0'); dot(ctx, 4, 12, 2, '#ffc6b0');
}

function skate(ctx, t) {
  line(ctx, '#b9c9d6', 7, [-31, 37], [33, 37], [40, 30]);
  for (const x of [-18, 18]) line(ctx, '#8ea4b8', 6, [x, 26], [x, 36]);
  const boot = (c) => {
    c.moveTo(-28, -34); c.lineTo(8, -34); c.lineTo(9, -8);
    c.bezierCurveTo(14, 3, 36, 0, 37, 17); c.quadraticCurveTo(37, 26, 30, 26); c.lineTo(-28, 26);
    c.quadraticCurveTo(-32, -4, -28, -34);
  };
  shape(ctx, t.main, boot);
  inside(ctx, boot, (c) => { rounded(c, -34, 19, 80, 12, 0.1, t.deep); dot(c, -30, 12, 13, t.pale); });
  for (const y of [-17, -7, 3]) line(ctx, CREAM, 4.4, [-3, y + 2], [10, y - 2]);
  rounded(ctx, -33, -43, 46, 17, 8, CREAM);
}

function icicle(ctx, t) {
  const spike = (x, w, low) => shape(ctx, t.main, (c) => { c.moveTo(x - w, -24); c.quadraticCurveTo(x - w * 0.5, low * 0.4, x, low); c.quadraticCurveTo(x + w * 0.5, low * 0.4, x + w, -24); });
  spike(-25, 13, 17); spike(25, 13, 24); spike(0, 16, 44);
  for (const [x, low] of [[-28, 0], [-4, 20], [22, 5]]) line(ctx, t.pale, 4.4, [x, -14], [x + 1.5, low]);
  shape(ctx, CREAM, (c) => {
    c.moveTo(-41, -22); c.bezierCurveTo(-46, -44, -22, -42, -20, -38);
    c.bezierCurveTo(-10, -48, 12, -46, 17, -38); c.bezierCurveTo(30, -44, 46, -38, 41, -20);
    c.quadraticCurveTo(34, -9, 25, -18); c.quadraticCurveTo(13, -6, 0, -17); c.quadraticCurveTo(-13, -8, -23, -18); c.quadraticCurveTo(-34, -9, -41, -22);
  });
}

function log(ctx, t) {
  line(ctx, t.deep, 11, [2, -10], [10, -29]);
  dot(ctx, 11, -30, 6.5, t.pale);
  rounded(ctx, -40, -17, 72, 40, 18, t.main);
  for (const [a, b, y] of [[-4, 14, -8], [-10, 2, 3], [4, 20, 12]]) line(ctx, t.deep, 3.6, [a, y], [b, y]);
  dot(ctx, 29, 3, 13, t.deep, 20); dot(ctx, 29, 3, 10.5, '#f2d3a0', 17);
  stroke(ctx, t.main, 3, (c) => c.ellipse(29, 3, 5.5, 10, 0, 0, 7)); dot(ctx, 29, 3, 2, t.main, 4);
  shape(ctx, CREAM, (c) => { c.moveTo(-40, -5); c.bezierCurveTo(-42, -27, -16, -26, -8, -18); c.quadraticCurveTo(-7, -9, -15, -11); c.quadraticCurveTo(-22, -1, -29, -7); c.quadraticCurveTo(-35, 1, -40, -5); });
  blob(ctx, [[-20, 21], [-2, 14], [8, 27], [-10, 31]], 4, COLOR.fir); dot(ctx, -4, 23, 4.6, '#e2574c');
}

function scarf(ctx, t) {
  const tail = (x, y, rot, long) => turned(ctx, x, y, rot, (c) => {
    for (const k of [-8, 0, 8]) line(c, CREAM, 4.6, [k, long - 2], [k, long + 6]);
    rounded(c, -13, -4, 26, long, 4, t.main);
    rounded(c, -13, long - 13, 26, 6, 0.1, CREAM); rounded(c, -13, long - 24, 26, 5, 0.1, t.pale);
  });
  tail(20, 4, -0.3, 32); tail(0, 5, 0.2, 35);
  // 목이 들어갈 고리. 뒤쪽 띠는 그늘지고 가운데는 뚫려 있다
  stroke(ctx, t.deep, 13, (c) => c.ellipse(0, -18, 31, 17, 0, Math.PI, 0));
  stroke(ctx, t.main, 18, (c) => c.ellipse(0, -17, 31, 18, 0, -0.1, Math.PI + 0.1));
  for (const a of [1.75, 2.2, 2.65]) { const x = Math.cos(a) * 31, y = -17 + Math.sin(a) * 18; line(ctx, CREAM, 4.6, [x + 1, y - 8], [x - 3, y + 8]); }
  blob(ctx, [[-1, -9], [23, -9], [25, 14], [1, 16]], 7, t.main);
  line(ctx, t.pale, 4, [6, -2], [7, 9]); line(ctx, t.pale, 4, [16, -2], [17, 8]);
}

// ---- 3층
function ribbon(ctx, t) {
  for (const d of [-1, 1]) {
    blob(ctx, [[0, 0], [d * 13, 6], [d * 31, 38], [d * 18, 35], [d * 11, 43]], 2, t.deep);
    shape(ctx, t.main, (c) => { c.moveTo(0, -5); c.bezierCurveTo(d * 12, -36, d * 44, -42, d * 43, -12); c.bezierCurveTo(d * 43, 16, d * 16, 14, 0, 3); });
    shape(ctx, t.deep, (c) => { c.moveTo(d * 11, -7); c.bezierCurveTo(d * 18, -23, d * 33, -27, d * 32, -11); c.bezierCurveTo(d * 32, 3, d * 20, 2, d * 11, -2); });
    stroke(ctx, CREAM, 3.4, (c) => { c.moveTo(d * 12, -21); c.bezierCurveTo(d * 24, -36, d * 40, -30, d * 38, -12); });
  }
  rounded(ctx, -11, -16, 22, 26, 8, t.main);
  line(ctx, t.pale, 4, [-3, -9], [-3, 3]);
}

function wreath(ctx, t) {
  for (let i = 0; i < 14; i++) turned(ctx, 0, 0, i * Math.PI / 7, (c) => { dot(c, 0, -30, 11, i % 2 ? t.main : t.deep); line(c, t.pale, 3, [-5, -33], [2, -36]); });
  stroke(ctx, t.main, 9, (c) => c.arc(0, 0, 27, 0, 7));
  for (const [a, color] of [[0.35, '#e2574c'], [2.75, '#ffc95f'], [3.9, '#e2574c'], [5.4, '#ffc95f']]) dot(ctx, Math.cos(a) * 28, Math.sin(a) * 28, 5.4, color);
  for (const d of [-1, 1]) { blob(ctx, [[0, 28], [d * 5, 30], [d * 13, 45], [d * 4, 43]], 1, '#96282f'); blob(ctx, [[0, 27], [d * 16, 16], [d * 19, 35]], 5, '#d0443d'); }
  dot(ctx, 0, 27, 6, '#e2574c');
}

function starOrnament(ctx, t) {
  star(ctx, 0, 3, 45, t.main, 0.54, 0.17);
  for (let i = 0; i < 5; i++) turned(ctx, 0, 3, i * Math.PI * 0.4, (c) => { blob(c, [[0, -38], [10, -13], [0, 0]], 1, t.pale); });
  dot(ctx, 0, 3, 11, CREAM); dot(ctx, 0, 3, 6.5, '#e2574c');
}

function giftbox(ctx, t) {
  rounded(ctx, -33, -8, 66, 48, 6, t.main);
  for (const [x, y] of [[-21, 8], [-22, 27], [21, 8], [22, 27]]) dot(ctx, x, y, 4, t.pale);
  rounded(ctx, -39, -20, 78, 18, 6, t.pale);
  line(ctx, t.deep, 3, [-33, -1], [33, -1]);
  rounded(ctx, -7, -20, 14, 60, 1, CREAM);
  for (const d of [-1, 1]) { blob(ctx, [[0, -20], [d * 9, -43], [d * 29, -39], [d * 24, -21]], 7, CREAM); blob(ctx, [[d * 6, -23], [d * 13, -34], [d * 21, -31], [d * 18, -24]], 3, '#dcc09a'); }
  rounded(ctx, -7, -30, 14, 13, 5, CREAM);
}

function teddy(ctx, t) {
  for (const d of [-1, 1]) {
    dot(ctx, d * 18, 33, 11, t.main); dot(ctx, d * 18, 34, 6, t.pale);
    line(ctx, t.main, 14, [d * 14, 13], [d * 30, 9]);
    dot(ctx, d * 21, -32, 11, t.main); dot(ctx, d * 21, -32, 5.8, t.pale);
  }
  dot(ctx, 0, 21, 21, t.main, 20); dot(ctx, 0, 25, 12, t.pale, 12);
  dot(ctx, 0, -15, 27, t.main, 22.5);
  dot(ctx, 0, -7, 13, t.pale, 10);
  dot(ctx, -12, -17, 3.8, '#36190f', 4.6); dot(ctx, 12, -17, 3.8, '#36190f', 4.6);
  dot(ctx, 0, -11, 5, '#36190f', 3.6);
  for (const d of [-1, 1]) blob(ctx, [[0, 9], [d * 14, 2], [d * 14, 17]], 3, '#d0443d');
  dot(ctx, 0, 9, 4.4, '#ffc95f');
}

function spool(ctx, t) {
  rounded(ctx, -20, -26, 40, 54, 7, t.main);
  for (const y of [-18, -8, 2, 12]) line(ctx, y % 4 ? t.pale : t.deep, 4, [-17, y + 4], [17, y - 1]);
  for (const y of [-42, 24]) { rounded(ctx, -33, y, 66, 18, 8, '#d69c64'); line(ctx, '#f2d3a0', 3.4, [-24, y + 6], [24, y + 6]); }
  stroke(ctx, t.main, 5, (c) => { c.moveTo(18, 10); c.bezierCurveTo(38, 8, 26, -14, 40, -14); });
  dot(ctx, 40, -14, 3.4, t.main);
}

export const PAINT_2 = { mitten, fir, skate, icicle, log, scarf, ribbon, wreath, star: starOrnament, giftbox, teddy, spool };
