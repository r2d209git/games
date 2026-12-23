// 마을 트리의 아홉 층: 층마다 잎빛·눈·장식이 다르고, 뒤로는 골목에서 별하늘까지 오르는 산비탈이 보인다.
import { C, clamp, lerp, random, mix, rgba, glow, canvasOf, path, oval, box, poly, blob, solid, line, wash, at, ridge, pine } from './scene-kit.js';
import { aurora, milkyWay } from './places-3.js';
import { drawTeam, starTrail } from './places-4.js';
import { jingle, starShape } from './customers-2.js';

const TAU = Math.PI * 2;

// ── 가지에 거는 작은 장식. 매단 곳이 원점, 크기는 24쯤 ──
const ball = (color, band) => (g) => { solid(g, oval(0, 12, 11), color, { d: 1.6 }); line(g, band, 2.4, (c) => { c.moveTo(-9, 13); c.quadraticCurveTo(0, 16, 9, 13); }); };
const bow = (color) => (g) => { for (const s of [-1, 1]) { solid(g, poly([0, 8], [s * 7, 24], [s * 12, 19]), mix(color, C.ink, 0.14), { d: 1 }); solid(g, blob([0, 7], [s * 12, -2], [s * 16, 7], [s * 12, 15]), color, { d: 1.4 }); } solid(g, oval(0, 7, 4), color, { d: 1 }); };
const icicle = (g) => { for (const [x, L] of [[-8, 17], [0, 27], [8, 14]]) solid(g, poly([x - 4, 0], [x + 4, 0], [x, L]), '#bfe6f5', { d: 1.2, shade: 0.12 }); };
const mitten = (g) => { solid(g, path((p) => { p.moveTo(-7, 4); p.lineTo(7, 4); p.lineTo(8, 19); p.quadraticCurveTo(0, 29, -8, 19); p.closePath(); }), '#4f8fc0', { d: 1.4 }); solid(g, oval(10, 12, 3.6, 6, -0.4), '#4f8fc0', { d: 1 }); solid(g, box(-9, 0, 18, 6, 3), '#f3f0e6', { d: 1 }); };
const gift = (color) => (g) => { solid(g, box(-11, 3, 22, 20, 2), color, { d: 1.6 }); g.fillStyle = '#ffe7ae'; g.fillRect(-2, 3, 4, 20); g.fillRect(-11, 11, 22, 3.4); for (const s of [-1, 1]) g.fill(oval(s * 5, 1, 5, 3, s * -0.4)); };
const cup = (color) => (g) => { line(g, color, 3, (c) => c.arc(9, 12, 5, -1.4, 1.4)); solid(g, box(-10, 3, 19, 20, [2, 2, 7, 7]), color, { d: 1.6 }); g.fillStyle = '#5a3020'; g.fill(oval(-0.5, 4, 8, 2.6)); g.fillStyle = '#fff6e6'; g.fill(oval(-2, 3.4, 3.4, 2)); };
const berry = (g) => { for (const [x, y] of [[-6, 12], [6, 12], [0, 20]]) solid(g, oval(x, y, 6), '#c8413b', { d: 1.2 }); for (const s of [-1, 1]) solid(g, oval(s * 6, 4, 7, 3.4, s * 0.4), '#7fae5c', { d: 1 }); };
const cog = (color) => (g) => { g.fillStyle = mix(color, C.ink, 0.12); for (let i = 0; i < 8; i++) { g.save(); g.translate(0, 13); g.rotate((i / 8) * TAU); g.fillRect(-2.6, -13, 5.2, 6); g.restore(); } solid(g, oval(0, 13, 9.6), color, { d: 1.4 }); g.fillStyle = '#5a3a20'; g.fill(oval(0, 13, 3.4)); };
const block = (g) => { solid(g, box(-10, 3, 20, 20, 3), '#4a86a8', { d: 1.6 }); g.fillStyle = '#ffe7ae'; g.fill(poly([0, 7], [6, 18], [-6, 18])); };
const lamp = (color) => (g) => { solid(g, oval(0, 13, 12, 10.5), color, { d: 1.5 }); g.fillStyle = 'rgba(255,240,180,.7)'; g.fill(oval(0, 13, 6, 7)); for (const y of [1, 22]) solid(g, box(-5, y, 10, 3, 1), '#4a2436', { d: 0.6 }); line(g, '#f0c95a', 2, (c) => { c.moveTo(0, 25); c.lineTo(0, 30); }); };
const shard = (color) => (g) => { solid(g, poly([0, 0], [8, 9], [0, 28], [-8, 9]), color, { d: 1.4 }); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(poly([0, 0], [0, 28], [-8, 9])); };
const lump = (g) => { solid(g, blob([-15, 3], [-11, -7], [0, -9], [12, -7], [15, 3], [6, 9], [-6, 9]), '#f4f7f6', { d: 1.6, shade: 0.12 }); };
const cone = (g) => { solid(g, blob([0, 0], [10, 7], [8, 19], [0, 28], [-8, 19], [-10, 7]), '#9a6238', { d: 1.6 }); line(g, 'rgba(60,30,18,.5)', 1.6, (c) => { for (const y of [8, 14, 20]) { c.moveTo(-7, y); c.quadraticCurveTo(0, y + 5, 7, y); } }); };
const sleighBell = (g) => { jingle(g, 10); };
const santaHat = (g) => { solid(g, path((p) => { p.moveTo(-12, 18); p.bezierCurveTo(-11, 2, -2, -3, 6, 0); p.bezierCurveTo(14, 3, 17, 9, 16, 16); p.quadraticCurveTo(12, 9, 9, 10); p.lineTo(12, 18); p.closePath(); }), '#c03a4c', { d: 1.6 }); solid(g, box(-15, 15, 30, 8.4, 4), '#f6eedd', { d: 1.2, shade: 0.14 }); solid(g, starShape(16, 18, 5.4, 0.54), '#ffcf6b', { d: 0.9 }); };

// 층마다: 잎 [안, 가운데, 끝] · 바늘잎 결 · 눈의 양 · 줄 · 장식 · 비탈 색 · 안개 · 내리는 눈
const fall = (much, speed, slant = 0, size = 1.3, color = 'rgba(243,240,230,.75)') => ({ much, speed, slant, size, color });
export const LOOKS = [
  { leaf: ['#173c33', '#245644', '#3a7a5a'], needle: '#80ba8c', snow: 0.35, white: '#dfe8ec', cord: '#142a26', cordWidth: 2.4, charms: [ball('#c8413b', '#f3d9a0'), bow('#c8413b')], sky: '#2a3a63', land: '#44587c', mist: '#8fa3c0', fall: fall(1, 16) },
  { leaf: ['#1a4a55', '#2c6c78', '#6aa9ac'], needle: '#c4ecee', snow: 0.75, white: '#eaf6fa', cord: '#e4f4f8', cordWidth: 2, charms: [icicle, mitten], sky: '#3f78a8', land: '#8dbdd6', mist: '#b4d6e8', fall: fall(0.9, 14, 0, 1.5) },
  { leaf: ['#1c4a34', '#2f7048', '#5c9c5c'], needle: '#b4dc98', snow: 0.12, white: '#fbe9e4', cord: '#d9566a', cordWidth: 5, charms: [bow('#e8798c'), gift('#c8413b'), gift('#5fa0c6')], sky: '#a8627c', land: '#c98a94', mist: '#e0b4bc', fall: fall(0.6, 14) },
  { leaf: ['#3a4422', '#5f6a30', '#95974a'], needle: '#e0d488', snow: 0.2, white: '#fff0da', cord: '#7a4a2c', cordWidth: 3, charms: [cup('#e8dcc4'), berry, cup('#d0604c')], sky: '#d07a4c', land: '#b8685a', mist: '#f0bc94', fall: fall(0.5, 13, 0, 1.3, 'rgba(255,236,210,.75)') },
  { leaf: ['#1c4c40', '#2f7a5a', '#8aa848'], needle: '#f0d870', snow: 0.05, white: '#f4e8c8', cord: '#e0a83c', cordWidth: 3.4, charms: [cog('#e0a83c'), block, cog('#d0604c')], sky: '#b88a3c', land: '#94703a', mist: '#dcc08a', fall: fall(0.35, 14) },
  { leaf: ['#241f4a', '#3a3a6e', '#5e5a92'], needle: '#c0a4dc', snow: 0.25, white: '#d8cbea', cord: '#1c1236', cordWidth: 2.4, charms: [lamp('#ee6a48'), lamp('#f5b04a')], sky: '#5a3a80', land: '#46306a', mist: '#a88cc4', fall: fall(0.6, 12, 0, 1.3, 'rgba(255,225,200,.65)') },
  { leaf: ['#07323a', '#0e5a5a', '#2a9a86'], needle: '#7cf0c4', snow: 0.4, white: '#c4f0e4', cord: '#8af0c8', cordWidth: 1.8, charms: [shard('#7ce8c8'), shard('#c08ae8')], sky: '#0d3f50', land: '#165a60', mist: '#7cbcb4', fall: fall(0.4, 9, 0, 1.2, 'rgba(200,255,232,.7)') },
  { leaf: ['#33505e', '#5a7c88', '#9ab8c0'], needle: '#ffffff', snow: 1, white: '#f6f9f9', cord: '#8a5a3b', cordWidth: 3, charms: [lump, cone, lump], sky: '#7088a4', land: '#c4d4e0', mist: '#dbe5ec', fall: fall(2, 46, -70, 1.7, 'rgba(255,255,255,.85)') },
  { leaf: ['#12123c', '#232a66', '#4450a0'], needle: '#b4c0ff', snow: 0.08, white: '#d8dcff', cord: '#ffd98a', cordWidth: 1.6, charms: [sleighBell, santaHat], sky: '#0c0d2c', land: '#1c1c4c', mist: '#8486b8', fall: fall(0.25, 6, 0, 1.1, 'rgba(220,226,255,.8)') },
];

// ── 비탈에 선 층마다의 이정표. 바닥 가운데가 원점, 폭 90쯤 ──
const ember = (g, x, y, r, on) => { if (on) glow(g, x, y, r, '#f0903c', 0.6); };
const MARKS = [
  null,
  (g) => { g.fillStyle = '#d8f0f6'; g.fill(oval(0, -4, 48, 12)); g.fillStyle = '#7fbcd8'; g.fill(oval(0, -5, 42, 9)); line(g, '#ffffff', 1.4, (c) => c.ellipse(4, -5, 24, 4, 0, 0.4, 4)); line(g, '#6b5442', 6, (c) => { c.moveTo(-34, -6); c.quadraticCurveTo(-30, -40, -12, -56); }); line(g, '#eaf6f4', 2, (c) => { for (let i = 0; i < 8; i++) { c.moveTo(-36 + i * 7, -48 - Math.sin(i * 0.5) * 9); c.lineTo(-38 + i * 7, -20 - (i % 3) * 6); } }); },
  (g, on) => { solid(g, box(-32, -42, 64, 42, 3), '#f0c8b8', { d: 2 }); g.fillStyle = '#d9566a'; g.fillRect(-5, -42, 10, 42); solid(g, box(-38, -52, 76, 13, 4), '#d9566a', { d: 1.8 }); for (const s of [-1, 1]) solid(g, blob([0, -53], [s * 10, -76], [s * 32, -74], [s * 27, -54]), '#e8798c', { d: 1.8 }); g.fillStyle = on ? '#ffe09a' : '#7c5a66'; for (const x of [-24, 12]) g.fillRect(x, -30, 12, 14); ember(g, 0, -20, 50, on); },
  (g, on) => { solid(g, box(-34, -44, 68, 44, 3), '#7fb8a4', { d: 2 }); g.fillStyle = on ? '#ffdc96' : '#4c5a54'; g.fillRect(-26, -24, 32, 18); solid(g, box(12, -26, 15, 26, 2), '#8a4a34', { d: 1.2 }); for (let i = 0; i < 6; i++) solid(g, box(-39 + i * 13, -45, 13, 14, [0, 0, 6, 6]), i % 2 ? '#fbecd2' : '#e07a66', { d: 1 }); at(g, 0, -45, 1.15, (q) => { solid(q, box(-13, -24, 24, 24, [2, 2, 9, 9]), '#fff0d8', { d: 1.6 }); line(q, '#fff0d8', 4, (c) => c.arc(13, -13, 6, -1.4, 1.4)); line(q, 'rgba(255,255,255,.8)', 2.4, (c) => { for (const x of [-6, 3]) { c.moveTo(x, -28); c.quadraticCurveTo(x + 5, -34, x, -40); } }); }); ember(g, -8, -16, 50, on); },
  (g, on) => { solid(g, box(-36, -40, 72, 40, 3), '#c8574a', { d: 2 }); solid(g, poly([-40, -38], [-40, -58], [-14, -40], [-14, -58], [12, -40], [12, -58], [40, -38]), '#7c4a26', { d: 1.6 }); g.fillStyle = on ? '#ffe09a' : '#5a4038'; for (const x of [-28, 14]) g.fillRect(x, -27, 14, 13); at(g, 0, -20, 1, (q) => { q.translate(0, -13); cog('#f0c763')(q); }); at(g, 26, -58, 1.2, (q) => { q.translate(0, -13); cog('#4a86a8')(q); }); ember(g, 0, -20, 50, on); },
  (g, on) => { for (const [x, W, H, c] of [[-26, 34, 50, '#4a3260'], [24, 32, 60, '#5c3a6c']]) { solid(g, box(x - W / 2, -H, W, H, 2), c, { d: 2 }); solid(g, poly([x - W * 0.66, -H + 3], [x, -H - 17], [x + W * 0.66, -H + 3]), '#2c2048', { d: 1.4 }); g.fillStyle = on ? '#ffc873' : '#30244c'; for (const y of [-H + 12, -H + 32]) g.fillRect(x - 5, y, 10, 12); } line(g, '#1c1236', 1.6, (c) => { c.moveTo(-26, -44); c.quadraticCurveTo(0, -26, 24, -48); }); for (const [x, y, c] of [[-13, -38, '#ee6a48'], [0, -35, '#f5b04a'], [13, -38, '#e87a8a']]) { at(g, x, y, 0.5, lamp(c)); ember(g, x, y + 7, 24, on); } },
  (g, on) => { solid(g, poly([-40, 0], [-3, -56], [5, -56], [42, 0]), '#e8803c', { d: 2.4 }); solid(g, poly([-20, 0], [0, -50], [20, 0]), on ? '#ffd98a' : '#8a5a40', { d: 1.4 }); solid(g, poly([1, -56], [1, -70], [15, -64]), '#c8413b', { d: 1 }); ember(g, 0, -16, 56, on); },
  (g, on) => { solid(g, box(16, -70, 13, 36, 2), '#7a7480', { d: 1.6 }); for (let i = 0; i < 4; i++) solid(g, box(-36, -10 - i * 10, 72, 10, 5), i % 2 ? '#8a5230' : '#a0643a', { d: 1.4 }); solid(g, poly([-46, -38], [0, -72], [46, -38]), '#6a3c24', { d: 1.8 }); solid(g, blob([-52, -36], [-24, -62], [0, -84], [24, -62], [52, -36], [24, -46], [0, -60], [-24, -46]), '#f6f9f9', { d: 1.8, shade: 0.12 }); g.fillStyle = on ? '#ffc873' : '#4a3a3a'; g.fillRect(-26, -28, 15, 14); solid(g, box(4, -28, 15, 28, 2), '#5a3324', { d: 1.2 }); ember(g, -18, -20, 50, on); },
  (g, on) => { // 출발장: 작업장과 하늘을 가리키는 별 푯말
    solid(g, box(-30, -36, 50, 36, 3), '#a84a3c', { d: 2 }); solid(g, poly([-30, -34], [-5, -58], [20, -34]), '#a84a3c', { d: 1.6 });
    solid(g, blob([-39, -30], [-22, -46], [-5, -70], [12, -46], [29, -30], [12, -38], [-5, -54], [-22, -38]), '#e4ebfb', { d: 1.8, shade: 0.14 });
    solid(g, box(-18, -26, 26, 26, [13, 13, 0, 0]), on ? '#ffd98a' : '#4a3a5a', { d: 1.6 }); g.fillStyle = on ? '#4c8a5e' : '#3a3450'; g.fill(blob([-13, 0], [-13, -11], [-5, -18], [3, -11], [3, 0]));
    line(g, '#7a4a34', 4.4, (c) => { c.moveTo(-50, 2); c.lineTo(-50, -46); }); at(g, -50, -40, 1, (q) => solid(q, poly([15, -5], [-8, -5], [-16, 1], [-8, 7], [15, 7]), '#e0a84c', { d: 1.4 }), 0.62); solid(g, starShape(-50, -62, 8.4, 0.54), on ? '#ffcf6b' : '#8a7c74', { d: 1.2 });
    ember(g, -5, -14, 50, on); ember(g, -50, -62, 24, on); },
];
/** 이정표가 서는 자리. 가지 끝 위의 빈 틈에 왼쪽·오른쪽 번갈아 놓는다 */
function markAt(w, treeW, b) {
  const side = b.id % 2 ? 1 : -1, roomy = w > treeW + 160, k = roomy ? 1.35 : clamp(w / 390, 0.82, 1.35) * (b.id > 7 ? 1 : 0.86);
  const away = roomy ? treeW / 2 + 74 : w / 2 - 36 * k;
  return { x: w / 2 + side * away, y: groundOf(b), k, side };
}
const groundOf = (b) => lerp(b.top, b.bottom, b.id === 9 ? 0.74 : b.id === 8 ? 0.44 : 0.36);
// 9층은 이정표가 선 언덕에서 양옆으로 내려온다. 넓은 화면에서 아래층까지 가로지르지 않게 깊이를 묶는다
const PEAK_DROP = 140;
const peakX = (w) => (w > 800 ? w / 2 + 414 : w);
const slope = (b, w, x) => groundOf(b) + Math.sin(x / 64 + b.id * 1.9) * 5 + (b.id === 9 ? Math.min(PEAK_DROP, Math.max(0, Math.abs(x - peakX(w)) - 60) * 0.42) : 0);

// ── 뒤의 산비탈: 한 장으로 이어진 하늘과 계단 ──
export function paintClimb(g, w, treeW, bands, { reached, ground }) {
  const height = bands[0].bottom, stops = [];
  bands.forEach((b, i) => { stops.push([clamp(lerp(b.top, Math.min(b.bottom, ground), 0.5) / height, 0, 1), LOOKS[i].sky]); });
  wash(g, 0, 0, w, height, [[0, '#090a22'], ...stops.reverse(), [1, '#1a2748']]);
  const r = random(9), starry = bands[6].bottom; // 별은 높은 층에만 촘촘하다
  for (let i = 0; i < clamp(w / 1.6, 160, 620); i++) { const y = r() ** 1.5 * starry; g.fillStyle = rgba(C.snow, (0.25 + r() * 0.65) * (1 - y / starry)); g.fill(oval(r() * w, y, 0.5 + r() * 1.1)); }
  milkyWay(g, 0, 0, w, bands[8].bottom, 41, 1.1);
  for (let i = bands.length - 1; i > 0; i--) paintTerrace(g, w, treeW, bands[i], LOOKS[i], bands[i].id <= reached);
  const low = bands[0], far = ground - 150, haze = LOOKS[0]; // 맨 아래: 골목 뒤 언덕
  const f = g.createLinearGradient(0, low.top, 0, ground); f.addColorStop(0, rgba(haze.sky, 0)); f.addColorStop(0.45, haze.sky); f.addColorStop(1, '#1c2a4c'); g.fillStyle = f; g.fillRect(0, low.top, w, height - low.top);
  ridge(g, w, height, '#33476c', (x) => far + Math.sin(x / 90) * 22 + Math.sin(x / 34) * 7); ridge(g, w, height, haze.land, (x) => far + 60 + Math.sin(x / 70 + 1) * 16);
}
function paintTerrace(g, w, treeW, b, look, on) {
  const end = b.bottom + 40, top = groundOf(b) - 10;
  g.save(); g.beginPath(); g.moveTo(0, end); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, slope(b, w, x)); g.lineTo(w + 8, end); g.closePath();
  const f = g.createLinearGradient(0, top, 0, end); f.addColorStop(0, look.land); f.addColorStop(0.5, rgba(look.land, 0.75)); f.addColorStop(1, rgba(look.land, 0)); g.fillStyle = f; g.fill(); g.restore();
  line(g, rgba(look.white, 0.85), 4, (c) => { for (let x = -4; x <= w + 8; x += 8) c.lineTo(x, slope(b, w, x)); }); // 눈 덮인 가장자리
  const m = markAt(w, treeW, b), r = random(b.id * 7);
  if (b.id === 9) for (const q of padLamps(w, b, m)) { line(g, '#3a2a3c', 2.4, (c) => { c.moveTo(q.x, q.y + 12); c.lineTo(q.x, q.y); }); g.fillStyle = on ? '#e8a04a' : '#5a5278'; g.fill(oval(q.x, q.y, 3.6)); }
  if (b.id !== 9) for (let i = 0; i < clamp(w / 60, 5, 26); i++) { const x = r() * w, s = 22 + r() * 24; if (Math.abs(x - m.x) > 56 * m.k) pine(g, x, slope(b, w, x) + 5, s, mix(look.leaf[1], look.land, 0.35), look.snow * 0.8); }
  at(g, m.x, slope(b, w, m.x) + 4, m.k, (q) => MARKS[b.id - 1](q, on));
}
// 9층 비탈의 활주로 등. 이정표 옆에서 트리 쪽으로 내려간다
const padLamps = (w, b, m) => Array.from({ length: 5 }, (_, i) => { const x = m.x - m.side * (74 + i * 24) * m.k; return { x, y: slope(b, w, x) - 13 }; });
const VEIL = 0.42; // 구운 안개 밑에서 움직이는 것은 이만큼만 비친다
// 오로라는 천천히 움직이므로 1배 도화지에 초당 AURORA_FPS번만 그리고, 매 프레임에는 그 한 장만 옮긴다
const AURORA_FPS = 15;
let sheet = null;
function drawHillAurora(ctx, w, hill, t, alpha) {
  const tall = (hill.bottom - hill.top) * 1.15, H = Math.ceil(tall * 1.6), base = tall * 1.35, tick = Math.floor(t * AURORA_FPS);
  if (sheet?.w !== w || sheet.H !== H) { if (sheet) sheet.canvas.width = sheet.canvas.height = 0; sheet = { w, H, tick: null, canvas: canvasOf(w, H) }; }
  if (sheet.tick !== tick) {
    const g = sheet.canvas.getContext('2d');
    g.clearRect(0, 0, w, H); aurora(g, { y: base, w, tall, step: Math.max(11, w / 110) }, tick / AURORA_FPS); sheet.tick = tick;
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= alpha; ctx.drawImage(sheet.canvas, 0, groundOf(hill) - 4 - base); ctx.restore();
}
/** 비탈에서 움직이는 것은 셋뿐: 7층의 오로라, 4·8층의 연기, 9층의 반짝임과 활주로 등 */
export function drawClimbLife(ctx, w, treeW, bands, t, { reached, view }) {
  const seen = (b) => b.bottom > view.top && b.top < view.bottom;
  const hill = bands[6]; if (seen(hill)) drawHillAurora(ctx, w, hill, t, hill.id > reached ? 0.85 * VEIL : 0.85);
  for (const [i, dx, dy] of [[3, 0, -92], [7, 22, -82]]) { const b = bands[i]; if (!seen(b) || b.id > reached) continue; const m = markAt(w, treeW, b); for (let k = 0; k < 3; k++) { const q = (t * 0.22 + k / 3) % 1; ctx.fillStyle = `rgba(246,246,246,${(0.5 * Math.sin(q * Math.PI)).toFixed(3)})`; ctx.fill(oval(m.x + (dx + Math.sin(q * 4 + k) * 5) * m.k, m.y + (dy - q * 26) * m.k, (3 + q * 6) * m.k)); } }
  const sky = bands[8], veil = sky.id > reached ? VEIL : 1; if (!seen(sky)) return;
  if (veil === 1) padLamps(w, sky, markAt(w, treeW, sky)).forEach((q, i) => glow(ctx, q.x, q.y, 15, '#ffb24a', 0.25 + 0.75 * Math.max(0, 1 - ((((t * 0.62 + i / 5) % 1) + 1) % 1) * 2.4)));
  const r = random(23); for (let i = 0; i < 14; i++) { const x = r() * w, y = r() * sky.bottom * 0.9, a = Math.sin(t * (0.8 + r()) + i) * 0.5 + 0.5, R = 2 + a * 3.4; ctx.fillStyle = rgba('#fff6da', (0.2 + a * 0.7) * veil); ctx.fill(poly([x, y - R], [x + R * 0.24, y], [x, y + R], [x - R * 0.24, y])); ctx.fill(poly([x - R, y], [x, y - R * 0.24], [x + R, y], [x, y + R * 0.24])); }
}

// ── 아직 못 간 층의 안개 ──
export function paintFog(g, w, bands, reached) {
  const edge = bands[reached].bottom, stops = [];
  for (let i = bands.length - 1; i >= reached; i--) { const b = bands[i]; stops.push([lerp(b.top, b.bottom, 0.5) / edge, rgba(LOOKS[i].mist, i === reached ? 0.5 : 0.62)]); }
  wash(g, 0, 0, w, edge, [[0, rgba(LOOKS[8].mist, 0.3)], ...stops, [1, rgba(LOOKS[reached].mist, 0)]]);
}
// 구름 넷이 이어지는 무늬 한 장을 되풀이해 옮긴다
const PUFF = 110, CLOUD = { w: PUFF * 4, h: 114 };
let cloud = null;
function cloudOf(color) {
  if (cloud?.color === color) return cloud.canvas;
  const canvas = canvasOf(CLOUD.w, CLOUD.h), g = canvas.getContext('2d');
  for (let i = -3; i < 4; i++) for (const [x, y, r] of [[44, 48, 30], [80, 38, 36], [116, 48, 30]]) {
    at(g, i * PUFF, 12 + Math.sin(((i + 4) % 4) * 2.1) * 12, 1, (q) => { q.scale(230 / 160, 90 / 80); const f = q.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, rgba(mix(color, '#ffffff', 0.25), 0.5)); f.addColorStop(1, rgba(color, 0)); q.fillStyle = f; q.fillRect(0, 0, 160, 80); });
  }
  cloud = { color, canvas };
  return canvas;
}
export function drawFogEdge(ctx, w, y, color, t) {
  const tile = cloudOf(color);
  for (let x = ((t * 7) % CLOUD.w) - CLOUD.w; x < w; x += CLOUD.w) ctx.drawImage(tile, x, y - 74, CLOUD.w, CLOUD.h);
}

// ── 마흔 판을 다 깨면: 꼭대기 별을 도는 썰매. front가 거짓이면 별 뒤, 참이면 별 앞에 있을 때만 그린다 ──
export function drawOrbit(ctx, x, y, R, t, front) {
  const a = t * 0.75, spot = (v) => ({ x: x + Math.cos(v) * R * 2.75, y: y + Math.sin(v) * R * 0.92 + Math.cos(v) * R * 0.2, near: Math.sin(v) >= 0 });
  starTrail(ctx, (i) => { const p = spot(a - 0.42 - i * 0.09); return p.near === front ? p : null; }, 20, R * 0.15, t);
  const q = spot(a); if (q.near !== front) return;
  const turn = -Math.sin(a), wide = Math.sign(turn || 1) * Math.max(0.3, Math.abs(turn) ** 0.6), depth = 0.86 + Math.sin(a) * 0.14;
  drawTeam(ctx, q.x, q.y, R / 62, { turn: wide, zoom: depth, tilt: -0.08, rider: true });
}
