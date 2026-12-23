// 판 뒤의 가게. 가운데는 거의 민무늬 벽으로 비워 두고, 볼거리는 위 창문·옆 선반·아래 계산대에만 둔다.
import { C, clamp, random, mix, rgba, layer, glow, traceBox, path, oval, box, poly, blob, solid, line } from './scene-kit.js';

const DESK_ROOM = 60;  // 계산대 위 물건 자리
// tier 0~3. 단계가 오를수록 벽이 바뀌고 장식이 는다
const TIERS = [
  { wall: '#46302a', trim: '#6d4630', cloth: '#a2483f', lights: 0, stock: 0.55 },
  { wall: '#2b443f', trim: '#71492f', cloth: '#d09a45', lights: 1, stock: 0.8 },
  { wall: '#4b2d39', trim: '#7b4e33', cloth: '#3c7a63', lights: 2, stock: 1 },
  { wall: '#2c3a56', trim: '#80543a', cloth: '#b8483f', lights: 2, stock: 1 },
];
const STRING = ['#ffc25c', '#e06a55', '#7fb4d6', '#7dbb8f'];
const SHELF_MIN = 84;
const BAR_STEP = 160; // 주소창이 접히며 높이가 조금 바뀌어도 벽을 다시 그리지 않게 올림하는 단위

function plan(w, h) {
  const top = clamp(h * 0.2, 70, 190), counter = Math.round(clamp(h * 0.1, 34, 96));
  const board = Math.min(w, h * 0.98), side = (w - board) / 2;
  return { top, counter, side: side >= SHELF_MIN ? side : 0, lamps: w > 700 ? [0.12, 0.88] : [0.16, 0.84] };
}
const lampAt = (w, p, i) => ({ x: w * p.lamps[i], y: p.top * 0.62 });

function paintWall(g, w, h, look) {
  const fill = g.createLinearGradient(0, 0, 0, h);
  fill.addColorStop(0, mix(look.wall, C.ink, 0.1)); fill.addColorStop(0.5, look.wall); fill.addColorStop(1, mix(look.wall, C.ink, 0.35));
  g.fillStyle = fill; g.fillRect(0, 0, w, h);
  const plank = clamp(w / 9, 44, 110);
  for (let x = (w % plank) / 2; x < w; x += plank) { g.fillStyle = 'rgba(20,10,14,.13)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,214,150,.035)'; g.fillRect(x + 2, 0, 1.5, h); }
}
function paintWindow(g, w, p, look) {
  const W = Math.min(w * 0.52, 520), x = (w - W) / 2, y = -12, H = p.top * 0.86 + 12;
  const pane = box(x, y, W, H, 14), sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, C.night); sky.addColorStop(1, '#38557a');
  g.fillStyle = sky; g.fill(pane);
  g.save(); g.clip(pane);
  g.fillStyle = '#5b7595'; g.fill(blob([x - 30, H + 20], [x + W * 0.2, H * 0.66], [x + W * 0.5, H * 0.84], [x + W * 0.8, H * 0.6], [x + W + 30, H + 20]));
  g.fillStyle = '#26415a'; for (const k of [0.12, 0.2, 0.84]) { const X = x + W * k; g.fill(poly([X, H * 0.5], [X + H * 0.13, H * 0.85], [X - H * 0.13, H * 0.85])); }
  const r = random(5); g.fillStyle = 'rgba(243,240,230,.6)'; for (let i = 0; i < 34; i++) g.fill(oval(x + r() * W, r() * H, 0.8 + r() * 1.2));
  g.restore();
  line(g, look.trim, 7, (c) => traceBox(c, x, y, W, H, 14));
  for (const k of [1 / 3, 2 / 3]) line(g, look.trim, 4, (c) => { c.moveTo(x + W * k, 0); c.lineTo(x + W * k, H + y); });
  solid(g, box(x - 14, H + y - 3, W + 28, 11, 4), look.trim, { d: 1.5 });
  for (const s of [-1, 1]) { const X = w / 2 + (s * W) / 2; solid(g, blob([X - s * W * 0.17, -20], [X + s * 16, -20], [X + s * 18, H * 0.95], [X + s * 2, H * 0.95], [X - s * 2, H * 0.45]), mix(look.cloth, C.ink, 0.25), { d: 2, rim: 0.22 }); }
}

// 선반 물건: (x, y)는 바닥 가운데, s는 높이
const GOODS = [
  (g, x, y, s) => { solid(g, box(x - s * 0.42, y - s * 0.62, s * 0.84, s * 0.62, 3), '#9b4a42'); g.fillStyle = '#d9b36a'; g.fillRect(x - s * 0.07, y - s * 0.62, s * 0.14, s * 0.62); for (const k of [-1, 1]) solid(g, oval(x + k * s * 0.13, y - s * 0.69, s * 0.15, s * 0.08, k * -0.45), '#d9b36a', { d: 1 }); },
  (g, x, y, s) => { solid(g, box(x - s * 0.28, y - s * 0.7, s * 0.56, s * 0.7, s * 0.14), '#6f8f94', { rim: 0.25 }); for (const [a, b, k] of [[-0.12, 0.14, '#c8655a'], [0.12, 0.15, '#d9b36a'], [0, 0.34, '#6fa283'], [-0.13, 0.47, '#d9b36a'], [0.13, 0.45, '#c8655a']]) { g.fillStyle = k; g.fill(oval(x + a * s, y - b * s, s * 0.11)); } solid(g, box(x - s * 0.31, y - s * 0.84, s * 0.62, s * 0.16, 3), '#a7784c', { d: 1 }); },
  (g, x, y, s) => { solid(g, poly([x, y - s], [x + s * 0.3, y - s * 0.14], [x - s * 0.3, y - s * 0.14]), '#4a7d62'); solid(g, box(x - s * 0.09, y - s * 0.15, s * 0.18, s * 0.15), '#7b5238', { d: 0.8 }); },
  (g, x, y, s) => { line(g, '#7b5238', s * 0.08, (c) => c.arc(x, y - s * 0.55, s * 0.5, Math.PI * 0.22, Math.PI * 0.78)); solid(g, blob([x - s * 0.4, y - s * 0.18], [x - s * 0.36, y - s * 0.62], [x + s * 0.06, y - s * 0.5], [x + s * 0.12, y - s * 1.02], [x + s * 0.5, y - s * 0.8], [x + s * 0.32, y - s * 0.62], [x + s * 0.34, y - s * 0.14], [x, y - s * 0.32]), '#b98352'); g.fillStyle = C.ink; g.fill(oval(x + s * 0.25, y - s * 0.77, s * 0.03)); },
  (g, x, y, s) => { for (const [i, k] of ['#4f7391', '#c9a25c', '#9b4a42'].entries()) solid(g, box(x - s * (0.4 - i * 0.05), y - s * 0.24 * (i + 1), s * (0.8 - i * 0.1), s * 0.22, 3), k, { d: 1.1 }); },
  (g, x, y, s) => { solid(g, oval(x, y - s * 0.34, s * 0.34), '#80688f'); for (const a of [-0.5, 0, 0.5]) line(g, 'rgba(255,230,200,.3)', 1.4, (c) => c.ellipse(x, y - s * 0.34, s * 0.32, s * 0.14, a, 0, Math.PI)); },
];
function paintShelves(g, w, h, p, look) {
  if (!p.side) return;
  const r = random(21), gap = clamp(h * 0.17, 74, 128), item = gap * 0.66;
  for (const s of [0, 1]) {
    const L = s ? w - p.side + 16 : 0, W = p.side - 16;
    g.fillStyle = 'rgba(20,10,14,.2)'; g.fillRect(L, p.top + 14, W, h);
    for (let y = p.top + gap; y < h - p.counter - 8; y += gap) {
      const count = Math.max(1, Math.floor(W / (item * 1.25)));
      for (let i = 0; i < count; i++) { const pick = Math.floor(r() * GOODS.length), keep = r() < look.stock; if (keep) GOODS[pick](g, L + (W * (i + 0.5)) / count, y, item * (0.82 + r() * 0.24)); }
      solid(g, box(L - 6, y, W + 12, 10, 3), look.trim, { d: 1.6 }); g.fillStyle = 'rgba(15,8,12,.28)'; g.fillRect(L, y + 10, W, 7);
    }
  }
  g.fillStyle = rgba(mix(look.wall, C.ink, 0.45), 0.36); // 물건은 한 걸음 물러난 색으로
  g.fillRect(0, p.top, p.side, h); g.fillRect(w - p.side, p.top, p.side, h);
}
function paintCounter(g, w, h, p, look) {
  const y = h - p.counter; // h는 층의 높이
  g.fillStyle = mix(look.trim, C.ink, 0.35); g.fillRect(0, y, w, p.counter);
  for (let x = 0; x < w; x += 92) line(g, 'rgba(20,10,14,.2)', 2, (c) => { c.moveTo(x, y); c.lineTo(x, h); });
  solid(g, box(-8, y - 6, w + 16, 14, 4), look.trim, { d: 2 });
  if (p.side) return; // 세로 화면은 선반이 없으니 계산대 양 끝에 조금만
  const s = Math.min(46, p.counter * 0.62);
  [[2, 26, 1], [0, 66, 0.72], [1, w - 26, 0.9], [3, w - 72, 0.82]].slice(0, look.stock < 0.7 ? 3 : 4).forEach(([k, x, f]) => GOODS[k](g, x, y - 5, s * f));
}
function paintBeam(g, w, look) {
  solid(g, box(-8, -8, w + 16, 20, 4), mix(look.trim, C.ink, 0.15), { d: 2 });
}
const strand = (w, i, n) => { const u = (i + 0.5) / n, k = (u * 4) % 1; return { x: u * w, y: 13 + Math.sin(k * Math.PI) * 15 }; };
const strandCount = (w) => clamp(Math.round(w / 30), 12, 40);
function paintStrand(g, w) {
  line(g, '#20342c', 2, (c) => { for (let i = 0; i <= 80; i++) { const q = strand(w, i - 0.5, 80); c.lineTo(q.x, q.y - 4); } });
}
function paintLamp(g, x, y) {
  line(g, C.ink, 2, (c) => { c.moveTo(x, 10); c.lineTo(x, y - 18); });
  solid(g, path((q) => { q.moveTo(x - 7, y - 20); q.lineTo(x + 7, y - 20); q.quadraticCurveTo(x + 12, y - 8, x + 24, y - 3); q.lineTo(x - 24, y - 3); q.quadraticCurveTo(x - 12, y - 8, x - 7, y - 20); q.closePath(); }), '#a5553f');
}

export function drawShop(ctx, w, h, t, { tier = 0 } = {}) {
  const level = clamp(Math.floor(tier) || 0, 0, TIERS.length - 1), look = TIERS[level], tall = Math.ceil(h / BAR_STEP) * BAR_STEP, p = plan(w, tall);
  const still = layer(ctx, 'shop', level, w, tall, (g) => {
    paintWall(g, w, tall, look); paintWindow(g, w, p, look); paintShelves(g, w, tall, p, look); paintBeam(g, w, look);
    if (look.lights) paintStrand(g, w);
    p.lamps.forEach((_, i) => { const q = lampAt(w, p, i); paintLamp(g, q.x, q.y); glow(g, q.x, q.y + 6, Math.max(w, tall) * 0.34, '#b8682c', 0.4); });
  });
  const desk = p.counter + DESK_ROOM;
  const front = layer(ctx, 'counter', `${level}|${p.side > 0}`, w, desk, (g) => paintCounter(g, w, desk, p, look));
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  ctx.drawImage(still, 0, 0, w, tall);
  ctx.drawImage(front, 0, h - desk, w, desk); // 계산대는 늘 화면 바닥에 붙는다
  ctx.restore();
  p.lamps.forEach((_, i) => {
    const q = lampAt(w, p, i), f = 0.95 + Math.sin(t * 1.7 + i * 2) * 0.03 + Math.sin(t * 4.3 + i) * 0.02;
    ctx.fillStyle = '#ffe2a6'; ctx.fill(oval(q.x, q.y, 7, 6));
    glow(ctx, q.x, q.y + 2, 46, C.lamp, 0.7 * f);
  });
  if (!look.lights) return;
  const n = strandCount(w);
  for (let i = 0; i < n; i++) {
    const q = strand(w, i, n), color = look.lights > 1 ? STRING[i % STRING.length] : C.lamp;
    ctx.fillStyle = color; ctx.fill(oval(q.x, q.y, 3, 4));
    glow(ctx, q.x, q.y, 14, color, 0.34 + Math.sin(t * 1.3 + i * 1.9) * 0.12);
  }
}
