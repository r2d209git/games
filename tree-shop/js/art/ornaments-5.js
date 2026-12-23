// 8층 눈보라 산장, 9층 별빛 전망대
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
function rocket(ctx, t) {
  shape(ctx, '#ff8a3c', (c) => { c.moveTo(-10, 25); c.quadraticCurveTo(-9, 37, 0, 45); c.quadraticCurveTo(9, 37, 10, 25); }); shape(ctx, '#ffe08d', (c) => { c.moveTo(-5, 25); c.quadraticCurveTo(-4, 32, 0, 37); c.quadraticCurveTo(4, 32, 5, 25); });
  for (const d of [-1, 1]) shape(ctx, t.deep, (c) => { c.moveTo(d * 13, 1); c.bezierCurveTo(d * 32, 7, d * 33, 21, d * 31, 34); c.quadraticCurveTo(d * 21, 24, d * 11, 25); });
  const hull = (c) => { c.moveTo(0, -45); c.bezierCurveTo(24, -27, 24, 4, 14, 27); c.lineTo(-14, 27); c.bezierCurveTo(-24, 4, -24, -27, 0, -45); };
  shape(ctx, CREAM, hull);
  inside(ctx, hull, (c) => { c.fillStyle = t.main; c.fillRect(-30, -50, 60, 27); c.fillRect(-30, 9, 60, 22); });
  dot(ctx, 0, -7, 10.5, t.deep); dot(ctx, 0, -7, 7.5, '#86c3e6'); dot(ctx, -2.4, -9.5, 2.4, '#ffffff');
}

function planet(ctx, t) {
  const ring = (a, b) => turned(ctx, 0, 0, -0.38, (c) => { stroke(c, '#ffc95f', 8, (p) => p.ellipse(0, 0, 41, 12, 0, a, b)); stroke(c, CREAM, 3, (p) => p.ellipse(0, 0, 41, 12, 0, a, b)); });
  ring(Math.PI, Math.PI * 2);
  dot(ctx, 0, 0, 27, t.main);
  inside(ctx, (c) => c.arc(0, 0, 27, 0, 7), (c) => turned(c, 0, 0, -0.38, (p) => { line(p, t.pale, 6, [-30, -14], [30, -14]); line(p, t.deep, 6, [-30, 17], [30, 17]); dot(p, -7, -3, 4, t.deep); }));
  ring(0.02, Math.PI - 0.02);
}

function sun(ctx, t) {
  for (let i = 0; i < 10; i++) turned(ctx, 0, 0, i * Math.PI / 5, (c) => blob(c, [[-9, -25], [0, i % 2 ? -41 : -46], [9, -25]], 2, i % 2 ? '#f58a3a' : t.main));
  dot(ctx, 0, 0, 28, t.deep); dot(ctx, 0, 0, 25.5, t.main); dot(ctx, 0, 0, 17, t.pale);
  stroke(ctx, t.deep, 4, (c) => { for (let a = 0; a < 11; a += 0.3) c.lineTo(Math.cos(a) * (1.5 + a), Math.sin(a) * (1.5 + a)); });
}

function comet(ctx, t) {
  shape(ctx, t.deep, (c) => { c.moveTo(43, -43); c.quadraticCurveTo(14, -34, -30, -5); c.lineTo(6, 30); c.quadraticCurveTo(17, 2, 24, -7); c.quadraticCurveTo(22, -14, 43, -43); });
  shape(ctx, t.main, (c) => { c.moveTo(36, -36); c.quadraticCurveTo(4, -22, -22, 2); c.lineTo(0, 24); c.quadraticCurveTo(9, 2, 17, -9); });
  shape(ctx, t.pale, (c) => { c.moveTo(24, -26); c.quadraticCurveTo(2, -10, -15, 8); c.lineTo(-7, 16); c.quadraticCurveTo(6, -4, 24, -26); });
  star(ctx, -13, 15, 29, CREAM, 0.6, 0.18); star(ctx, -13, 15, 17, t.main, 0.6, 0.18);
}

function telescope(ctx, t) {
  for (const x of [-22, 0, 22]) line(ctx, x ? t.deep : '#6d3a20', 7, [0, 8], [x, 41]);
  turned(ctx, 0, -8, -0.5, (c) => {
    rounded(c, -42, -7, 24, 14, 4, t.deep);
    rounded(c, -24, -10, 32, 20, 3, t.main); rounded(c, 4, -14, 32, 28, 4, t.main);
    rounded(c, 0, -14.5, 8, 29, 3, '#ffc95f'); rounded(c, 32, -17, 10, 34, 4, '#ffc95f'); rounded(c, -27, -11, 7, 22, 3, '#ffc95f');
    line(c, t.pale, 4, [12, -7], [26, -7]);
  });
  dot(ctx, 0, 8, 7.5, '#ffc95f');
}

function nebula(ctx, t) {
  const arm = (color, w, from) => { for (const d of [0, Math.PI]) turned(ctx, 0, 0, d - 0.3, (c) => stroke(c, color, w, (p) => { for (let a = from; a <= 3.5; a += 0.12) p.lineTo(Math.cos(a) * (6 + a * 8.6), Math.sin(a) * (6 + a * 8.6) * 0.86); })); };
  arm(t.main, 17, 0.2); arm(t.pale, 6, 0.9);
  dot(ctx, 0, 0, 15, t.main); dot(ctx, 0, 0, 10.5, '#f3b6d3'); dot(ctx, 0, 0, 5.4, CREAM);
  for (const [x, y] of [[24, 6], [-24, -6], [4, 29], [-4, -29]]) dot(ctx, x, y, 2.8, '#ffe08d');
}

export const PAINT_5 = { jam, cactus, cheese, snowman, pinecone, yarn, rocket, planet, sun, comet, telescope, nebula };
