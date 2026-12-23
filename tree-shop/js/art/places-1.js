// 1층 골목 장식 가게(저녁, 실내) · 2층 얼어붙은 연못(맑은 아침, 야외) · 3층 선물 포장 작업실(한낮, 볕 드는 실내)
import { C, clamp, lerp, random, mix, glow, traceBox, path, oval, box, poly, blob, solid, line, wash, at, ridge, pine, snowfall, layer } from './scene-kit.js';

const TAU = Math.PI * 2;

// ───────── 1층 골목 장식 가게 ─────────
const WALL = '#53352b', TRIM = '#7d5136', CLOTH = '#a63f38';
const STRING = ['#ffc25c', '#e06a55', '#7fb4d6', '#7dbb8f'];
const pane = (w, m) => { const W = Math.min(w * 0.56, 520), H = m.y1 - (m.low ? 20 : 26); return { x: (w - W) / 2, y: -12, W, H: H + 12 }; };
const lampAt = (w, m, i) => ({ x: i ? w - Math.max(w * 0.1, m.side * 0.36) : Math.max(w * 0.1, m.side * 0.8), y: lerp(m.y0, m.y1, 0.42) });

// 선반 물건: (x, y)는 바닥 가운데, s는 높이
const GOODS = [
  (g, x, y, s) => { solid(g, box(x - s * 0.42, y - s * 0.62, s * 0.84, s * 0.62, 3), '#b04a40'); g.fillStyle = '#e2bb6c'; g.fillRect(x - s * 0.07, y - s * 0.62, s * 0.14, s * 0.62); for (const k of [-1, 1]) solid(g, oval(x + k * s * 0.13, y - s * 0.69, s * 0.15, s * 0.08, k * -0.45), '#e2bb6c', { d: 1 }); },
  (g, x, y, s) => { solid(g, box(x - s * 0.28, y - s * 0.7, s * 0.56, s * 0.7, s * 0.14), '#6f8f94', { rim: 0.25 }); for (const [a, b, k] of [[-0.12, 0.14, '#c8655a'], [0.12, 0.15, '#d9b36a'], [0, 0.34, '#6fa283'], [-0.13, 0.47, '#d9b36a'], [0.13, 0.45, '#c8655a']]) { g.fillStyle = k; g.fill(oval(x + a * s, y - b * s, s * 0.11)); } solid(g, box(x - s * 0.31, y - s * 0.84, s * 0.62, s * 0.16, 3), '#a7784c', { d: 1 }); },
  (g, x, y, s) => { solid(g, poly([x, y - s], [x + s * 0.3, y - s * 0.14], [x - s * 0.3, y - s * 0.14]), '#4a7d62'); solid(g, box(x - s * 0.09, y - s * 0.15, s * 0.18, s * 0.15), '#7b5238', { d: 0.8 }); },
  (g, x, y, s) => { line(g, '#7b5238', s * 0.08, (c) => c.arc(x, y - s * 0.55, s * 0.5, Math.PI * 0.22, Math.PI * 0.78)); solid(g, blob([x - s * 0.4, y - s * 0.18], [x - s * 0.36, y - s * 0.62], [x + s * 0.06, y - s * 0.5], [x + s * 0.12, y - s * 1.02], [x + s * 0.5, y - s * 0.8], [x + s * 0.32, y - s * 0.62], [x + s * 0.34, y - s * 0.14], [x, y - s * 0.32]), '#b98352'); g.fillStyle = C.ink; g.fill(oval(x + s * 0.25, y - s * 0.77, s * 0.03)); },
  (g, x, y, s) => { for (const [i, k] of ['#4f7391', '#c9a25c', '#9b4a42'].entries()) solid(g, box(x - s * (0.4 - i * 0.05), y - s * 0.24 * (i + 1), s * (0.8 - i * 0.1), s * 0.22, 3), k, { d: 1.1 }); },
  (g, x, y, s) => { solid(g, oval(x, y - s * 0.34, s * 0.34), '#80688f'); for (const a of [-0.5, 0, 0.5]) line(g, 'rgba(255,230,200,.3)', 1.4, (c) => c.ellipse(x, y - s * 0.34, s * 0.32, s * 0.14, a, 0, Math.PI)); },
];
function planks(g, w, h, plank) {
  for (let x = (w % plank) / 2; x < w; x += plank) { g.fillStyle = 'rgba(20,10,14,.15)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,214,150,.04)'; g.fillRect(x + 2, 0, 1.5, h); }
}
function shopWindow(g, w, m) {
  const { x, y, W, H } = pane(w, m), glass = box(x, y, W, H, 14);
  g.save(); g.clip(glass);
  wash(g, x, y, W, H, [[0, C.night], [1, '#3f5f86']]);
  // 골목 건너편 집들
  for (const [k, s, roof] of [[0.12, 1, '#7c3f3c'], [0.42, 0.8, '#3c5f70'], [0.7, 1.05, '#6a4a78'], [0.98, 0.85, '#7c5a34']]) at(g, x + W * k, H - 8, (H / 170) * s, (q) => {
    solid(q, box(-34, -62, 68, 70, 2), '#43506b', { d: 1.5, rim: 0.12 }); solid(q, poly([-42, -58], [0, -98], [42, -58]), roof, { d: 1.5, rim: 0.15 });
    q.fillStyle = '#d5dfe8'; q.fill(poly([-42, -58], [0, -98], [42, -58], [30, -62], [0, -88], [-30, -62]));
    q.fillStyle = '#f0b257'; for (const [a, b] of [[-20, -48], [6, -48], [-20, -24], [6, -24]]) q.fillRect(a, b, 13, 15);
  });
  g.fillStyle = '#b9cbd9'; g.fillRect(x, H - 14, W, 20);
  g.restore();
  line(g, TRIM, 7, (c) => traceBox(c, x, y, W, H, 14));
  for (const k of [1 / 3, 2 / 3]) line(g, TRIM, 4, (c) => { c.moveTo(x + W * k, 0); c.lineTo(x + W * k, H + y); });
  solid(g, box(x - 14, H + y - 3, W + 28, 12, 4), TRIM, { d: 1.5 });
  for (const s of [-1, 1]) { const X = w / 2 + (s * W) / 2; solid(g, blob([X - s * W * 0.17, -20], [X + s * 16, -20], [X + s * 18, H * 0.95], [X + s * 2, H * 0.95], [X - s * 2, H * 0.45]), CLOTH, { d: 2, rim: 0.22 }); }
}
function shelves(g, w, h, m) {
  const r = random(21), gap = clamp(h * 0.17, 74, 128), item = gap * 0.66;
  for (const s of [0, 1]) {
    const W = m.side - 16, L = s ? w - W : 0;
    g.fillStyle = 'rgba(20,10,14,.2)'; g.fillRect(L, m.y1, W, h);
    for (let y = m.y1 + gap * 0.8; y < h - m.foot; y += gap) {
      const count = Math.max(1, Math.floor(W / (item * 1.25)));
      for (let i = 0; i < count; i++) GOODS[Math.floor(r() * GOODS.length)](g, L + (W * (i + 0.5)) / count, y, item * (0.82 + r() * 0.24));
      solid(g, box(L - 6, y, W + 12, 10, 3), TRIM, { d: 1.6 });
    }
  }
}
const strand = (w, y, i, n) => { const k = (((i + 0.5) / n) * 4) % 1; return { x: ((i + 0.5) / n) * w, y: y + Math.sin(k * Math.PI) * 16 }; };
export const alleyShop = {
  back(g, w, h, m) {
    wash(g, 0, 0, w, h, [[0, mix(WALL, C.ink, 0.1)], [0.5, WALL], [1, mix(WALL, C.ink, 0.35)]]);
    planks(g, w, h, clamp(w / 9, 44, 110)); shopWindow(g, w, m);
    if (m.side > 84) shelves(g, w, h, m);
    solid(g, box(-8, -8, w + 16, 20, 4), mix(TRIM, C.ink, 0.15), { d: 2 });
    for (const i of [0, 1]) { const q = lampAt(w, m, i); line(g, C.ink, 2, (c) => { c.moveTo(q.x, 10); c.lineTo(q.x, q.y - 18); }); solid(g, path((p) => { p.moveTo(q.x - 7, q.y - 20); p.lineTo(q.x + 7, q.y - 20); p.quadraticCurveTo(q.x + 12, q.y - 8, q.x + 24, q.y - 3); p.lineTo(q.x - 24, q.y - 3); p.quadraticCurveTo(q.x - 12, q.y - 8, q.x - 7, q.y - 20); p.closePath(); }), '#a5553f'); glow(g, q.x, q.y + 6, Math.max(w, h) * 0.34, '#b8682c', 0.42); }
    line(g, '#20342c', 2, (c) => { for (let i = 0; i <= 80; i++) { const q = strand(w, m.y0 + 2, i - 0.5, 80); c.lineTo(q.x, q.y - 4); } });
  },
  front(g, w, H, m) {
    const y = H - m.foot, s = m.low ? 40 : 66 * m.u;
    if (!m.side) { [[2, 0.09, 1.25], [0, 0.24, 0.86], [4, 0.42, 0.62], [5, 0.58, 0.7], [1, 0.75, 0.9], [3, 0.91, 0.95]].forEach(([k, x, f]) => GOODS[k](g, w * x, y - 5, s * f)); }
    g.fillStyle = mix(TRIM, C.ink, 0.35); g.fillRect(0, y, w, m.foot);
    for (let x = 0; x < w; x += 92) line(g, 'rgba(20,10,14,.2)', 2, (c) => { c.moveTo(x, y); c.lineTo(x, H); });
    solid(g, box(-8, y - 6, w + 16, 14, 4), TRIM, { d: 2 });
  },
  live(ctx, w, h, t, m) {
    const p = pane(w, m); snowfall(ctx, { x: p.x + p.W * 0.08, y: 4, w: p.W * 0.84, h: p.H - 24 }, t, { n: 26 });
    for (const i of [0, 1]) { const q = lampAt(w, m, i), f = 0.95 + Math.sin(t * 1.7 + i * 2) * 0.04; ctx.fillStyle = '#ffe2a6'; ctx.fill(oval(q.x, q.y, 7, 6)); glow(ctx, q.x, q.y + 2, 50, C.lamp, 0.72 * f); }
    const n = clamp(Math.round(w / 28), 12, 44);
    for (let i = 0; i < n; i++) { const q = strand(w, m.y0 + 2, i, n), color = STRING[i % 4]; ctx.fillStyle = color; ctx.fill(oval(q.x, q.y, 3.2, 4.4)); glow(ctx, q.x, q.y, 15, color, 0.4 + Math.sin(t * 1.3 + i * 1.9) * 0.16); }
  },
};

// ───────── 2층 얼어붙은 연못 ─────────
const shore = (m) => (m.wide ? m.tall * 0.34 : m.y1 - 14 * m.u);
function reeds(g, x, y, s, seed) {
  const r = random(seed);
  for (let i = 0; i < 7; i++) { const X = x + (r() - 0.5) * s * 0.8, H = s * (0.7 + r() * 0.5), lean = (r() - 0.5) * s * 0.3; line(g, '#7d7348', 2.2, (c) => { c.moveTo(X, y); c.quadraticCurveTo(X, y - H * 0.6, X + lean, y - H); }); if (i % 2) { line(g, '#6a4128', s * 0.085, (c) => { c.moveTo(X + lean * 0.82, y - H * 0.92); c.lineTo(X + lean, y - H * 1.12); }); line(g, '#f1f5f3', s * 0.05, (c) => { c.moveTo(X + lean - 2, y - H * 1.15); c.lineTo(X + lean + 2, y - H * 1.15); }); } }
}
const skateBoot = (g) => { // 벗어 둔 스케이트. 바닥이 y=0
  solid(g, path((p) => { p.moveTo(-14, -44); p.lineTo(4, -44); p.lineTo(6, -24); p.quadraticCurveTo(24, -22, 24, -8); p.lineTo(-15, -8); p.closePath(); }), '#c8413b', { d: 2 });
  solid(g, box(-17, -50, 24, 9, 4), '#f6f3ea', { d: 1.2 }); for (const y of [-36, -29]) line(g, '#f6f3ea', 2, (c) => { c.moveTo(-2, y); c.lineTo(6, y); });
  line(g, '#e3b04b', 4, (c) => { c.moveTo(-18, -1); c.lineTo(22, -1); c.quadraticCurveTo(29, -1, 29, -7); }); line(g, '#b98a35', 3, (c) => { c.moveTo(-9, -8); c.lineTo(-9, -2); c.moveTo(14, -8); c.lineTo(14, -2); });
};
export const pond = {
  back(g, w, h, m) {
    const y = shore(m), u = m.u, r = random(14);
    wash(g, 0, 0, w, y + 10, [[0, '#6fa9d0'], [0.55, '#a9d0e2'], [1, '#f7e6cd']]);
    const sx = m.wide ? m.L * 1.1 : w * 0.3; glow(g, sx, y - 34 * u, 120 * u, '#ffe3a8', 0.9); g.fillStyle = '#fff6dc'; g.fill(oval(sx, y - 34 * u, 17 * u));
    ridge(g, w, y + 10, '#b9d2df', (x) => y - 46 * u + Math.sin(x / (70 * u)) * 12 * u + Math.sin(x / 31) * 3);
    ridge(g, w, y + 10, '#dce9ee', (x) => y - 22 * u + Math.sin(x / (52 * u) + 2) * 8 * u);
    for (let x = 6; x < w; x += (17 + r() * 15) * u) pine(g, x, y - 4 + r() * 4, (26 + r() * 26) * u, mix('#3f7a72', '#8fb7bd', r() * 0.5), 0.75);
    wash(g, 0, y, w, h - y, [[0, '#dff0f3'], [0.12, '#a4d0e0'], [0.55, '#6faac6'], [1, '#3e7599']]);
    g.save(); g.beginPath(); g.rect(0, y, w, h - y); g.clip(); // 얼음에 비친 넓은 빛
    for (let i = 0; i < 6; i++) { const x = w * (i / 5) + 20, W = (14 + r() * 40) * u; g.fillStyle = 'rgba(255,255,255,.09)'; g.fill(poly([x, y], [x + W, y], [x + W - h * 0.3, h], [x - h * 0.3, h])); }
    g.restore();
    ridge(g, w, y + 9, '#f5f8f6', (x) => y - 3 + Math.sin(x / 40) * 3);
    // 버드나무 줄기
    const X = m.wide ? w - m.side * 0.35 : w * 0.93, k = m.wide ? m.u * 1.5 : u;
    at(g, X, y + 22 * k, k, (q) => { solid(q, path((p) => { p.moveTo(-15, 4); p.quadraticCurveTo(-5, -60, -20, -118); p.quadraticCurveTo(-40, -170, -92, -196); p.lineTo(-84, -206); p.quadraticCurveTo(-24, -186, -6, -136); p.quadraticCurveTo(8, -190, 44, -214); p.lineTo(54, -200); p.quadraticCurveTo(20, -150, 14, -96); p.quadraticCurveTo(12, -40, 26, 4); p.closePath(); }), '#6b5442', { d: 4 }); solid(q, blob([-30, 6], [-16, -8], [6, -4], [22, -10], [40, 6], [4, 14]), '#f5f8f6', { d: 1.5, shade: 0.1 }); });
  },
  front(g, w, H, m) {
    const y = H - m.foot, u = m.u, r = random(4);
    for (let i = 0; i < 5; i++) { const x = w * (0.1 + r() * 0.8), Y = y - (30 + r() * 60) * u, R = (24 + r() * 44) * u; line(g, 'rgba(255,255,255,.55)', 1.8, (c) => c.ellipse(x, Y, R, R * 0.3, 0.1, r() * 3, 3.4 + r() * 2.6)); } // 스케이트 자국
    ridge(g, w, H, '#cfe0e8', (x) => y - (m.wide ? 4 : 12) * u + Math.sin(x / (60 * u) + 1) * 9 * u - 34 * u * Math.max(0, Math.abs(x / w - 0.5) * 2 - 0.45));
    ridge(g, w, H, '#eef4f3', (x) => y + 6 * u + Math.sin(x / (48 * u)) * 6 * u - 24 * u * Math.max(0, Math.abs(x / w - 0.5) * 2 - 0.45));
    const A = m.wide ? m.side * 0.86 : w * 0.1, B = m.wide ? w - m.side * 0.8 : w * 0.84;
    reeds(g, A, y - 8 * u, 74 * u, 8); reeds(g, B + 40 * u, y - 10 * u, 66 * u, 12);
    at(g, B - 6 * u, y + 2 * u, u * 0.95, (q) => { solid(q, box(-40, -26, 76, 11, 4), '#a0703f', { d: 1.6 }); for (const x of [-32, 22]) solid(q, box(x, -16, 9, 18, 2), '#7c5230', { d: 1.2 }); });
    at(g, B - 22 * u, y - 23 * u, u * 0.72, skateBoot); at(g, B + 14 * u, y - 23 * u, u * 0.72, skateBoot);
  },
  behind(ctx, w, h, t, m) { // 얼음 밑을 지나는 물고기 그림자
    ctx.fillStyle = 'rgba(22,66,96,.34)';
    for (let i = 0; i < 4; i++) { const go = i % 2 ? -1 : 1, span = w + 120, x = ((((i * 0.31 * span + t * (13 + i * 4)) % span) + span) % span) - 60, X = go > 0 ? x : w - x, y = h - m.foot - (34 + i * 24) * m.u, s = 13 * m.u, f = Math.sin(t * 5 + i) * 3; ctx.fill(oval(X, y, s, s * 0.34)); ctx.fill(poly([X - go * s * 0.8, y], [X - go * s * 1.6, y - s * 0.4 + f], [X - go * s * 1.6, y + s * 0.4 + f])); }
  },
  live(ctx, w, h, t, m) { // 바람에 흔들리는 버들가지
    const n = m.wide ? 16 : 17, u = m.u;
    for (const [color, width, dash] of [['#8a7a4a', 1.7, null], ['#eef5f1', 3, [5, 9]]]) {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1), x = m.wide ? w - m.side * 1.05 + k * m.side * 1.1 : w * (0.36 + k * 0.68), L = (m.wide ? m.tall * 0.42 : m.y1 - 26) * (0.62 + 0.36 * Math.abs(Math.sin(i * 2.3))) * (m.wide ? 1 : 0.55 + 0.45 * k + 0.12);
        const sway = Math.sin(t * 0.9 + i * 0.5) * 7 * u; ctx.moveTo(x, -4); ctx.quadraticCurveTo(x - 6 * u, L * 0.6, x - 8 * u + sway, L);
      }
      ctx.stroke(); ctx.restore();
    }
    snowfall(ctx, { w, h }, t, { n: 16, fall: 9, size: 1.5, color: 'rgba(255,255,255,.8)' });
  },
};

// ───────── 3층 선물 포장 작업실 ─────────
const ROLLS = ['#cf4a48', '#3f8a68', '#e2ab45', '#5fa0c6', '#a4744d', '#8a63a4'];
function parcel(g, W, H, paper, ribbon, pattern) { // 바닥 가운데가 원점
  const b = box(-W / 2, -H, W, H, 4); solid(g, b, paper, { d: 2.2 });
  g.save(); g.clip(b); g.fillStyle = 'rgba(255,250,235,.42)';
  if (pattern === 'dot') for (let y = -H + 7; y < 0; y += 13) for (let x = -W / 2 + 7; x < W / 2; x += 13) g.fill(oval(x + ((y / 13) % 2) * 3, y, 2.3));
  if (pattern === 'line') for (let x = -W / 2; x < W / 2; x += 12) g.fillRect(x, -H, 4, H);
  g.fillStyle = ribbon; g.fillRect(-5, -H, 10, H); g.fillRect(-W / 2, -H * 0.56, W, 9); g.restore();
  for (const s of [-1, 1]) solid(g, blob([0, -H], [s * 8, -H - 15], [s * 22, -H - 14], [s * 21, -H - 1]), ribbon, { d: 1.3 });
  solid(g, oval(0, -H - 3, 5), ribbon, { d: 1 });
}
const rollRow = (w, m) => { // 리본 두루마리 자리
  const R = 19 * m.u, y = m.wide ? m.y1 * 0.5 : m.y0 + 60 * m.u, list = [];
  if (!m.wide) for (let i = 0; i < 6; i++) list.push({ x: w * (0.1 + i * 0.16), y, R, k: i });
  else for (const [from, to] of [[0, m.side], [w - m.side, w]]) { const n = Math.max(2, Math.floor((to - from) / (R * 2.5))); for (let i = 0; i < n; i++) list.push({ x: from + ((i + 0.5) / n) * (to - from), y, R, k: list.length % 6 }); }
  return list;
};
export const wrapRoom = {
  back(g, w, h, m) {
    const u = m.u, W = 34 * u, cols = Math.ceil(w / W);
    wash(g, 0, 0, w, h, [[0, '#f3dcc4'], [0.5, '#e6c3b0'], [1, '#c9998d']]);
    for (let i = 0; i < cols; i += 2) { g.fillStyle = 'rgba(205,120,118,.26)'; g.fillRect(i * W, 0, W, h); }
    const r = random(5); g.fillStyle = 'rgba(190,96,96,.2)'; for (let i = 1; i < cols; i += 2) for (let y = r() * 40; y < h; y += 58 * u) g.fill(poly([(i + 0.5) * W, y - 5], [(i + 0.5) * W + 4, y], [(i + 0.5) * W, y + 5], [(i + 0.5) * W - 4, y]));
    g.save(); g.globalCompositeOperation = 'lighter'; // 천창에서 비스듬히 드는 한낮 볕
    for (const [a, b] of [[0.02, 0.2], [0.27, 0.4], [0.5, 0.74]]) { const f = g.createLinearGradient(0, 0, 0, h * 0.8); f.addColorStop(0, 'rgba(255,226,160,.2)'); f.addColorStop(1, 'rgba(255,238,190,0)'); g.fillStyle = f; g.fill(poly([w * a, 0], [w * b, 0], [w * b + h * 0.24, h * 0.8], [w * a + h * 0.24, h * 0.8])); }
    g.restore();
    const row = rollRow(w, m), y = row[0].y;
    solid(g, box(-10, y - 4, w + 20, 8, 4), '#a8744a', { d: 1.5 }); g.fillStyle = 'rgba(110,50,50,.16)'; g.fillRect(0, y + 6, w, 5);
    for (const q of row) { solid(g, oval(q.x, q.y, q.R), ROLLS[q.k], { d: 2.6 }); line(g, 'rgba(255,245,225,.35)', 1.3, (c) => { for (const f of [0.82, 0.66]) { c.moveTo(q.x + q.R * f, q.y); c.arc(q.x, q.y, q.R * f, 0, TAU); } }); solid(g, oval(q.x, q.y, q.R * 0.42), '#f2dfc2', { d: 1.2 }); g.fillStyle = '#8a5a3b'; g.fill(oval(q.x, q.y, q.R * 0.16)); }
  },
  front(g, w, H, m) {
    const y = H - m.foot, u = m.u, A = m.wide ? m.side * 0.72 : w * 0.15, B = m.wide ? w - m.side * 0.55 : w * 0.87;
    at(g, A, y - 3, u, (q) => { at(q, 0, 0, 1, (p) => parcel(p, 82, 46, '#3f8a68', '#f3e3c0', 'dot')); at(q, -6, -46, 1, (p) => parcel(p, 58, 34, '#cf4a48', '#f0c763', 'line')); at(q, 62, 0, 1, (p) => parcel(p, 34, 30, '#5fa0c6', '#fff3dc')); });
    at(g, B, y - 3, u, (q) => { // 포장지 두루마리를 꽂은 바구니
      for (const [x, tilt, L, k] of [[-20, -0.2, 104, '#cf4a48'], [-6, -0.06, 122, '#e2ab45'], [9, 0.08, 112, '#5fa0c6'], [22, 0.2, 98, '#8a63a4']]) at(q, x, -20, 1, (p) => { solid(p, box(-8, -L + 20, 16, L, 7), k, { d: 2 }); g.fillStyle = '#fbeed6'; p.fill(oval(0, -L + 22, 7, 3.5)); for (let i = 0; i < 4; i++) { p.fillStyle = 'rgba(255,248,230,.4)'; p.fillRect(-7, -L + 34 + i * 16, 14, 4); } }, tilt);
      solid(q, path((p) => { p.moveTo(-38, -46); p.lineTo(38, -46); p.lineTo(31, 0); p.lineTo(-31, 0); p.closePath(); }), '#b98352', { d: 2.4 }); for (const Y of [-34, -22, -10]) line(q, 'rgba(90,46,26,.35)', 2, (c) => { c.moveTo(-35, Y); c.lineTo(35, Y); });
    });
    if (!m.wide) at(g, w * 0.55, y - 5, u, (q) => { // 가위
      for (const s of [-1, 1]) { line(q, '#d8dee0', 5, (c) => { c.moveTo(-4, -5); c.lineTo(38, -5 - s * 7); }); line(q, '#cf4a48', 5, (c) => c.ellipse(-17, -7 + s * 8, 11, 6.5, s * 0.3, 0, TAU)); }
    });
    wash(g, 0, y, w, m.foot, [[0, '#a86a55'], [1, '#7c463d']]); solid(g, box(-8, y - 6, w + 16, 16, 4), '#f0dcc0', { d: 2, shade: 0.18 });
    for (let x = 6, i = 0; x < w; x += 13 * u, i++) line(g, '#8a5a3b', 1.3, (c) => { c.moveTo(x, y - 4); c.lineTo(x, y + (i % 5 ? 1 : 5)); }); // 자
  },
  live(ctx, w, h, t, m) {
    const u = m.u, row = rollRow(w, m);
    row.forEach((q, i) => { // 늘어진 리본
      const L = (m.wide ? 70 : 54) * u * (0.8 + 0.4 * Math.abs(Math.sin(i * 1.9))), x = q.x + q.R * 0.93, s = Math.sin(t * 1.3 + i) * 5 * u;
      for (const [color, W] of [[mix(ROLLS[q.k], C.ink, 0.22), 9 * u], [ROLLS[q.k], 6 * u]]) line(ctx, color, W, (c) => { c.moveTo(x, q.y); c.bezierCurveTo(x + 2, q.y + L * 0.4, x - 9 * u + s, q.y + L * 0.6, x + s, q.y + L); });
    });
    // 도르래 줄을 타고 지나가는 꾸러미
    const y = m.low ? 14 : m.wide ? 30 : m.y0 + 4, gap = 150 * u, n = Math.ceil(w / gap) + 1, size = 60 * u;
    line(ctx, '#6d4636', 2, (c) => { c.moveTo(0, y); c.lineTo(w, y); });
    const sprites = [0, 1, 2].map((i) => layer(ctx, `parcel${i}`, '', size, size, (g) => { g.translate(size / 2, size * 0.92); g.scale(u, u); parcel(g, 32, 24, ['#cf4a48', '#3f8a68', '#5fa0c6'][i], '#f6dfa8', ['dot', 'line'][i]); }));
    const run = t * 14 * u;
    for (let i = 0; i < n; i++) {
      const k = i - Math.floor(run / gap), x = i * gap + (run % gap) - gap * 0.5, kind = ((k % 3) + 3) % 3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.6 + k) * 0.07); line(ctx, '#6d4636', 1.6, (c) => { c.moveTo(0, 0); c.lineTo(0, 12 * u); }); ctx.drawImage(sprites[kind], -size / 2, -6 * u, size, size); ctx.restore();
    }
    glow(ctx, w * 0.3, 0, w * 0.5, '#ffe9b4', 0.16 + Math.sin(t * 0.4) * 0.05);
  },
};
