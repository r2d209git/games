// 도구와 보상 그림. pieces.js의 iconOf가 나무 장난감처럼 깎아 준다.
import { COLOR, dot, rounded, blob, stroke, line, star } from './paint.js';

const CREAM = '#fbf1d9';

function tongs(ctx) {
  ctx.save(); ctx.rotate(0.42);
  dot(ctx, 0, 27, 13, '#86c3e6'); rounded(ctx, -4, 9, 8, 8, 2, COLOR.lamp);
  for (const d of [-1, 1]) {
    line(ctx, d < 0 ? '#d3965c' : '#b87a4b', 11, [0, -36], [d * 21, -4], [d * 17, 24]);
    line(ctx, COLOR.berry, 11, [d * 19, 12], [d * 16, 29]);
  }
  dot(ctx, 0, -36, 11, COLOR.lamp); dot(ctx, 0, -36, 4, '#8a5a3b');
  ctx.restore();
}
function mitten(ctx, color, dark) {
  blob(ctx, [[-15, -4], [-12, -30], [12, -30], [15, -4], [13, 14], [-13, 14]], 10, color);
  line(ctx, color, 11, [12, 2], [21, -9]);
  rounded(ctx, -16, 9, 32, 12, 5, CREAM);
  line(ctx, dark, 3, [-8, -10], [-3, -15], [3, -10], [8, -15]);
}
function hands(ctx) {
  ctx.save(); ctx.translate(-20, 7); ctx.rotate(-0.18); ctx.scale(-1.05, 1.05); mitten(ctx, '#d0443d', CREAM); ctx.restore();
  ctx.save(); ctx.translate(20, 7); ctx.rotate(0.18); ctx.scale(1.05, 1.05); mitten(ctx, '#3f9464', CREAM); ctx.restore();
  stroke(ctx, COLOR.lamp, 5, (c) => { c.moveTo(-19, -34); c.quadraticCurveTo(0, -46, 19, -34); });
  for (const d of [-1, 1]) blob(ctx, [[d * 26, -28], [d * 13, -29], [d * 23, -41]], 1.5, COLOR.lamp);
}
function shake(ctx) {
  ctx.save(); ctx.rotate(-0.2);
  dot(ctx, -19, -20, 12, '#d0443d'); star(ctx, 17, -24, 15, COLOR.lamp); dot(ctx, -1, -9, 10, '#86c3e6');
  blob(ctx, [[-35, 0], [35, 0], [27, 35], [-27, 35]], 7, '#b87a4b');
  rounded(ctx, -38, -3, 76, 11, 5, '#d69c64');
  line(ctx, '#8a5a3b', 3, [-24, 20], [24, 20]);
  ctx.restore();
  for (const d of [-1, 1]) stroke(ctx, CREAM, 5, (c) => c.arc(0, 4, 43, d > 0 ? -0.45 : Math.PI - 0.1, d > 0 ? 0.1 : Math.PI + 0.45));
}
function prize(ctx) {
  star(ctx, 0, 3, 43, '#f5b440', 0.55, 0.2);
  star(ctx, 0, 3, 27, '#ffd67c', 0.55, 0.2);
}
function warmth(ctx) {
  stroke(ctx, '#c8413b', 9, (c) => c.arc(25, 13, 12, -1.5, 1.5));
  blob(ctx, [[-31, -8], [25, -8], [21, 38], [-27, 38]], 9, '#d0443d');
  dot(ctx, -3, -8, 28, CREAM, 8); dot(ctx, -3, -7, 22, '#7b452c', 5);
  dot(ctx, -10, -9, 6.5, '#fffaf0', 4.5); dot(ctx, 4, -7, 6, '#fffaf0', 4);
  blob(ctx, [[-3, 29], [-16, 14], [-10, 6], [-3, 12], [4, 6], [10, 14]], 4, COLOR.lamp);
  for (const x of [-13, 6]) stroke(ctx, CREAM, 5, (c) => { c.moveTo(x, -20); c.bezierCurveTo(x - 8, -27, x + 8, -33, x, -41); });
}
const PAINT = { tongs, hands, shake, star: prize, warmth };
export const ICONS = Object.keys(PAINT);
export const paintIcon = (ctx, what) => PAINT[what](ctx);
