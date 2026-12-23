// 8층 눈보라 산장, 9층 산타의 썰매 출발장
import { COLOR, CREAM, dot, rounded, blob, stroke, line, star, shape, inside, turned, glint } from './paint.js';

// ---- 8층
function jam(ctx, t) {
  rounded(ctx, -31, -19, 62, 61, 15, t.main);
  glint(ctx, 6, (c) => { c.moveTo(-22, -4); c.lineTo(-22, 22); });
  rounded(ctx, -19, 0, 38, 28, 6, CREAM);
  shape(ctx, '#d0443d', (c) => { c.moveTo(0, 25); c.bezierCurveTo(-16, 14, -11, 4, 0, 8); c.bezierCurveTo(11, 4, 16, 14, 0, 25); });
  blob(ctx, [[-7, 8], [0, 3], [7, 8], [0, 11]], 1, '#429c69');
  shape(ctx, CREAM, (c) => { c.moveTo(-29, -38); c.quadraticCurveTo(0, -46, 29, -38); c.lineTo(39, -15); c.quadraticCurveTo(30, -8, 23, -15); c.quadraticCurveTo(12, -7, 0, -15); c.quadraticCurveTo(-12, -7, -23, -15); c.quadraticCurveTo(-30, -8, -39, -15); });
  for (const [x, y] of [[-20, -33], [0, -35], [20, -33], [-27, -18], [27, -18]]) dot(ctx, x, y, 3.6, '#e2574c');
  line(ctx, '#ffc95f', 5, [-31, -25], [31, -25]);
}

function cactus(ctx, t) {
  for (const [d, y, up] of [[-1, 4, -15], [1, -4, -22]]) stroke(ctx, t.main, 14, (c) => { c.moveTo(0, y); c.lineTo(d * 20, y); c.quadraticCurveTo(d * 30, y, d * 30, y - 10); c.lineTo(d * 30, up); });
  rounded(ctx, -14, -37, 28, 62, 13, t.main);
  for (const x of [-5, 5]) line(ctx, t.deep, 3, [x, -25], [x, 13]);
  for (const [x, y] of [[-30, -8], [30, -15], [0, -14], [0, 2]]) line(ctx, CREAM, 2.8, [x - 2.5, y], [x + 2.5, y]);
  for (let i = 0; i < 5; i++) turned(ctx, 3, -37, i * 1.257, (c) => dot(c, 0, -5.5, 4.4, '#f08aa4'));
  dot(ctx, 3, -37, 3.6, '#ffc95f');
  blob(ctx, [[-23, 17], [23, 17], [17, 43], [-17, 43]], 5, '#c8743f'); rounded(ctx, -27, 12, 54, 12, 5, '#e29a5c');
}

function cheese(ctx, t) {
  blob(ctx, [[-42, 6], [26, -30], [42, -11], [42, 5]], 5, t.pale);
  blob(ctx, [[-43, 3], [42, -4], [42, 33], [-43, 33]], 5, t.main);
  for (const [x, y, r] of [[-22, 19, 7.5], [4, 12, 5.5], [20, 21, 9]]) { dot(ctx, x, y, r, t.deep); dot(ctx, x + 1, y + 1.5, r - 2.4, '#d48f2c'); }
  dot(ctx, 21, -14, 7, t.main, 4.4); dot(ctx, -5, -6, 5, t.main, 3);
}

function snowman(ctx, t) {
  for (const d of [-1, 1]) line(ctx, COLOR.wood, 4.6, [d * 20, 12], [d * 38, -1]);
  dot(ctx, 0, 21, 27, t.main, 22); dot(ctx, -2, 19, 22, t.pale, 17);
  dot(ctx, 0, -11, 20, t.main); dot(ctx, -1, -12, 17, t.pale);
  stroke(ctx, '#4c86b8', 9, (c) => { c.moveTo(-17, 3); c.quadraticCurveTo(0, 12, 17, 3); }); line(ctx, '#4c86b8', 9, [10, 7], [14, 22]);
  dot(ctx, -7, -12, 3, '#173a63'); dot(ctx, 7, -12, 3, '#173a63'); dot(ctx, 0, -6, 3.6, '#ff9a4a');
  dot(ctx, -4, 21, 3, '#173a63'); dot(ctx, -4, 31, 3, '#173a63');
  shape(ctx, '#4c86b8', (c) => { c.moveTo(-20, -21); c.bezierCurveTo(-19, -44, 19, -44, 20, -21); });
  rounded(ctx, -23, -26, 46, 9, 4.5, CREAM); dot(ctx, 0, -40, 6, CREAM);
}

function pinecone(ctx, t) {
  line(ctx, COLOR.wood, 7, [0, -30], [4, -43]);
  for (const [x, y] of [[-27, -33], [-22, -42]]) line(ctx, '#429c69', 5.4, [0, -31], [x, y]);
  shape(ctx, '#6d3a20', (c) => { c.moveTo(0, -36); c.bezierCurveTo(24, -34, 34, -6, 28, 14); c.bezierCurveTo(24, 32, 10, 43, 0, 43); c.bezierCurveTo(-10, 43, -24, 32, -28, 14); c.bezierCurveTo(-34, -6, -24, -34, 0, -36); });
  // 아래에서 위로 겹치는 둥근 비늘
  const rows = [[33, [0], 9], [24, [-11, 11], 10], [13, [-20, 0, 20], 11], [1, [-24, -11, 11, 24], 11], [-11, [-20, 0, 20], 11], [-22, [-10, 10], 10], [-31, [0], 9]];
  for (const [y, xs, r] of rows) for (const x of xs) {
    dot(ctx, x, y + 1.5, r + 1, '#6d3a20', r * 0.9);
    dot(ctx, x, y, r - 1.4, t.main, r * 0.72);
    dot(ctx, x, y + r * 0.34, r * 0.42, t.pale, r * 0.24);
  }
}

function yarn(ctx, t) {
  for (const d of [-1, 1]) { line(ctx, '#d69c64', 5.4, [d * -14, 14], [d * 28, -38]); dot(ctx, d * 29, -39, 5.4, '#ffc95f'); }
  stroke(ctx, t.main, 6, (c) => { c.moveTo(8, 36); c.bezierCurveTo(28, 46, 28, 28, 42, 36); });
  const ball = (c) => c.arc(-2, 8, 32, 0, 7);
  shape(ctx, t.main, ball);
  inside(ctx, ball, (c) => {
    for (const k of [-22, -11, 0]) stroke(c, t.pale, 4, (p) => p.arc(-34 + k, -22 + k, 48, 0, 1.57));
    for (const k of [0, 11, 22]) stroke(c, t.deep, 4, (p) => p.arc(-40 - k, 48 + k, 48 + k * 0.4, -1.3, 0.1));
  });
}

// ---- 9층
function santahat(ctx, t) {
  // 끝이 오른쪽으로 접혀 늘어진 고깔
  const cap = (c) => { c.moveTo(-34, 20); c.bezierCurveTo(-32, -12, -22, -43, 3, -43); c.bezierCurveTo(25, -43, 41, -28, 42, -6); c.lineTo(31, -6); c.bezierCurveTo(28, -17, 21, -22, 12, -21); c.bezierCurveTo(12, -8, 14, 8, 18, 20); };
  shape(ctx, t.main, cap);
  inside(ctx, cap, (c) => stroke(c, t.deep, 5, (p) => { p.moveTo(13, -21); p.quadraticCurveTo(2, -27, -8, -22); }));
  glint(ctx, 6, (c) => { c.moveTo(-24, 4); c.quadraticCurveTo(-20, -16, -10, -28); });
  star(ctx, -7, -3, 9, '#ffc95f');
  rounded(ctx, -43, 15, 74, 25, 12.5, CREAM);
  for (const x of [-28, -12, 4, 19]) line(ctx, '#dcc6b4', 3, [x - 3, 25], [x + 3, 31]);
  dot(ctx, 35, -3, 10.5, CREAM);
}

function sack(ctx, t) {
  // 주둥이로 상자와 공이 삐죽 나온, 한쪽으로 불룩한 자루
  turned(ctx, -13, -29, -0.2, (c) => { rounded(c, -11, -12, 22, 26, 3, '#e2574c'); rounded(c, -3, -12, 6, 26, 1, CREAM); });
  dot(ctx, 12, -29, 13, '#86c3e6'); inside(ctx, (c) => c.arc(12, -29, 13, 0, 7), (c) => stroke(c, CREAM, 5, (p) => { p.moveTo(-4, -31); p.quadraticCurveTo(12, -24, 28, -33); }));
  const bag = (c) => { c.moveTo(-19, -15); c.bezierCurveTo(-30, 0, -45, 10, -41, 29); c.bezierCurveTo(-39, 41, -28, 43, 0, 43); c.bezierCurveTo(28, 43, 41, 41, 42, 27); c.bezierCurveTo(44, 9, 27, 0, 19, -15); };
  shape(ctx, t.main, bag);
  shape(ctx, t.main, (c) => { c.moveTo(-26, -24); c.quadraticCurveTo(-13, -17, 0, -22); c.quadraticCurveTo(13, -17, 26, -24); c.quadraticCurveTo(24, -14, 17, -8); c.lineTo(-17, -8); c.quadraticCurveTo(-24, -14, -26, -24); });
  for (const [x, to] of [[-9, -19], [10, 21]]) line(ctx, t.deep, 3.6, [x, -2], [to, 13]);
  star(ctx, 1, 22, 14, CREAM);
  line(ctx, '#ffc95f', 7, [-18, -8], [18, -8]);
  line(ctx, '#ffc95f', 4.5, [9, -7], [17, 5]); dot(ctx, 18, 7, 4, '#ffc95f');
}

function jingle(ctx, t) {
  // 1층의 종과 달리 아래가 막힌 공. 십자로 트인 틈과 가죽 끈이 썰매 방울의 표시다
  line(ctx, '#8f3a34', 15, [-39, -32], [39, -32]);
  for (const x of [-33, 33]) dot(ctx, x, -32, 3.4, '#ffe08d');
  rounded(ctx, -10, -42, 20, 22, 6, t.deep);
  dot(ctx, 0, 11, 33, t.main);
  inside(ctx, (c) => c.arc(0, 11, 33, 0, 7), (c) => {
    shape(c, t.pale, (p) => p.ellipse(-11, -8, 13, 7, -0.6, 0, 7));
    stroke(c, t.deep, 5, (p) => { p.moveTo(-36, 6); p.quadraticCurveTo(0, 17, 36, 6); });
    stroke(c, CREAM, 3, (p) => { p.moveTo(-36, 1); p.quadraticCurveTo(0, 12, 36, 1); });
  });
  line(ctx, t.line, 6, [0, 24], [0, 41]);
  stroke(ctx, t.line, 6, (c) => { c.moveTo(-17, 26); c.quadraticCurveTo(0, 33, 17, 26); });
  for (const d of [-1, 1]) dot(ctx, d * 17, 26, 5.4, t.line);
}

function letter(ctx, t) {
  turned(ctx, 0, 1, -0.1, (c) => {
    rounded(c, -43, -29, 86, 59, 6, t.main);
    line(c, t.deep, 4, [-38, 25], [-10, 2]); line(c, t.deep, 4, [38, 25], [10, 2]);
    blob(c, [[-43, -29], [43, -29], [0, 14]], 6, t.deep);
    blob(c, [[-39, -29], [39, -29], [0, 9]], 6, t.pale);
    dot(c, 0, 4, 12.5, '#96282f'); dot(c, 0, 3, 11, '#d0443d'); star(c, 0, 3, 7.5, CREAM);
  });
}

function dodam(ctx, t) {
  const fur = '#95552f', dark = '#5f3119', mint = '#8fdcc0';
  for (const d of [-1, 1]) {
    stroke(ctx, t.pale, 7, (c) => { c.moveTo(d * 10, -20); c.bezierCurveTo(d * 13, -31, d * 27, -28, d * 30, -43); });
    line(ctx, t.pale, 6, [d * 17, -29], [d * 14, -43]); line(ctx, t.pale, 6, [d * 27, -33], [d * 41, -34]);
    turned(ctx, d * 28, -11, d * 0.35, (c) => { dot(c, 0, 0, 14, fur, 8); dot(c, d, 1, 8, '#e0a07c', 4); });
  }
  rounded(ctx, -28, 27, 56, 16, 8, mint); for (const x of [-15, 0, 15]) line(ctx, '#3f9f86', 3.4, [x - 2, 38], [x + 2, 42]);
  shape(ctx, fur, (c) => { c.moveTo(0, -25); c.bezierCurveTo(22, -25, 27, -9, 24, 6); c.bezierCurveTo(22, 24, 16, 36, 0, 36); c.bezierCurveTo(-16, 36, -22, 24, -24, 6); c.bezierCurveTo(-27, -9, -22, -25, 0, -25); });
  dot(ctx, 0, 20, 19, CREAM, 14.5);
  star(ctx, 0, -13, 9, '#ffffff');
  for (const d of [-1, 1]) { dot(ctx, d * 13, 0, 4.6, '#1d0f0c', 5.6); dot(ctx, d * 13 - 1.4, -2, 1.6, '#ffffff'); }
  dot(ctx, 0, 14, 8, '#1d1414', 6); dot(ctx, -2.5, 12, 2, '#8d8184', 1.4);
  stroke(ctx, dark, 2.8, (c) => c.arc(0, 21, 5.5, 0.35, Math.PI - 0.35));
  line(ctx, dark, 2, [39, -34], [39, -27]); dot(ctx, 39, -23, 6.5, '#ffc95f'); line(ctx, '#7a4a10', 2.2, [39, -22], [39, -18]);
}

function sleigh(ctx, t) {
  // 왼쪽이 등받이, 오른쪽이 앞. 앞으로 크게 말린 금빛 날이 윤곽을 정한다
  stroke(ctx, '#ffc95f', 6.5, (c) => { c.moveTo(-41, 37); c.lineTo(22, 37); c.bezierCurveTo(45, 37, 48, 10, 34, 8); c.bezierCurveTo(26, 8, 27, 19, 34, 18); });
  for (const x of [-22, 11]) line(ctx, '#ffc95f', 6, [x, 20], [x, 36]);
  shape(ctx, '#d0443d', (c) => { c.moveTo(-25, 2); c.lineTo(-25, -13); c.quadraticCurveTo(-9, -21, 4, -10); c.lineTo(9, 5); });
  const body = (c) => { c.moveTo(-43, -32); c.bezierCurveTo(-36, -42, -24, -36, -24, -24); c.bezierCurveTo(-23, -5, -10, -1, 5, -3); c.bezierCurveTo(19, -5, 18, -23, 31, -25); c.bezierCurveTo(42, -26, 43, -12, 35, -9); c.bezierCurveTo(33, 11, 23, 25, 5, 25); c.lineTo(-17, 25); c.bezierCurveTo(-37, 25, -38, -6, -43, -32); };
  shape(ctx, t.main, body);
  inside(ctx, body, (c) => stroke(c, t.deep, 8, (p) => { p.moveTo(-36, 20); p.quadraticCurveTo(-4, 30, 28, 14); }));
  stroke(ctx, CREAM, 5, (c) => { c.moveTo(-39, -33); c.bezierCurveTo(-28, -38, -27, -26, -26, -20); c.bezierCurveTo(-22, -1, -8, 2, 6, 0); c.bezierCurveTo(22, -3, 20, -20, 32, -21); });
  star(ctx, -7, 13, 8.5, '#ffc95f');
}

export const PAINT_5 = { jam, cactus, cheese, snowman, pinecone, yarn, santahat, sack, jingle, letter, dodam, sleigh };
