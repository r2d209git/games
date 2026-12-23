// 마을의 큰 트리. 트리 좌표는 y=0이 꼭대기, 화면 y = 트리 y - scroll. scroll은 scrollFor로 구한다.
import { C, clamp, lerp, smooth, random, mix, rgba, layer, glow, canvasOf, scaleOf, traceBox, path, oval, box, poly, blob, solid, line, snowfall } from './scene-kit.js';
import { FLOORS, floorOf } from '../floors.js';
import { LOOKS, paintClimb, drawClimbLife, paintFog, drawFogEdge, drawOrbit } from './climb.js';

const TOTAL = 40;
const CROWN = 236;        // 꼭대기부터 첫 가지까지: 노치·상단 바 자리 + 큰 별
const FOOT = 360;         // 마지막 가지부터 바닥까지: 마을 자리
const GROUND = 238;       // 마지막 가지에서 땅까지
const STAR_Y = 146;
const VILLAGE_TOP = 210;  // 땅에서 지붕 꼭대기까지 넉넉히
const TRUNK = 0.1;        // 줄기 반폭 / 트리 폭
const EDGE = 30;          // 화면 끝에서 전구까지
const COLORS = ['#ffc25c', '#e8604f', '#7fc4e6', '#8fce8a', '#f0a0b4'];
const PER_BOUGH = [1, 2, 3, 3, 4, 4, 4, 4, 5]; // 위에서부터 가지마다 달린 전구. 그 아래는 모두 5

const boughCache = new Map();
function boughs(total) { // 위에서 아래로 [개수, 가장 위 전구의 번호]
  if (boughCache.has(total)) return boughCache.get(total);
  const list = [];
  for (let left = total, r = 0; left > 0; r++) { const count = Math.min(left, PER_BOUGH[r] ?? 5); left -= count; list.push({ count, first: left + 1 }); }
  boughCache.set(total, list);
  return list;
}
function shape(w, total) {
  const W = Math.min(w, 640), rows = boughs(total);
  return { W, cx: w / 2, rows, pitch: Math.round(clamp(W * 0.27, 100, 146)) };
}
function boughAt(s, r) {
  const k = ((r + 1) / s.rows.length) ** 0.85;
  return { y: CROWN + r * s.pitch, half: lerp(36, s.W / 2 - EDGE, k), sag: lerp(5, 20, k), tilt: (r % 2 ? 1 : -1) * lerp(2, 7, k) };
}
const onBough = (b, u) => b.y + b.sag * (1 - u * u) + b.tilt * u;

export function treeHeight(w, total = TOTAL) { const s = shape(w, total); return CROWN + (s.rows.length - 1) * s.pitch + FOOT; }
export function bulbAt(n, w, total = TOTAL) {
  const s = shape(w, total), r = s.rows.findIndex((q) => n >= q.first), { count, first } = s.rows[Math.max(0, r)];
  const b = boughAt(s, Math.max(0, r)), spread = count === 2 ? 0.62 : 1;
  const u = count === 1 ? 0 : (((n - first) / (count - 1)) * 2 - 1) * spread;
  return { x: s.cx + u * b.half, y: onBough(b, u) };
}
// n번 전구가 화면 가운데쯤 오는 scroll. 화면이 트리보다 길면 음수가 되어 땅이 화면 바닥에 붙는다.
export function scrollFor(n, w, h, total = TOTAL) {
  const end = treeHeight(w, total) - h;
  return end <= 0 ? end : clamp(bulbAt(clamp(n, 1, total), w, total).y - h * 0.52, 0, end);
}

// ── 층 ──
const rowOf = (s, n) => s.rows.findIndex((q) => n >= q.first);
/** 층이 차지하는 트리 좌표의 위아래 끝. 1층은 마을까지, 9층은 꼭대기까지. 위층의 bottom은 아래층의 top과 같다 */
export function floorBand(id, w, total = TOTAL) {
  const s = shape(w, total), edge = (f) => { const r = rowOf(s, f.to); return boughAt(s, r).y - s.pitch * 0.62; };
  const at = clamp(Math.floor(id) || 1, 1, FLOORS.length);
  return { top: at === FLOORS.length ? 0 : edge(FLOORS[at - 1]), bottom: at === 1 ? treeHeight(w, total) : edge(FLOORS[at - 2]) };
}
const bandsOf = (w, total) => FLOORS.map((f) => ({ id: f.id, ...floorBand(f.id, w, total) }));
const lookAt = (s, r, total) => LOOKS[(floorOf(clamp(s.rows[r].first, 1, total)) ?? FLOORS[0]).id - 1];

// ── 트리 ──
function boughPath(b, cx, rise, seed) {
  const r = random(seed), out = b.half + 24, tufts = Math.max(5, Math.round(out / 13)) * 2 + 1;
  return path((p) => {
    p.moveTo(cx - 10, b.y - rise);
    p.quadraticCurveTo(cx - out * 0.45, b.y - rise * 0.36, cx - out, onBough(b, -1) - 8);
    for (let i = 0; i < tufts; i++) {
      const u0 = (i / tufts) * 2 - 1, u1 = ((i + 1) / tufts) * 2 - 1, mid = (u0 + u1) / 2;
      const drop = 13 + r() * 8;
      p.quadraticCurveTo(cx + u0 * out, onBough(b, u0) + drop * 0.7, cx + mid * out + (mid < 0 ? -3 : 3), onBough(b, mid) + drop);
      p.quadraticCurveTo(cx + mid * out + (u1 - mid) * out * 0.4, onBough(b, mid) + 5, cx + u1 * out, onBough(b, u1) - (i === tufts - 1 ? 8 : -2));
    }
    p.quadraticCurveTo(cx + out * 0.45, b.y - rise * 0.36, cx + 10, b.y - rise); p.closePath();
  });
}
function paintBough(g, s, r, look) {
  const b = boughAt(s, r), rise = s.pitch * (r ? 1.5 : 0.75), cx = s.cx, form = boughPath(b, cx, rise, r + 3), rnd = random(r * 31 + 1), out = b.half + 24;
  g.save(); g.shadowColor = 'rgba(8,16,26,.55)'; g.shadowBlur = 16; g.shadowOffsetY = 9; g.fillStyle = look.leaf[1]; g.fill(form); g.restore();
  g.save(); g.clip(form);
  const fill = g.createLinearGradient(0, b.y - rise, 0, b.y + 34); look.leaf.forEach((color, i) => fill.addColorStop([0, 0.55, 1][i], color));
  g.fillStyle = fill; g.fillRect(cx - out - 20, b.y - rise, out * 2 + 40, rise + 60);
  for (let i = 0; i < out * 1.5; i++) { // 바늘잎 결
    const u = rnd() * 2 - 1, v = rnd() ** 0.6, x = cx + u * out * lerp(0.3, 1, v), y = lerp(b.y - rise * 0.6, onBough(b, u) + 14, v), len = 7 + rnd() * 8;
    line(g, rnd() < 0.5 ? rgba(look.needle, 0.26) : 'rgba(10,24,32,.28)', 1.5, (c) => { c.moveTo(x, y); c.quadraticCurveTo(x + u * len * 0.6, y + len * 0.4, x + u * len, y + len); });
  }
  if (look.snow > 0.6) for (let i = 0; i < out * look.snow * 0.34; i++) { // 눈이 많은 층은 잎 사이에도 소복하다
    const u = rnd() * 1.8 - 0.9, v = 0.25 + rnd() * 0.6, x = cx + u * out * lerp(0.4, 1, v), y = lerp(b.y - rise * 0.5, onBough(b, u), v), L = (5 + rnd() * 9) * look.snow;
    g.fillStyle = rgba(look.white, 0.75); g.fill(oval(x, y, L, L * 0.4, u * 0.5));
  }
  g.restore();
  for (const side of [-1, 1]) solid(g, snowOn(b, cx, rise, side, look.snow), look.white, { d: 1.4, shade: 0.14, rim: 0.3 });
}
// 가지 윗선을 따라 끝에서 안쪽으로 얇아지며 이어지는 눈
function snowOn(b, cx, rise, side, much) {
  const out = b.half + 24, N = 14, tip = onBough(b, side) - 8, upper = [], lower = [];
  const at = (q) => { const k = 1 - q; return [cx + side * (k * k * 10 + 2 * k * q * out * 0.45 + q * q * out), k * k * (b.y - rise) + 2 * k * q * (b.y - rise * 0.36) + q * q * tip]; };
  for (let i = 0; i <= N; i++) {
    const [x, y] = at(lerp(1, 0.8 - 0.46 * much, i / N)), thin = Math.sqrt(1 - i / N), fat = (3 + 11 * much) * (0.5 + 0.5 * Math.abs(Math.sin(i * 0.95)));
    upper.push([x + side * 2, y - 4 * thin]); lower.unshift([x - side * fat * 0.5 * thin, y + fat * thin]);
  }
  return blob([cx + side * (out + 5), tip + 3], ...upper, ...lower);
}
// 전구 사이마다 그 층의 장식을 하나씩 건다
function paintCharms(g, s, r, look) {
  const b = boughAt(s, r), { count } = s.rows[r], size = clamp(s.W * 0.033, 11, 15), spread = count === 2 ? 0.62 : 1;
  const spots = count === 1 ? [-0.6, 0.6] : Array.from({ length: count - 1 }, (_, i) => (((i + 0.5) / (count - 1)) * 2 - 1) * spread);
  spots.forEach((u, i) => { const x = s.cx + u * b.half, y = onBough(b, u) + 1; line(g, 'rgba(20,24,34,.6)', 1.4, (c) => { c.moveTo(x, y - 9); c.lineTo(x, y); }); g.save(); g.translate(x, y); g.scale(size / 14, size / 14); look.charms[(i + r) % look.charms.length](g); g.restore(); });
}
function paintTree(g, s, total) {
  const last = boughAt(s, s.rows.length - 1), ground = last.y + GROUND, tw = s.W * TRUNK;
  solid(g, path((p) => { p.moveTo(s.cx - tw * 0.8, last.y); p.lineTo(s.cx + tw * 0.8, last.y); p.quadraticCurveTo(s.cx + tw * 0.9, ground - 20, s.cx + tw * 1.7, ground + 12); p.lineTo(s.cx - tw * 1.7, ground + 12); p.quadraticCurveTo(s.cx - tw * 0.9, ground - 20, s.cx - tw * 0.8, last.y); }), '#5d3b2a', { d: 4 });
  for (let r = s.rows.length - 1; r >= 0; r--) paintBough(g, s, r, lookAt(s, r, total));
  s.rows.forEach((_, r) => { // 전구를 꿴 줄
    const b = boughAt(s, r), look = lookAt(s, r, total);
    line(g, look.cord, look.cordWidth, (c) => { for (let i = 0; i <= 24; i++) { const u = (i / 12 - 1) * 1.08; c.lineTo(s.cx + u * b.half, onBough(b, u) - 11 + Math.abs(Math.sin(i * 1.3)) * 2); } });
    paintCharms(g, s, r, look);
  });
}

// ── 트리 아래 마을 ──
const ROOFS = ['#a5463e', '#3e6b78', '#7a5488', '#b27a3a', '#4b7a5c'];
const WALLS = ['#d9b48a', '#c99a74', '#b9b3a4', '#d6a98c', '#a9b7b8'];
function village(w, ground, trunk) {
  const r = random(12), list = [], size = clamp(w * 0.24, 78, 124), cx = w / 2;
  for (const side of [-1, 1]) for (let d = trunk + size * 0.56, i = 0; d - size * 0.5 < cx; i++) {
    const s = size * (0.9 + r() * 0.18), k = list.length;
    list.push({ x: cx + side * d, y: ground + 6 + r() * 8, s, tall: i % 2 ? 1.02 : 0.78 + r() * 0.12, roof: ROOFS[k % 5], wall: WALLS[(k * 2 + 1) % 5], shop: (i + (side > 0 ? 1 : 0)) % 2 === 0, sign: k % 4, d });
    d += size * 1.14;
  }
  return list.sort((a, b) => a.d - b.d);
}
const snowmen = (w, ground) => {
  const cx = w / 2, list = [{ x: cx - Math.min(w * 0.2, 130), s: 62 }, { x: cx + Math.min(w * 0.27, 180), s: 50 }];
  for (let d = 420; d < cx; d += 300) list.push({ x: cx - d, s: 56 }, { x: cx + d - 60, s: 60 });
  return list.map((q, i) => ({ ...q, y: ground + 78 + (i % 2) * 14, look: i % 3 }));
};
function panes(q) {
  const { x, y, s } = q, H = s * q.tall;
  if (q.shop) return [{ x: x - s * 0.36, y: y - s * 0.4, w: s * 0.4, h: s * 0.28 }, { x: x + s * 0.14, y: y - s * 0.4, w: s * 0.2, h: s * 0.38, door: true }];
  const upper = H > s * 0.9 ? [{ x: x - s * 0.1, y: y - H - s * 0.1, w: s * 0.2, h: s * 0.19 }] : [];
  return [{ x: x - s * 0.33, y: y - H * 0.62, w: s * 0.2, h: s * 0.22 }, { x: x + s * 0.13, y: y - H * 0.62, w: s * 0.2, h: s * 0.22 }, ...upper];
}
const SIGNS = [
  (g, x, y, r) => { solid(g, blob([x - r, y], [x - r * 0.4, y - r * 0.9], [x + r * 0.6, y - r * 0.8], [x + r, y + r * 0.2], [x, y + r * 0.7]), '#d79a55', { d: 0.8 }); },
  (g, x, y, r) => { solid(g, oval(x, y, r * 0.75), C.berry, { d: 0.8 }); g.fillStyle = '#d9b36a'; g.fillRect(x - 2, y - r, 4, 4); },
  (g, x, y, r) => { solid(g, box(x - r * 0.7, y - r * 0.6, r * 1.4, r * 1.3, 2), '#4f86a0', { d: 0.8 }); g.fillStyle = '#f3e4c6'; g.fillRect(x - 1.5, y - r * 0.6, 3, r * 1.3); },
  (g, x, y, r) => { solid(g, poly([x, y - r], [x + r * 0.8, y + r * 0.7], [x - r * 0.8, y + r * 0.7]), '#4b7a5c', { d: 0.8 }); },
];
function paintHouse(g, q) {
  const { x, y, s } = q, H = s * q.tall, top = y - H;
  solid(g, box(x + s * 0.2, top - s * 0.42, s * 0.14, s * 0.34, 2), '#7a4a3a', { d: 1.2 }); solid(g, box(x + s * 0.18, top - s * 0.46, s * 0.18, s * 0.08, 3), '#dfe8ec', { d: 1 });
  solid(g, box(x - s * 0.42, top - 4, s * 0.84, H + 8, 4), mix(q.wall, '#33466a', 0.42), { d: 2.4, rim: 0.2 });
  solid(g, poly([x - s * 0.36, top], [x, top - s * 0.36], [x + s * 0.36, top]), mix(q.wall, '#33466a', 0.42), { d: 1.5, rim: 0.1 });
  const roof = path((p) => { p.moveTo(x - s * 0.56, top + s * 0.08); p.lineTo(x, top - s * 0.46); p.lineTo(x + s * 0.56, top + s * 0.08); p.lineTo(x + s * 0.44, top + s * 0.13); p.lineTo(x, top - s * 0.29); p.lineTo(x - s * 0.44, top + s * 0.13); p.closePath(); });
  solid(g, roof, mix(q.roof, C.night, 0.25), { d: 1.6 });
  solid(g, blob([x - s * 0.62, top + s * 0.07], [x - s * 0.3, top - s * 0.22], [x, top - s * 0.56], [x + s * 0.3, top - s * 0.22], [x + s * 0.62, top + s * 0.07], [x + s * 0.4, top - s * 0.05], [x, top - s * 0.38], [x - s * 0.4, top - s * 0.05]), '#dfe8ec', { d: 1.6, shade: 0.12 });
  for (const v of panes(q)) { g.fillStyle = '#1d2b45'; g.fill(box(v.x, v.y, v.w, v.h, 3)); line(g, '#5d3b2a', 2.4, (c) => { traceBox(c, v.x, v.y, v.w, v.h, 3); if (!v.door) { c.moveTo(v.x + v.w / 2, v.y); c.lineTo(v.x + v.w / 2, v.y + v.h); } }); }
  if (q.shop) {
    const aw = s * 0.88, ay = y - s * 0.52, n = 7; for (let i = 0; i < n; i++) { const X = x - aw / 2 + (aw * i) / n; solid(g, box(X, ay, aw / n, s * 0.13, [0, 0, 6, 6]), i % 2 ? '#d8cfbd' : mix(q.roof, C.night, 0.12), { d: 0.8, rim: 0.2 }); }
    solid(g, oval(x, y - H - s * 0.08, s * 0.12), '#c9a97c', { d: 1 }); SIGNS[q.sign](g, x, y - H - s * 0.08, s * 0.075);
  } else solid(g, box(x - s * 0.08, y - s * 0.3, s * 0.17, s * 0.3, [6, 6, 0, 0]), '#7a4a3a', { d: 1.2 });
}
function paintGround(g, w, ground, height) {
  const fill = g.createLinearGradient(0, ground - 10, 0, height); fill.addColorStop(0, '#8fa7bf'); fill.addColorStop(1, '#c3d0da'); g.fillStyle = fill;
  g.beginPath(); g.moveTo(0, height + 10); for (let x = 0; x <= w + 16; x += 16) g.lineTo(x, ground - 8 + Math.sin(x / 74) * 6); g.lineTo(w + 16, height + 10); g.fill();
}
function paintFront(g, w, ground, height) {
  g.fillStyle = 'rgba(240,244,243,.55)'; g.beginPath(); g.moveTo(0, height + 10); for (let x = 0; x <= w + 16; x += 16) g.lineTo(x, ground + 50 + Math.sin(x / 110 + 1) * 9); g.lineTo(w + 16, height + 10); g.fill();
}
function drawSnowman(ctx, q, i, on, t) {
  const { x, y, s } = q, size = s * 2.6, sprite = layer(ctx, `snowman${i}`, `${q.look}|${on}`, size, size, (g) => { g.translate(size / 2, size * 0.7); paintSnowman(g, q, on); });
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.8 + x) * 0.03 * on);
  ctx.drawImage(sprite, -size / 2, -size * 0.7, size, size); ctx.restore();
}
function paintSnowman(ctx, { s, look }, on) {
  const body = mix('#9fb2c6', '#fbf3e2', on), deep = 1 - on;
  ctx.fillStyle = 'rgba(40,60,90,.22)'; ctx.fill(oval(3, 1, s * 0.4, s * 0.09));
  line(ctx, '#5d3b2a', 2.4, (c) => { c.moveTo(-s * 0.2, -s * 0.42); c.lineTo(-s * 0.46, -s * (0.44 + 0.2 * on)); c.moveTo(s * 0.2, -s * 0.42); c.lineTo(s * 0.44, -s * 0.44); });
  solid(ctx, oval(0, -s * 0.26, s * 0.31, s * 0.28), body); solid(ctx, oval(0, -s * 0.7, s * 0.22), body, { d: 1.6 });
  const wool = mix(ROOFS[look], C.night, deep * 0.35);
  solid(ctx, box(-s * 0.2, -s * 0.56, s * 0.4, s * 0.1, 4), wool, { d: 1 }); solid(ctx, box(s * 0.05, -s * 0.52, s * 0.11, s * 0.24, 3), wool, { d: 1 });
  solid(ctx, path((p) => { p.moveTo(-s * 0.2, -s * 0.82); p.quadraticCurveTo(-s * 0.1, -s * 1.12, s * 0.06, -s * 1.1); p.quadraticCurveTo(s * 0.2, -s, s * 0.2, -s * 0.82); p.closePath(); }), wool, { d: 1.2 });
  ctx.fillStyle = C.ink; for (const k of [-1, 1]) ctx.fill(oval(k * s * 0.08, -s * 0.73, s * 0.025));
  ctx.fillStyle = '#e08a3c'; ctx.fill(poly([0, -s * 0.7], [s * 0.17, -s * 0.655], [0, -s * 0.64]));
  if (on > 0.4) line(ctx, C.ink, 1.5, (c) => c.arc(0, -s * 0.64, s * 0.075, 0.3, Math.PI - 0.3));
  const lx = s * 0.44, ly = -s * 0.33; line(ctx, C.ink, 1.3, (c) => { c.moveTo(lx, -s * 0.44); c.lineTo(lx, ly - 5); });
  solid(ctx, box(lx - 5, ly - 5, 10, 13, 3), mix('#3b4a63', '#ffd98c', on), { d: 0.8 });
  glow(ctx, lx, ly, s * 0.8, '#b8682c', on * 0.5);
}

// ── 전구 ──
const bulbForm = (r) => path((p) => { p.moveTo(-r * 0.36, -r * 0.86); p.bezierCurveTo(-r * 1.25, -r * 0.45, -r * 1.08, r * 1.02, 0, r * 1.12); p.bezierCurveTo(r * 1.08, r * 1.02, r * 1.25, -r * 0.45, r * 0.36, -r * 0.86); p.closePath(); });
function drawBulb(ctx, n, x, y, r, state, t) {
  const color = colorOf(n), breath = (Math.sin(t * 2.6) + 1) / 2;
  const on = state === 'lit' ? 1 : state === 'now' ? 0.35 + breath * 0.55 : 0;
  if (state === 'lit') glow(ctx, x, y, r * 1.9, color, 0.16 + Math.sin(t * 1.4 + n * 1.7) * 0.14); // 큰 번짐은 층에 구워져 있다
  if (state === 'now') { glow(ctx, x, y, r * (3.4 + breath * 1.6), C.lamp, 0.35 + breath * 0.5); line(ctx, rgba(C.snow, 0.55 + breath * 0.45), 2.4, (c) => c.arc(x, y + 1, r * (1.42 + breath * 0.14), 0, Math.PI * 2)); }
  if (state === 'now') { ctx.save(); ctx.translate(x, y); ctx.scale(1 + breath * 0.07, 1 + breath * 0.07); paintBulb(ctx, n, r, color, on); ctx.restore(); return; }
  ctx.drawImage(bulbSprite(ctx, n, r, color, on), x - r * 1.5, y - r * 1.5, r * 3, r * 3);
}
const sprites = new Map();
function bulbSprite(ctx, n, r, color, on) { // 켜진 것과 꺼진 것은 한 번만 그려 둔다
  const scale = scaleOf(ctx), size = `${r}|${scale}`, key = `${n}|${on}`;
  if (sprites.get('size') !== size) { sprites.clear(); sprites.set('size', size); }
  if (!sprites.has(key)) { const c = canvasOf(r * 3 * scale, r * 3 * scale), g = c.getContext('2d'); g.scale(c.width / (r * 3), c.height / (r * 3)); g.translate(r * 1.5, r * 1.5); paintBulb(g, n, r, color, on); sprites.set(key, c); }
  return sprites.get(key);
}
function paintBulb(ctx, n, r, color, on) {
  solid(ctx, box(-r * 0.42, -r * 1.24, r * 0.84, r * 0.46, 2.5), on ? '#b98a45' : '#55606a', { d: 1 });
  solid(ctx, bulbForm(r), mix(mix(color, '#3a4c62', 0.7), color, on), { d: 1.7, rim: 0.2 + on * 0.35, shade: 0.26 });
  if (on) { ctx.fillStyle = rgba('#fff3d0', 0.5 * on); ctx.fill(oval(0, r * 0.12, r * 0.66, r * 0.7)); }
  ctx.fillStyle = on > 0.3 ? C.ink : '#c5d0da'; ctx.font = `700 ${Math.round(r * 0.86)}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, r * 0.16);
}
const starForm = (R) => path((p) => { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? R * 0.52 : R; p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } p.closePath(); });
function drawStar(ctx, x, y, R, on, t) {
  glow(ctx, x, y, R * 1.8, C.lamp, on * (0.12 + Math.sin(t * 1.6) * 0.1)); // 큰 번짐은 트리 층에 구워져 있다
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; const base = mix('#7c7566', '#ffcf6b', on), form = starForm(R);
  line(ctx, base, R * 0.24, (c) => { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? R * 0.52 : R; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); });
  solid(ctx, form, base, { d: 2.6 });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; ctx.fillStyle = `rgba(255,246,214,${0.14 + on * 0.24})`; ctx.fill(poly([0, 0], [Math.cos(a) * R, Math.sin(a) * R], [Math.cos(a - Math.PI / 5) * R * 0.52, Math.sin(a - Math.PI / 5) * R * 0.52])); }
  ctx.restore();
}
// i번째 집·눈사람이 깨어난 정도(0~1). 전구가 늘수록 하나씩 이어서 밝아진다.
const awake = (i, count, share) => smooth(share * (count + 2) * 0.62 - i * 0.6);

const colorOf = (n) => COLORS[(n * 3 + Math.floor(n / 5)) % COLORS.length];

export function drawTown(ctx, w, h, t, { lit = 0, total = TOTAL, current = null, scroll: asked = 0 } = {}) {
  const px = scaleOf(ctx), scroll = Math.round(asked * px) / px; // 층이 픽셀에 딱 맞아야 흐려지지 않는다
  const s = shape(w, total), height = treeHeight(w, total), share = clamp(lit / total, 0, 1), view = { top: scroll, bottom: scroll + h };
  const ground = boughAt(s, s.rows.length - 1).y + GROUND, bands = bandsOf(w, total), r = bulbRadius(s);
  const reached = lit >= total ? FLOORS.length : (floorOf(clamp(current ?? lit + 1, 1, total)) ?? FLOORS[0]).id;
  const middle = bands.find((b) => scroll + h * 0.5 >= b.top) ?? bands[0];
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  if (scroll < 0) { ctx.fillStyle = SKY_END; ctx.fillRect(0, 0, w, 1 - scroll); }
  ctx.translate(0, -scroll);
  strip(ctx, climbLayer(ctx, w, s, bands, { reached, height, ground }), { x: 0, w, height, view });
  drawClimbLife(ctx, w, s.W, bands, t, { reached, view });
  if (view.bottom > height) { ctx.fillStyle = '#dbe2e6'; ctx.fillRect(0, height - 6, w, view.bottom - height + 6); } // 끝을 넘겨 끌 때
  drawTree(ctx, w, s, { lit, total, current, reached, bands, height, view });
  if (view.bottom > ground - VILLAGE_TOP) drawVillage(ctx, w, ground, height, s, { lit, share, t });
  for (let n = 1; n <= total; n++) { if (inFog(n, { lit, current, reached })) continue; const b = bulbAt(n, w, total); if (b.y < view.top - 90 || b.y > view.bottom + 90) continue; drawBulb(ctx, n, b.x, b.y, r, n <= lit ? 'lit' : n === current ? 'now' : 'off', t); }
  if (reached < bands.length && view.top < bands[reached].bottom + 60 && view.bottom > bands[reached].bottom - 80) drawFogEdge(ctx, w, bands[reached].bottom, LOOKS[reached].mist, t);
  if (view.top < CROWN) { // 별은 안개 위로 늘 비친다
    const R = starSize(s), done = lit >= total;
    if (done) drawOrbit(ctx, w / 2, STAR_Y, R, t, false);
    drawStar(ctx, w / 2, STAR_Y, R, starLight(lit, total), t);
    if (done) drawOrbit(ctx, w / 2, STAR_Y, R, t, true);
  }
  ctx.translate(0, scroll);
  const { fall } = LOOKS[middle.id - 1];
  snowfall(ctx, { y: -10, w, h: h + 20 }, t, { ...fall, n: clamp(Math.round(((w * h) / 9000) * fall.much), 8, 170), fall: fall.speed });
  ctx.restore();
}
const bulbRadius = (s) => clamp(s.W * 0.043, 15, 21);
const starSize = (s) => clamp(s.W * 0.1, 34, 50);
const starLight = (lit, total) => (lit >= total ? 1 : 0.12 + clamp(lit / total, 0, 1) * 0.25);
/** 아직 못 간 층의 꺼진 전구. 안개와 함께 트리 층에 굽고 따로 그리지 않는다 */
const inFog = (n, { lit, current, reached }) => n > lit && n !== current && (floorOf(n)?.id ?? 1) > reached;
const SKY_END = '#090a22';
const WIDE = 640, SOFT = 1; // 넓은 화면의 배경은 1배로 구워 메모리를 아낀다
/** 트리만큼 긴 층에서 화면에 보이는 토막만 옮긴다 */
function strip(ctx, canvas, { x, w, height, view }) {
  const y0 = clamp(view.top, 0, height), y1 = clamp(view.bottom, 0, height), k = canvas.height / height;
  if (y1 > y0) ctx.drawImage(canvas, 0, y0 * k, canvas.width, (y1 - y0) * k, x, y0, w, y1 - y0);
}
function climbLayer(ctx, w, s, bands, { reached, height, ground }) {
  return layer(ctx, 'climb', reached, w, height, (g) => { paintClimb(g, w, s.W, bands, { reached, ground }); paintGround(g, w, ground, height); if (reached < bands.length) paintFog(g, w, bands, reached); }, w > WIDE ? SOFT : undefined);
}
// 트리는 한 번만 그리고, 켜진 수가 바뀔 때는 그 위에 불빛과 안개만 새로 얹는다. 화면에는 보이는 만큼만 옮긴다.
// 안개는 배경과 트리에 따로 굽는다: 트리에는 이미 칠한 곳에만(source-atop) 얹어 한 장을 덮은 것과 같은 빛이 된다.
function drawTree(ctx, w, s, { lit, total, current, reached, bands, height, view }) {
  const treeW = Math.min(w, s.W + 160), treeX = (w - treeW) / 2, r = bulbRadius(s);
  const glowing = layer(ctx, 'treeLit', `${lit}/${total}|${current}|${reached}`, treeW, height, (g) => {
    g.drawImage(layer(ctx, 'tree', total, treeW, height, (q) => { q.translate(-treeX, 0); paintTree(q, s, total); }), 0, 0, treeW, height);
    for (let n = 1; n <= total; n++) {
      const b = bulbAt(n, w, total);
      if (n <= lit) glow(g, b.x - treeX, b.y, r * 3.5, colorOf(n), 0.52); else if (inFog(n, { lit, current, reached })) drawBulb(g, n, b.x - treeX, b.y, r, 'off', 0);
    }
    if (reached < bands.length) { g.save(); g.globalCompositeOperation = 'source-atop'; paintFog(g, treeW, bands, reached); g.restore(); }
    const on = starLight(lit, total); glow(g, treeW / 2, STAR_Y, starSize(s) * (3.2 + on * 1.6), C.lamp, 0.1 + on * 0.7);
  });
  strip(ctx, glowing, { x: treeX, w: treeW, height, view });
}
function lightHouse(g, q, on) {
  if (on <= 0) return;
  for (const v of panes(q)) {
    g.fillStyle = rgba(mix('#e08a2e', '#ffd383', on), smooth(on * 2) * 0.95); g.fill(box(v.x + 1.5, v.y + 1.5, v.w - 3, v.h - 3, 2));
    if (!v.door) { g.fillStyle = rgba('#5d3b2a', on); g.fillRect(v.x + v.w / 2 - 1.2, v.y, 2.4, v.h); }
    glow(g, v.x + v.w / 2, v.y + v.h / 2, q.s * 0.5, '#b8682c', on * 0.42);
  }
  glow(g, q.x, q.y + 10, q.s * 0.75, '#b8682c', on * 0.4);
}
function drawVillage(ctx, w, ground, height, s, { lit, share, t }) {
  const tall = height - ground + VILLAGE_TOP;
  ctx.drawImage(layer(ctx, 'village', lit, w, tall, (g) => {
    g.translate(0, VILLAGE_TOP - ground);
    const homes = village(w, ground, s.W * TRUNK * 1.15), foot = s.W * TRUNK * 2.1;
    homes.forEach((q) => paintHouse(g, q)); paintFront(g, w, ground, height);
    solid(g, blob([w / 2 - foot, ground + 22], [w / 2 - foot * 0.7, ground + 2], [w / 2 - foot * 0.2, ground + 8], [w / 2 + foot * 0.3, ground - 1], [w / 2 + foot * 0.75, ground + 4], [w / 2 + foot, ground + 22], [w / 2, ground + 30]), '#b4c5d4', { d: 2, shade: 0.08, rim: 0.3 });
    homes.forEach((q, i) => lightHouse(g, q, awake(i, homes.length, share)));
  }), 0, ground - VILLAGE_TOP, w, tall);
  const men = snowmen(w, ground); men.forEach((q, i) => drawSnowman(ctx, q, i, awake(i, men.length, share), t));
}
