// 손님이 함께 쓰는 얼굴·옷 붓과, 9층의 두 손님 도담이와 산타. 그리는 칸은 customers.js와 같은 -50~50.
import { C, path, oval, box, blob, solid, line } from './scene-kit.js';

const TAU = Math.PI * 2;
const INK = C.ink;
const COAT = '#a8324a', FUR = '#f4ead6', MITT = '#3f8a5f', GOLD = '#f0b849', BEARD = '#f7f3ea', SKIN = '#eab892';
const HIDE = '#6e4130', MINT = '#8fdcc2', CREAM = '#f3e2c4', HORN = '#d9b98a';

export const starShape = (x, y, R, inner = 0.5) => path((p) => {
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, r = i % 2 ? R * inner : R; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
  p.closePath();
});
/** 썰매 방울. 매단 고리가 원점 */
export function jingle(ctx, r) {
  line(ctx, '#a8742c', r * 0.3, (c) => c.arc(0, r * 0.15, r * 0.3, Math.PI, TAU));
  solid(ctx, oval(0, r * 1.2, r), GOLD, { d: r * 0.2 });
  line(ctx, '#8a5a24', r * 0.26, (c) => { c.moveTo(-r * 0.62, r * 1.36); c.lineTo(r * 0.62, r * 1.36); c.moveTo(0, r * 1.36); c.lineTo(0, r * 1.8); });
}

// ── 얼굴 ──
export function eyes(ctx, { gap, y, r = 3.4 }, mood, blink) {
  for (const s of [-1, 1]) {
    const x = s * gap;
    if (mood === 'happy') {
      line(ctx, INK, 2.4, (c) => c.arc(x, y + 1.5, r * 1.05, Math.PI * 1.08, Math.PI * 1.92));
      continue;
    }
    if (blink) { line(ctx, INK, 2.2, (c) => { c.moveTo(x - r, y); c.lineTo(x + r, y); }); continue; }
    ctx.fillStyle = INK;
    ctx.fill(oval(x, y, r, r * 1.18));
    ctx.fillStyle = '#fff6e2';
    ctx.fill(oval(x - r * 0.3, y - r * 0.45, r * 0.34));
    if (mood === 'sad') line(ctx, INK, 1.8, (c) => { c.moveTo(x + s * (r + 1.6), y - r - 1.6); c.lineTo(x - s * (r - 0.6), y - r - 4.6); });
  }
}
export function mouth(ctx, x, y, mood, wide = 4.6) {
  if (mood === 'happy') {
    const open = path((p) => { p.moveTo(x - wide, y); p.quadraticCurveTo(x, y + 1.6, x + wide, y); p.quadraticCurveTo(x + wide * 0.7, y + 7.5, x, y + 7.5); p.quadraticCurveTo(x - wide * 0.7, y + 7.5, x - wide, y); p.closePath(); });
    ctx.fillStyle = '#6d2430'; ctx.fill(open);
    ctx.save(); ctx.clip(open); ctx.fillStyle = '#e88374'; ctx.fill(oval(x, y + 7.6, wide * 0.7, 3)); ctx.restore();
  } else if (mood === 'sad') line(ctx, INK, 1.9, (c) => c.arc(x, y + 5.4, wide * 0.72, Math.PI * 1.15, Math.PI * 1.85));
  else line(ctx, INK, 1.8, (c) => { c.moveTo(x - wide * 0.8, y + 0.4); c.quadraticCurveTo(x - wide * 0.4, y + 3.2, x, y + 0.6); c.quadraticCurveTo(x + wide * 0.4, y + 3.2, x + wide * 0.8, y + 0.4); });
}
export function cheeks(ctx, gap, y, mood, color = '#e4705f') {
  ctx.save();
  ctx.globalAlpha *= mood === 'happy' ? 0.62 : mood === 'sad' ? 0.16 : 0.34;
  ctx.fillStyle = color;
  for (const s of [-1, 1]) ctx.fill(oval(s * gap, y, 4.6, 3.1));
  ctx.restore();
}
export function tear(ctx, x, y, t) {
  const f = (t * 0.55) % 1;
  ctx.save();
  ctx.globalAlpha *= f < 0.75 ? 1 : (1 - f) * 4;
  ctx.fillStyle = '#9fd3ee';
  ctx.fill(path((p) => { const Y = y + f * 9; p.moveTo(x, Y - 4); p.quadraticCurveTo(x + 3.4, Y + 1, x, Y + 2.6); p.quadraticCurveTo(x - 3.4, Y + 1, x, Y - 4); }));
  ctx.restore();
}

// ── 옷 ──
export const shoulders = (w, top = 22) => path((p) => {
  p.moveTo(-w, 49); p.bezierCurveTo(-w, top + 6, -w * 0.62, top, 0, top); p.bezierCurveTo(w * 0.62, top, w, top + 6, w, 49);
  p.quadraticCurveTo(0, 52, -w, 49); p.closePath();
});
export function scarf(ctx, color, stripe, { w = 20, y = 23, h = 10, tail = 1 } = {}) {
  const hang = blob([tail * 7, y + 1], [tail * 17, y + 2], [tail * 18, y + 21], [tail * 9, y + 23]);
  solid(ctx, hang, color, { d: 1.4 });
  if (stripe) { ctx.save(); ctx.clip(hang); for (const k of [11, 17]) line(ctx, stripe, 2.8, (c) => { c.moveTo(tail * 2, y + k); c.lineTo(tail * 24, y + k + 1); }); ctx.restore(); }
  const wrap = path((p) => { p.moveTo(-w, y - 2); p.quadraticCurveTo(0, y + 7, w, y - 2); p.quadraticCurveTo(w + 4, y + h * 0.5, w - 2, y + h - 1); p.quadraticCurveTo(0, y + h + 7, -w + 2, y + h - 1); p.quadraticCurveTo(-w - 4, y + h * 0.5, -w, y - 2); p.closePath(); });
  solid(ctx, wrap, color, { d: 1.6 });
  if (!stripe) return;
  ctx.save(); ctx.clip(wrap);
  for (let x = -w + 5; x < w; x += 10) line(ctx, stripe, 3, (c) => { c.moveTo(x - 1, y - 3); c.lineTo(x + 1.5, y + h + 8); });
  ctx.restore();
}
export function pompom(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; ctx.fill(oval(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.48)); }
  solid(ctx, oval(x, y, r * 0.82), color, { d: 1, rim: 0.5, shade: 0.14 });
}
export function beanie(ctx, { x = 0, y, w, h, color, band, pom, rot = 0 }) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const dome = path((p) => { p.moveTo(-w, 0); p.bezierCurveTo(-w, -h * 1.15, w, -h * 1.15, w, 0); p.closePath(); });
  solid(ctx, dome, color, { d: 1.7 });
  ctx.save(); ctx.clip(dome); for (const k of [-0.5, 0, 0.5]) line(ctx, 'rgba(43,22,30,.16)', 1.4, (c) => { c.moveTo(k * w * 1.3, 0); c.quadraticCurveTo(k * w * 1.1, -h * 0.6, 0, -h); }); ctx.restore();
  if (pom) pompom(ctx, 0, -h * 0.92, w * 0.32, pom);
  solid(ctx, box(-w - 2, -4, w * 2 + 4, 8, 4), band, { d: 1.2 });
  ctx.restore();
}
export const pair = (ctx, draw) => { for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1); draw(s); ctx.restore(); } };

// ── 도담이: 짙은 밤색 썰매 사슴. 이마의 흰 별, 까만 코, 민트 목도리, 한쪽 뿔의 금방울 ──
function antler(ctx) { // 넓적하고 끝이 둥근 뿔
  line(ctx, '#a98556', 8.4, (c) => hornLines(c)); line(ctx, HORN, 5.8, (c) => hornLines(c));
  line(ctx, 'rgba(255,240,208,.6)', 1.6, (c) => { c.moveTo(9.6, -28); c.quadraticCurveTo(12.5, -38, 22.5, -41.5); });
}
function hornLines(c) {
  c.moveTo(10, -24); c.quadraticCurveTo(13, -37, 26, -41); c.quadraticCurveTo(33, -43, 35, -51);
  c.moveTo(14.5, -35); c.quadraticCurveTo(12, -44, 15.5, -51); c.moveTo(24, -40.5); c.quadraticCurveTo(23, -47, 25.5, -53);
}
function dodam(ctx, m) {
  const glad = m.mood === 'happy';
  pair(ctx, () => antler(ctx));
  ctx.save(); ctx.translate(-27, -38); ctx.rotate(m.wave * (glad ? 0.42 : 0.1)); jingle(ctx, 5.6); ctx.restore();
  pair(ctx, () => { // 옆으로 뻗은 도톰한 귀
    ctx.translate(21, -15); ctx.rotate(m.droop * 0.8 - (glad ? 0.3 : 0.06));
    solid(ctx, blob([-5, -5], [9, -12], [25, -7], [21, 5], [6, 8], [-5, 5]), HIDE, { d: 1.8 }); ctx.fillStyle = '#e9b9a0'; ctx.fill(blob([2, -3], [10, -7], [19, -4], [12, 3]));
  });
  solid(ctx, shoulders(34, 19), HIDE, { d: 2.4 });
  ctx.save(); ctx.clip(shoulders(34, 19)); // 썰매 끈
  for (const s of [-1, 1]) { line(ctx, C.berry, 6, (c) => { c.moveTo(s * 34, 27); c.quadraticCurveTo(s * 24, 41, s * 8, 52); }); ctx.fillStyle = GOLD; for (const [x, y] of [[29.5, 33], [23, 40.5]]) ctx.fill(oval(s * x, y, 1.7)); }
  ctx.restore();
  solid(ctx, blob([-25, -20], [-10, -31], [10, -31], [25, -20], [28, -2], [20, 15], [11, 27], [-11, 27], [-20, 15], [-28, -2]), HIDE, { d: 2.6, rim: 0.5 });
  solid(ctx, blob([-9, -28], [-6, -36], [0, -32], [4, -38], [9, -28], [0, -24]), '#8a563c', { d: 1.2 }); // 앞머리
  solid(ctx, starShape(0, -15.5, 7.4, 0.52), '#fdf6e6', { d: 0.8, shade: 0.12, rim: 0.2 });
  solid(ctx, blob([-13, 3], [0, -1], [13, 3], [18, 14], [11, 25], [-11, 25], [-18, 14]), CREAM, { d: 1.6, shade: 0.18 });
  pair(ctx, () => { ctx.fillStyle = 'rgba(243,226,196,.28)'; ctx.fill(oval(12.5, -4.4, 7.4, 8)); });
  eyes(ctx, { gap: 12.5, y: -4, r: 4.3 }, m.mood, m.blink); cheeks(ctx, 20.5, 6.5, m.mood, '#f08a72');
  solid(ctx, blob([-7.4, 4], [0, 2], [7.4, 4], [5, 10], [0, 12], [-5, 10]), '#1c1517', { d: 1, rim: 0.2 }); ctx.fillStyle = 'rgba(255,250,240,.8)'; ctx.fill(oval(-2.4, 5.6, 2, 1.1, -0.3));
  mouth(ctx, 0, 14.4, m.mood, 5);
  scarf(ctx, MINT, '#f6fbf4', { w: 21, y: 25, h: 10 });
}

// ── 산타: 베리색 긴 외투, 금빛 별 단추, 초록 벙어리장갑, 눈썹까지 이어진 구름 같은 수염 ──
const cloud = (x, y, rx, ry, n, puff) => path((p) => {
  const dot = (i) => { const a = (i / n) * TAU - Math.PI / 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; };
  p.moveTo(...dot(0));
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU - Math.PI / 2; p.quadraticCurveTo(x + Math.cos(a) * (rx + puff), y + Math.sin(a) * (ry + puff), ...dot(i + 1)); }
  p.closePath();
});
const SOFT = { d: 1.8, shade: 0.13, rim: 0.3 };
function santaHat(ctx, sway) { // 끝이 옆으로 늘어지고 방울 대신 금빛 별이 달렸다
  const cone = path((p) => { p.moveTo(-23, -17); p.bezierCurveTo(-23, -38, -8, -50, 8, -48); p.bezierCurveTo(24, -46, 34, -36, 35, -22 + sway); p.bezierCurveTo(30, -29, 25, -31, 21, -30); p.quadraticCurveTo(24, -24, 23, -17); p.closePath(); });
  solid(ctx, cone, COAT, { d: 2.2 }); line(ctx, 'rgba(60,12,30,.3)', 1.8, (c) => { c.moveTo(20, -30); c.quadraticCurveTo(13, -36, 4, -36); c.moveTo(-14, -26); c.quadraticCurveTo(-11, -36, -3, -41); });
  solid(ctx, starShape(35, -18 + sway, 7.6, 0.54), '#ffcf6b', { d: 1.2 });
  solid(ctx, blob([-28, -21], [-17, -28], [0, -29.5], [17, -28], [28, -21], [26, -13], [13, -17], [0, -18.5], [-13, -17], [-26, -13]), FUR, SOFT);
}
/** 머리와 수염. 9층 배경에 선 산타도 이것을 쓴다 */
export function santaHead(ctx, m) {
  const glad = m.mood === 'happy';
  solid(ctx, cloud(0, 7, 28, 24, 13, 7), BEARD, { ...SOFT, d: 2.2 });
  solid(ctx, blob([-19, -18], [0, -23], [19, -18], [20, -2], [11, 9], [-11, 9], [-20, -2]), SKIN, { d: 1.6, shade: 0.16 });
  eyes(ctx, { gap: 9.4, y: -4.4, r: 3.4 }, glad ? 'happy' : m.mood === 'sad' ? 'wait' : m.mood, m.blink); cheeks(ctx, 14.5, 2.4, m.mood === 'sad' ? 'wait' : m.mood, '#e0604f');
  if (glad) mouth(ctx, 0, 11.4, 'happy', 6);
  pair(ctx, () => { // 콧수염
    solid(ctx, blob([-1, 5], [8, 4.4], [16, 8], [22, 6 - m.droop * -5], [18, 14 + m.droop * 3], [8, glad ? 12.6 : 15], [-1, 10.6]), '#fffdf6', { d: 1.3, shade: 0.12, rim: 0.2 });
    solid(ctx, blob([16, -12], [23, -14], [26, -4], [22, 5], [17.5, 0]), BEARD, { d: 1.2, shade: 0.1, rim: 0.2 }); // 귀밑 수염이 눈썹까지
    ctx.save(); ctx.translate(10.4, -11.4 - (glad ? 1.6 : 0)); ctx.rotate(m.droop * 0.42 - 0.08); solid(ctx, blob([-6, 1.6], [-4, -3], [3, -4], [9, -1.6], [8, 2.6], [1, 1.4]), '#fffdf6', { d: 0.9, shade: 0.14, rim: 0.2 }); ctx.restore();
  });
  solid(ctx, oval(0, 3.4, 5.4, 4.6), '#dc8a70', { d: 1.2, shade: 0.16 });
  if (m.mood === 'sad') line(ctx, INK, 1.9, (c) => c.arc(0, 20.4, 3.8, Math.PI * 1.15, Math.PI * 1.85));
  santaHat(ctx, m.droop * 4 + m.wave * (glad ? 1.6 : 0.5));
}
/** 팔 하나. 어깨가 원점, 아래로 뻗는다 */
export function santaArm(ctx, long = 20) {
  solid(ctx, blob([-8, -5], [7, -6], [9.5, long], [-9, long]), COAT, { d: 1.8 });
  solid(ctx, blob([-6.4, long + 4], [6, long + 4], [8.4, long + 13], [3, long + 21], [-5, long + 20], [-8, long + 12]), MITT, { d: 1.5 }); solid(ctx, oval(-8.4, long + 9, 3.6, 5.6, 0.5), MITT, { d: 1.1 });
  solid(ctx, box(-10.4, long - 3, 21, 8.4, 4), FUR, { d: 1.2, shade: 0.14 });
}
function santa(ctx, m) {
  const glad = m.mood === 'happy';
  if (glad) { ctx.save(); ctx.translate(37, 30); ctx.rotate(Math.PI + 0.12 + m.wave * 0.15); santaArm(ctx, 13); ctx.restore(); } // 손 흔들기
  solid(ctx, shoulders(43, 14), COAT, { d: 2.8 });
  solid(ctx, starShape(0, 42.5, 5.4, 0.54), '#ffcf6b', { d: 0.9 });
  santaHead(ctx, m);
  const arms = m.mood === 'sad' ? [[-31, 26, -0.95], [31, 26, 0.95]] : glad ? [[-33, 25, -0.5]] : [[-34, 24, -0.42], [34, 24, 0.42]];
  for (const [x, y, rot] of arms) { ctx.save(); ctx.translate(x, y); ctx.scale(x < 0 ? -1 : 1, 1); ctx.rotate(x < 0 ? -rot : rot); santaArm(ctx, 6); ctx.restore(); }
}
// 뿔 끝과 흔드는 손까지 손님 칸(-50~50) 안에 들도록 바닥을 붙인 채 조금 줄인다
const fitted = (draw, k) => (ctx, m) => { ctx.save(); ctx.translate(0, 50 * (1 - k)); ctx.scale(k, k); draw(ctx, m); ctx.restore(); };
export const LATE_FIGURES = { dodam: fitted(dodam, 0.87), santa: fitted(santa, 0.88) };
