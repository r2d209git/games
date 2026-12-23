// 나무 장난감 붓질 도구. 한 칸을 100×100, 가운데를 (0,0)으로 보고 그린다.
// Safari가 모르는 ctx.filter는 쓰지 않는다.
export const COLOR = {
  night: '#16243f', snow: '#f3f0e6', lamp: '#ffc25c', fir: '#2f6b4f', berry: '#c8413b',
  wood: '#8a5a3b', darkWood: '#4e3023', sky: '#7fb4d6', plum: '#7a5599', ink: '#2c1a1c',
};
const SPAN = 132;              // 칸 밖으로 삐져나오는 리본과 그림자까지 담는 폭
const TAU = Math.PI * 2;

export function newCanvas(size) {
  const c = document.createElement('canvas');
  c.width = c.height = Math.max(1, Math.ceil(size));
  return c;
}
/** paint(ctx)를 100단위 좌표로 그린 정사각 캔버스 */
export function layer(px, paint, scale = 1) {
  const c = newCanvas(px * SPAN / 100), ctx = c.getContext('2d');
  ctx.translate(c.width / 2, c.height / 2);
  ctx.scale(px * scale / 100, px * scale / 100);
  ctx.lineCap = ctx.lineJoin = 'round';
  paint(ctx);
  return c;
}
/** layer로 만든 캔버스를 100단위 좌표계 안의 (x,y)에 다시 얹는다 */
export function stamp(ctx, canvas, px, x = 0, y = 0, scale = 1, rot = 0) {
  const s = canvas.width * 100 / px;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  ctx.drawImage(canvas, -s / 2, -s / 2, s, s);
  ctx.restore();
}
function tint(src, color, into = newCanvas(src.width)) {
  const ctx = into.getContext('2d');
  ctx.globalCompositeOperation = 'copy';
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, into.width, into.height);
  return into;
}
/** 납작한 그림을 도톰한 나무 장난감으로: 그늘, 윗빛, 아랫변의 따뜻한 반사광, 짙은 테두리, 그림자 */
export function carve(px, paint, { line = COLOR.ink, scale = 1, width = 3, shadow = 0.42, dusk = '#32102c', warm = '#ffb45e' } = {}) {
  const flat = layer(px, paint, scale), u = px * scale / 100, n = flat.width;
  const body = newCanvas(n), b = body.getContext('2d'), scratch = newCanvas(n), s = scratch.getContext('2d');
  // 윤곽 안쪽 가장자리 띠. 밀린 자기 자신이 덮지 못한 곳에만 색이 남는다
  const edge = (mask, dx, dy, alpha) => {
    s.globalCompositeOperation = 'copy'; s.drawImage(mask, 0, 0);
    s.globalCompositeOperation = 'destination-out'; s.drawImage(flat, dx * u, dy * u);
    b.globalAlpha = alpha; b.drawImage(scratch, 0, 0);
  };
  b.drawImage(flat, 0, 0);
  b.globalCompositeOperation = 'source-atop';
  const wash = b.createLinearGradient(n * 0.3, n * 0.15, n * 0.68, n * 0.88);
  wash.addColorStop(0, 'rgba(255,240,208,.24)');
  wash.addColorStop(0.45, 'rgba(255,240,208,0)');
  wash.addColorStop(1, 'rgba(50,16,44,.22)');
  b.fillStyle = wash;
  b.fillRect(0, 0, n, n);
  const shade = tint(flat, dusk), lit = tint(flat, '#fff3d6');
  for (let k = 1; k <= 7; k++) edge(shade, -1.1 * k, -1.3 * k, 0.075);
  for (let k = 1; k <= 4; k++) edge(lit, 0.9 * k, 1.2 * k, 0.12);
  edge(tint(flat, warm, lit), -1.5, -2.1, 0.6);

  const out = newCanvas(n), o = out.getContext('2d'), dark = tint(flat, line, shade);
  const rim = newCanvas(n), r = rim.getContext('2d'), w = Math.max(1, width * u);
  for (let a = 0; a < 16; a++) r.drawImage(dark, Math.cos(a / 16 * TAU) * w, Math.sin(a / 16 * TAU) * w);
  if (shadow) { o.shadowColor = `rgba(12,6,14,${shadow})`; o.shadowBlur = 5 * u; o.shadowOffsetY = 4 * u; }
  o.drawImage(rim, 0, 0);
  o.shadowColor = 'transparent';
  o.drawImage(body, 0, 0);
  for (const c of [flat, body, scratch, shade, lit, rim]) c.width = c.height = 0; // iOS는 버린 캔버스도 한도에 셈하므로 바로 비운다
  return out;
}

// ---- 자주 쓰는 모양
export function dot(ctx, x, y, r, color, ry = r) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, TAU); ctx.fill();
}
export function rounded(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath(); ctx.fill();
}
/** 모서리를 둥글린 다각형 */
export function blob(ctx, points, r, color) {
  const last = points[points.length - 1], first = points[0];
  ctx.beginPath();
  ctx.moveTo((last[0] + first[0]) / 2, (last[1] + first[1]) / 2);
  points.forEach((p, i) => { const q = points[(i + 1) % points.length]; ctx.arcTo(p[0], p[1], q[0], q[1], r); });
  ctx.closePath();
  if (color) { ctx.fillStyle = color; ctx.fill(); }
}
export function stroke(ctx, color, width, trace) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath(); trace(ctx); ctx.stroke();
}
export const line = (ctx, color, width, ...pts) => stroke(ctx, color, width, (c) => pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))));
export function star(ctx, x, y, r, color, inner = 0.52, round = 0.16) {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * inner : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  blob(ctx, pts, r * round, color);
}
/** 리본 매듭 */
export function bow(ctx, x, y, s, color, dark) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  blob(ctx, [[-1, 1], [-9, 15], [-3, 14], [0, 18], [4, 3]], 1.5, dark);
  blob(ctx, [[1, 1], [9, 15], [3, 14], [0, 18], [-4, 3]], 1.5, dark);
  for (const d of [-1, 1]) {
    blob(ctx, [[0, 0], [d * 13, -11], [d * 19, -2], [d * 14, 8]], 4.5, color);
    blob(ctx, [[d * 5, -1], [d * 13, -5], [d * 13, 3]], 2, dark);
  }
  rounded(ctx, -4.5, -5, 9, 10, 3.5, color);
  ctx.restore();
}
/** 꼬마전구 하나. 켜진 빛무리까지 */
export function bulb(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2);
  g.addColorStop(0, 'rgba(255,214,120,.85)'); g.addColorStop(1, 'rgba(255,190,80,0)');
  dot(ctx, x, y, r * 2, g);
  dot(ctx, x, y, r + 2, COLOR.ink);
  dot(ctx, x, y, r, color);
  dot(ctx, x, y + r * 0.1, r * 0.55, '#fff6d2');
}
export const CREAM = '#fbf1d9';
/** trace가 그은 길을 닫아 칠한다 */
export function shape(ctx, color, trace) {
  ctx.fillStyle = color;
  ctx.beginPath(); trace(ctx); ctx.closePath(); ctx.fill();
}
/** trace 안쪽에만 무늬를 넣는다 */
export function inside(ctx, trace, paint) {
  ctx.save(); ctx.beginPath(); trace(ctx); ctx.closePath(); ctx.clip();
  paint(ctx);
  ctx.restore();
}
export function turned(ctx, x, y, rot, paint, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
  paint(ctx);
  ctx.restore();
}
export const glint = (ctx, width, trace) => stroke(ctx, 'rgba(255,244,214,.45)', width, trace);
