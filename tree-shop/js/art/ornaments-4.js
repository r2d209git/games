// 6층 등불 골목, 7층 오로라 언덕
import { COLOR, CREAM, dot, rounded, blob, stroke, line, star, shape, inside, turned } from './paint.js';

// ---- 6층
function lantern(ctx, t) {
  stroke(ctx, COLOR.wood, 4, (c) => c.arc(0, -39, 5, 0, 7));
  line(ctx, '#ffc95f', 5, [0, 33], [0, 43]); dot(ctx, 0, 37, 4.6, '#ffc95f');
  dot(ctx, 0, -1, 40, t.main, 30);
  dot(ctx, 0, 1, 25, '#f0653f', 27); dot(ctx, 0, 3, 13, '#ffb35c', 22);
  for (const r of [14, 28]) stroke(ctx, t.deep, 3, (c) => c.ellipse(0, -1, r, 29, 0, 0, 7));
  rounded(ctx, -17, -36, 34, 11, 4, '#7d5138'); rounded(ctx, -15, 24, 30, 10, 4, '#7d5138');
  star(ctx, 0, 0, 10, CREAM);
}

function holly(ctx, t) {
  const leaf = (rot, color) => turned(ctx, 0, 21, rot, (c) => {
    const side = [[0, -2], [13, -9], [10, -19], [20, -28], [12, -36], [15, -47], [0, -62]];
    blob(c, [...side, ...side.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 1.6, color);
    line(c, t.pale, 3.2, [0, -8], [0, -52]);
    for (const [y, x] of [[-20, 8], [-34, 9]]) line(c, t.pale, 2.4, [-x, y - 6], [0, y], [x, y - 6]);
  });
  leaf(-0.86, t.main); leaf(0.86, t.main);
  for (const [x, y] of [[-10, 22], [10, 22], [0, 35]]) { dot(ctx, x, y, 10, '#96282f'); dot(ctx, x, y - 0.8, 8.4, '#e2574c'); dot(ctx, x - 3, y - 4, 2.4, '#ffc6b0'); }
}

function candle(ctx, t) {
  const flame = (k, color) => shape(ctx, color, (c) => { c.moveTo(0, -19 - 27 * k); c.bezierCurveTo(5 * k, -19 - 14 * k, 11 * k, -22, 0, -18); c.bezierCurveTo(-11 * k, -22, -5 * k, -19 - 14 * k, 0, -19 - 27 * k); });
  flame(1.05, '#ff8a3c'); flame(0.55, '#fff0b0');
  rounded(ctx, -12, -14, 24, 44, 5, t.main);
  shape(ctx, CREAM, (c) => { c.moveTo(-14, -9); c.quadraticCurveTo(0, -20, 14, -9); c.lineTo(13, 4); c.quadraticCurveTo(8, 11, 5, 1); c.quadraticCurveTo(0, -4, -3, 3); c.quadraticCurveTo(-5, 18, -10, 10); });
  line(ctx, t.line, 3, [0, -14], [0, -20]);
  stroke(ctx, t.deep, 6, (c) => c.arc(31, 27, 8, 0, 7));
  shape(ctx, t.deep, (c) => { c.moveTo(-35, 24); c.lineTo(35, 24); c.bezierCurveTo(32, 45, -32, 45, -35, 24); });
  dot(ctx, 0, 24, 35, t.pale, 7); rounded(ctx, -12, 12, 24, 14, 4, t.main);
}

function moon(ctx, t) {
  const crescent = (c) => { c.moveTo(13, -42); c.bezierCurveTo(-57, -44, -57, 44, 13, 42); c.quadraticCurveTo(24, 41, 31, 33); c.bezierCurveTo(-12, 32, -12, -30, 26, -32); c.quadraticCurveTo(22, -40, 13, -42); };
  shape(ctx, t.main, crescent);
  inside(ctx, crescent, (c) => { stroke(c, t.pale, 7, (p) => p.arc(0, 0, 36, 2, 4.2)); for (const [x, y, r] of [[-22, 12, 5], [-19, -14, 3.6], [-7, 28, 4]]) dot(c, x, y, r, t.deep); });
  line(ctx, '#ffc95f', 3, [22, -27], [22, -10]);
  star(ctx, 22, -1, 13, '#ffc95f');
}

function acorn(ctx, t) {
  line(ctx, COLOR.darkWood, 8, [0, -30], [5, -42]);
  shape(ctx, t.main, (c) => { c.moveTo(-28, -8); c.bezierCurveTo(-30, 22, -10, 32, -4, 41); c.quadraticCurveTo(0, 46, 4, 41); c.bezierCurveTo(10, 32, 30, 22, 28, -8); });
  stroke(ctx, t.pale, 7, (c) => { c.moveTo(-15, 4); c.quadraticCurveTo(-13, 15, -7, 21); });
  const cap = (c) => { c.moveTo(-37, -6); c.bezierCurveTo(-38, -40, 38, -40, 37, -6); c.quadraticCurveTo(0, 8, -37, -6); };
  shape(ctx, t.deep, cap);
  inside(ctx, cap, (c) => { for (let y = -30, r = 0; y < 2; y += 9, r++) for (let x = -36 + (r % 2) * 7; x < 40; x += 14) stroke(c, '#c78247', 3, (p) => p.arc(x, y, 6.5, 0.2, 2.9)); });
}

function umbrella(ctx, t) {
  stroke(ctx, '#d69c64', 7, (c) => { c.moveTo(0, -30); c.lineTo(0, 31); c.bezierCurveTo(0, 46, 20, 46, 20, 31); });
  line(ctx, '#ffc95f', 6, [0, -33], [0, -42]);
  const dome = (c) => { c.moveTo(-43, 7); c.bezierCurveTo(-42, -48, 42, -48, 43, 7); c.quadraticCurveTo(29, -5, 15, 7); c.quadraticCurveTo(0, -5, -15, 7); c.quadraticCurveTo(-29, -5, -43, 7); };
  shape(ctx, t.main, dome);
  inside(ctx, dome, (c) => {
    for (const d of [-1, 1]) shape(c, t.pale, (p) => { p.moveTo(0, -36); p.bezierCurveTo(d * 26, -32, d * 43, -16, d * 44, 10); p.lineTo(d * 15, 10); p.bezierCurveTo(d * 15, -16, d * 8, -28, 0, -36); });
    for (const [x, y] of [[0, -20], [0, -5]]) dot(c, x, y, 3, CREAM);
  });
}

// ---- 7층
function tent(ctx, t) {
  line(ctx, '#d69c64', 5, [-8, -42], [3, -27]); line(ctx, '#d69c64', 5, [8, -42], [-3, -27]);
  blob(ctx, [[0, -38], [43, 35], [-43, 35]], 5, t.main);
  blob(ctx, [[-22, 2], [-15, -10], [-23, 35], [-39, 35]], 1, CREAM); blob(ctx, [[22, 2], [15, -10], [23, 35], [39, 35]], 1, CREAM);
  blob(ctx, [[0, -13], [15, 36], [-15, 36]], 2, '#4a1119');
  blob(ctx, [[0, 3], [10, 36], [-10, 36]], 2, COLOR.lamp);
  blob(ctx, [[0, -13], [-15, 36], [-22, 36]], 1, t.pale); blob(ctx, [[0, -13], [15, 36], [22, 36]], 1, t.pale);
  line(ctx, '#d69c64', 5, [-40, 37], [40, 37]);
}

function leaf(ctx, t) {
  turned(ctx, 0, 0, 0.72, (c) => {
    const body = (p) => { p.moveTo(0, -46); p.bezierCurveTo(17, -34, 29, -12, 25, 8); p.bezierCurveTo(22, 24, 9, 29, 0, 31); p.bezierCurveTo(-9, 29, -22, 24, -25, 8); p.bezierCurveTo(-29, -12, -17, -34, 0, -46); };
    line(c, t.deep, 7, [0, 22], [0, 45]);
    shape(c, t.main, body);
    inside(c, body, (p) => { p.fillStyle = 'rgba(158,216,162,.45)'; p.fillRect(-40, -50, 40, 90); });
    line(c, CREAM, 3.6, [0, -34], [0, 28]);
    for (const [y, x] of [[-14, 14], [0, 18], [14, 16]]) line(c, CREAM, 3, [-x, y - 10], [0, y], [x, y - 10]);
  });
}

function compass(ctx, t) {
  stroke(ctx, t.deep, 5, (c) => c.arc(0, -39, 5.5, 0, 7)); rounded(ctx, -7, -36, 14, 10, 3, t.deep);
  dot(ctx, 0, 6, 36, t.main); dot(ctx, 0, 6, 28, t.deep); dot(ctx, 0, 6, 26, CREAM);
  for (let i = 0; i < 4; i++) turned(ctx, 0, 6, i * Math.PI / 2, (c) => line(c, t.deep, 3.4, [0, -22], [0, -18]));
  turned(ctx, 0, 6, 0.6, (c) => { blob(c, [[-7, 0], [0, -23], [7, 0]], 1, '#d0443d'); blob(c, [[-7, 0], [0, 23], [7, 0]], 1, '#4c86b8'); });
  dot(ctx, 0, 6, 4.2, t.main);
}

function crystal(ctx, t) {
  const spire = (x, y, rot, w, h) => turned(ctx, x, y, rot, (c) => {
    blob(c, [[-w, 0], [-w, -h + w], [0, -h - w * 0.4], [w, -h + w], [w, 0]], 1.5, t.deep);
    blob(c, [[-w + 1.5, 0], [-w + 1.5, -h + w], [0, -h - w * 0.2], [w * 0.35, -h + w * 1.1], [w * 0.35, 0]], 1, t.main);
    blob(c, [[-w + 2, -2], [-w + 2, -h + w], [-1, -h], [-w * 0.35, -h + w * 1.2], [-w * 0.35, -2]], 1, t.pale);
  });
  spire(-14, 30, -0.55, 9.5, 41); spire(15, 30, 0.55, 9.5, 37); spire(0, 32, 0, 13.5, 66);
  shape(ctx, CREAM, (c) => { c.moveTo(-36, 40); c.bezierCurveTo(-36, 22, -18, 24, -14, 28); c.bezierCurveTo(-6, 18, 10, 19, 14, 27); c.bezierCurveTo(24, 22, 37, 26, 36, 40); c.quadraticCurveTo(0, 46, -36, 40); });
}

function owlet(ctx, t) {
  for (const d of [-1, 1]) { blob(ctx, [[d * 6, -30], [d * 29, -43], [d * 32, -16]], 3, t.main); dot(ctx, d * 10, 40, 7, '#ffb03c', 4.5); }
  shape(ctx, t.main, (c) => { c.moveTo(0, -34); c.bezierCurveTo(48, -34, 42, 40, 0, 40); c.bezierCurveTo(-42, 40, -48, -34, 0, -34); });
  dot(ctx, 0, 22, 19, t.pale, 16);
  for (const [x, y] of [[-8, 18], [8, 18], [0, 26]]) stroke(ctx, t.deep, 3, (c) => c.arc(x, y - 3, 4.5, 0.3, 2.84));
  for (const d of [-1, 1]) {
    shape(ctx, t.deep, (c) => { c.moveTo(d * 32, -4); c.bezierCurveTo(d * 42, 14, d * 32, 30, d * 21, 31); c.quadraticCurveTo(d * 28, 12, d * 32, -4); });
    dot(ctx, d * 13, -11, 14, CREAM); dot(ctx, d * 11.5, -10, 7, '#36190f'); dot(ctx, d * 11.5 - 2, -13, 2.3, '#ffffff');
  }
  blob(ctx, [[-5.5, -5], [5.5, -5], [0, 6]], 1.5, '#ffb03c');
}

function gem(ctx, t) {
  blob(ctx, [[-25, -31], [25, -31], [43, -9], [0, 41], [-43, -9]], 3, t.main);
  blob(ctx, [[-24, -29], [-13, -9], [-39, -9]], 1, t.pale); blob(ctx, [[24, -29], [13, -9], [39, -9]], 1, '#a884c6');
  blob(ctx, [[-22, -30], [22, -30], [13, -10], [-13, -10]], 1, '#b795d3');
  blob(ctx, [[-14, -7], [14, -7], [0, 38]], 1, '#a884c6'); blob(ctx, [[17, -7], [39, -7], [3, 35]], 1, t.deep);
  line(ctx, t.line, 2.4, [-40, -8.5], [40, -8.5]);
  line(ctx, CREAM, 3.6, [-18, -25], [-4, -25]);
}

export const PAINT_4 = { lantern, holly, candle, moon, acorn, umbrella, tent, leaf, compass, crystal, owlet, gem };
