// 터지고 녹고 풀리는 효과. 좌표와 크기는 장치 픽셀, 시간(dt)은 초.
import { TONES } from './ornaments.js';
import { COLOR, CREAM, newCanvas, star } from './paint.js';

export const MAX_BITS = 300;          // 날아다니는 조각
const MAX_SHAPES = 140, MAX_WORDS = 8; // 고리·전구 줄, 글씨
const TAU = Math.PI * 2;
const BULBS = ['#ffcf5e', '#ff7d62', '#7fd0ff', '#9ed8a2'];
const PARTY = ['#d0443d', '#3f9464', '#f2b03c', '#86c3e6', '#8b64ae', CREAM];
const FONT = '"Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", system-ui, sans-serif';
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const spread = (a, b) => a + Math.random() * (b - a);
const easeOut = (k) => 1 - (1 - k) ** 3;

// ---- 조각 모양. 원점에 반지름 r로 그린다
const BIT = {
  chip(ctx, r) { ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, 0, 0, TAU); ctx.fill(); },
  star(ctx, r, color) { star(ctx, 0, 0, r * 1.3, color); },
  shard(ctx, r) { ctx.beginPath(); ctx.moveTo(0, -r * 1.4); ctx.lineTo(r * 0.7, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.7, 0); ctx.fill(); },
  scrap(ctx, r) { ctx.beginPath(); ctx.moveTo(-r, -r * 0.7); ctx.lineTo(r * 0.8, -r); ctx.lineTo(r, r * 0.6); ctx.lineTo(0, r * 0.4); ctx.lineTo(-r * 0.8, r); ctx.fill(); },
  puff(ctx, r, color) { ctx.fillStyle = color; for (const [x, y, k] of [[-0.6, 0.2, 0.7], [0.55, 0.25, 0.75], [0, -0.35, 0.85]]) { ctx.beginPath(); ctx.arc(x * r, y * r, k * r, 0, TAU); ctx.fill(); } },
  curl(ctx, r, color) { ctx.strokeStyle = color; ctx.lineWidth = r * 0.65; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 1.6, 0); ctx.bezierCurveTo(-r * 0.8, -r * 1.8, r * 0.4, r * 1.8, r * 1.6, 0); ctx.stroke(); },
};
// 조각은 모양과 색마다 한 번만 그려 두고 도장처럼 찍는다
const STAMP = 64, STAMP_R = 18, stamps = new Map();
function stampOf(shape, color) {
  const key = shape + color;
  if (!stamps.has(key)) {
    const c = newCanvas(STAMP), ctx = c.getContext('2d');
    ctx.translate(STAMP / 2, STAMP / 2); ctx.fillStyle = color;
    BIT[shape](ctx, STAMP_R, color);
    stamps.set(key, c);
  }
  return stamps.get(key);
}
// ---- 자취 모양. k는 0→1
const SHAPE = {
  ring(ctx, o, k) {
    ctx.globalAlpha = (1 - k) * 0.85; ctx.strokeStyle = o.color; ctx.lineWidth = Math.max(1, o.width * (1 - k));
    ctx.beginPath(); ctx.arc(o.x, o.y, o.r * (0.25 + 0.75 * easeOut(k)), 0, TAU); ctx.stroke();
  },
  wire(ctx, o, k) { // 가운데서 양끝으로 켜지는 전구 줄
    const grow = Math.min(1, k * 2.6), fade = Math.min(1, (1 - k) * 2.4);
    ctx.lineCap = 'round';
    for (const [w, a, c] of [[0.5, 0.28, COLOR.lamp], [0.2, 0.6, '#ffe3a0'], [0.07, 1, '#fffaf0']]) {
      ctx.globalAlpha = fade * a; ctx.strokeStyle = c; ctx.lineWidth = o.size * w;
      ctx.beginPath(); ctx.moveTo(o.x + (o.x0 - o.x) * grow, o.y + (o.y0 - o.y) * grow); ctx.lineTo(o.x + (o.x1 - o.x) * grow, o.y + (o.y1 - o.y) * grow); ctx.stroke();
    }
  },
  glow(ctx, o, k) { // 등불 둘레로 번지는 빛
    const r = o.r * (0.5 + easeOut(k) * 0.5), g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, r);
    g.addColorStop(0, 'rgba(255,240,190,.95)'); g.addColorStop(0.4, 'rgba(255,194,92,.5)'); g.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.globalAlpha = Math.min(1, (1 - k) * 2); ctx.fillStyle = g; ctx.fillRect(o.x - r, o.y - r, r * 2, r * 2);
  },
  shaft(ctx, o, k) { // 등불에서 끝으로 갈수록 넓어지는 빛줄기
    const go = easeOut(Math.min(1, k * 2.2)), x = o.x + (o.x1 - o.x) * go, y = o.y + (o.y1 - o.y) * go;
    const long = Math.hypot(o.x1 - o.x, o.y1 - o.y) || 1, nx = -(o.y1 - o.y) / long, ny = (o.x1 - o.x) / long;
    ctx.fillStyle = COLOR.lamp;
    for (const [near, far, a] of [[0.2, 0.5, 0.35], [0.12, 0.32, 0.45], [0.05, 0.13, 0.9]]) {
      const n = near * o.size, f = near * o.size + (far - near) * o.size * go;
      ctx.globalAlpha = Math.min(1, (1 - k) * 2) * a; if (a > 0.8) ctx.fillStyle = '#fff6d2';
      ctx.beginPath(); ctx.moveTo(o.x + nx * n, o.y + ny * n); ctx.lineTo(x + nx * f, y + ny * f); ctx.lineTo(x - nx * f, y - ny * f); ctx.lineTo(o.x - nx * n, o.y - ny * n); ctx.fill();
    }
  },
  twinkle(ctx, o, k) { // 네 갈래 별빛이 커졌다 사그라든다
    const r = o.size * 0.75 * Math.sin(Math.min(1, k * 1.15 + 0.12) * Math.PI);
    ctx.globalAlpha = 1; ctx.fillStyle = '#fff6d2';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + k * 0.5, q = Math.max(0, i % 2 ? r * 0.2 : r); ctx.lineTo(o.x + Math.cos(a) * q, o.y + Math.sin(a) * q); }
    ctx.fill();
  },
  roll(ctx, o, k) {
    const go = Math.min(1, k * 1.25), x = o.x + (o.x1 - o.x) * go, y = o.y + (o.y1 - o.y) * go, r = o.size * o.wide * (0.42 + go * 0.2);
    ctx.globalAlpha = Math.min(1, (1 - k) * 5);
    ctx.fillStyle = '#7d9fbc'; ctx.beginPath(); ctx.arc(x, y, r + o.size * 0.04, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f6f4ec'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#b9d2e2'; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = go * 11 + i * TAU / 3; ctx.beginPath(); ctx.arc(x, y, r * 0.6, a, a + 1.1); ctx.stroke(); }
  },
  thread(ctx, o, k) { // 스노볼에서 장식 하나하나로 날아가는 별
    const go = easeOut(Math.min(1, k * 1.7)), x = o.x + (o.x1 - o.x) * go, y = o.y + (o.y1 - o.y) * go;
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#ffe3a0'; ctx.lineWidth = o.size * 0.09;
    ctx.beginPath(); ctx.moveTo(o.x + (x - o.x) * k, o.y + (y - o.y) * k); ctx.lineTo(x, y); ctx.stroke();
    ctx.globalAlpha = Math.min(1, (1 - k) * 3); star(ctx, x, y, o.size * 0.33, '#5a3009'); star(ctx, x, y, o.size * 0.26, COLOR.lamp);
  },
};

export function createEffects({ reducedMotion = false } = {}) {
  let bits = [], shapes = [], words = [];

  function bit(shape, x, y, r, color, { speed = 0, angle = spread(0, TAU), life = 0.6, gravity = 0, delay = 0, sway = 0, lift = 0 } = {}) {
    if (bits.length >= MAX_BITS) return;
    bits.push({ art: stampOf(shape, color), x, y, r, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - lift, gravity, life, age: -delay, rot: spread(0, TAU), spin: spread(-7, 7), sway });
  }
  function shape(type, life, o) { if (shapes.length < MAX_SHAPES) shapes.push({ type, life, age: 0, ...o }); }
  // 움직임을 줄인 화면에서는 날리는 조각 대신 옅어지는 고리만 남긴다
  // 판 전체가 터질 때는 남은 자리에 맞춰 칸마다 조금씩 덜 날려, 마지막 칸까지 빠짐없이 터지게 한다
  const share = (n) => Math.max(1, Math.min(n, Math.floor((MAX_BITS - bits.length) / 30)));
  function burst(n, x, y, size, make) { if (!reducedMotion) for (let i = 0, m = share(n); i < m; i++) make(i, x + spread(-0.18, 0.18) * size, y + spread(-0.18, 0.18) * size); }
  const ring = (x, y, r, color, size, life = 0.34) => shape('ring', life, { x, y, r, color, width: size * 0.13 });

  function pop(x, y, kind, size) {
    const t = TONES[kind], colors = t ? [t.main, t.pale, t.main, CREAM] : [COLOR.lamp, CREAM];
    ring(x, y, size * 0.55, t ? t.pale : COLOR.lamp, size);
    burst(7, x, y, size, (i, px, py) => bit(i < 5 ? 'chip' : 'star', px, py, size * spread(0.07, 0.13), colors[i % colors.length], { speed: size * spread(1.4, 3.4), lift: size * 1.2, gravity: size * 9, life: spread(0.35, 0.6) }));
  }
  function ice(x, y, size) {
    ring(x, y, size * 0.6, '#e4f5fb', size);
    burst(7, x, y, size, (i, px, py) => bit('shard', px, py, size * spread(0.06, 0.13), i % 2 ? '#e9f7fc' : '#86c3e6', { speed: size * spread(1.2, 2.8), gravity: size * 7, life: spread(0.4, 0.65) }));
  }
  function paper(x, y, size) {
    ring(x, y, size * 0.6, '#f2d3a0', size);
    burst(8, x, y, size, (i, px, py) => bit('scrap', px, py, size * spread(0.08, 0.15), ['#cf9c62', '#f2d3a0', '#e2574c'][i % 3], { speed: size * spread(1.2, 3), lift: size * 1.6, gravity: size * 7, life: spread(0.5, 0.8), sway: size * 0.4 }));
  }
  function ribbon(x, y, size) {
    ring(x, y, size * 0.6, '#f7b6c8', size);
    burst(6, x, y, size, (i, px, py) => bit('curl', px, py, size * spread(0.09, 0.14), i % 2 ? '#e86a8d' : '#f7dfe0', { speed: size * spread(1, 2.4), lift: size * 1.8, gravity: size * 6, life: spread(0.6, 0.85), sway: size * 0.5 }));
  }
  function snow(x, y, size) {
    ring(x, y, size * 0.65, '#e4f5fb', size);
    burst(10, x, y, size, (i, px, py) => bit(i % 3 ? 'puff' : 'chip', px, py, size * spread(0.08, 0.17), i % 2 ? '#f6f9fa' : '#c3dcec', { speed: size * spread(0.8, 2.4), lift: size * 1.5, gravity: size * 7, life: spread(0.45, 0.7) }));
  }
  function spark(x, y, size) {
    ring(x, y, size * 0.7, COLOR.lamp, size, 0.45);
    if (reducedMotion) return;
    shape('twinkle', 0.6, { x, y, size });
    burst(8, x, y, size, (i, px, py) => bit('star', px, py, size * spread(0.07, 0.12), i % 2 ? '#ffd67c' : '#dfe8ff', { angle: i / 8 * TAU, speed: size * spread(1.2, 2.2), life: spread(0.5, 0.8) }));
  }
  function steam(x, y, size) {
    ring(x, y, size * 0.7, '#ffe3a0', size, 0.45);
    burst(9, x, y - size * 0.2, size, (i, px, py) => bit(i % 3 ? 'puff' : 'star', px, py, size * spread(0.1, 0.18), i % 3 ? '#fffaf0' : COLOR.lamp, { angle: -Math.PI / 2 + spread(-0.9, 0.9), speed: size * spread(0.8, 2.4), life: spread(0.65, 0.95), delay: i * 0.02, sway: size * 0.6 }));
  }
  // 막힌 데 없이 닿은 칸까지만 비춘다
  function lampLight(from, points, size) {
    shape('glow', 0.6, { x: from.x, y: from.y, r: size * 1.6 });
    for (const end of ['x', 'y'].flatMap((axis) => extent(from, points, axis, size))) shape('shaft', 0.55, { x: from.x, y: from.y, x1: end.x, y1: end.y, size });
    burst(10, from.x, from.y, size, (i, px, py) => bit('star', px, py, size * spread(0.07, 0.12), i % 2 ? COLOR.lamp : CREAM, { speed: size * spread(1.5, 3.4), life: spread(0.4, 0.6), gravity: size * 2 }));
  }
  function wire(from, ends, size) {
    const [a, b] = ends;
    shape('wire', 0.46, { x: from.x, y: from.y, x0: a.x, y0: a.y, x1: b.x, y1: b.y, size });
    const long = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(2, Math.round(long / size) * 2);
    if (reducedMotion) return;
    for (let i = 0; i <= n; i++) {
      const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n;
      bit('chip', x, y, size * 0.1, BULBS[i % 4], { speed: size * spread(0.3, 1.1), life: 0.5, gravity: size * 3, delay: Math.hypot(x - from.x, y - from.y) / size * 0.022 });
    }
  }
  const extent = (from, points, axis, size) => {
    const other = axis === 'x' ? 'y' : 'x', on = points.filter((p) => Math.abs(p[other] - from[other]) < size * 0.5).map((p) => p[axis]);
    return [Math.min(from[axis], ...on) - size * 0.4, Math.max(from[axis], ...on) + size * 0.4].map((v) => ({ [axis]: v, [other]: from[other] }));
  };
  function rolling(from, points, size, [dx, dy]) {
    const along = (p) => (p.x - from.x) * dx + (p.y - from.y) * dy;
    const far = Math.max(0, ...points.map(along)), x1 = from.x + dx * far, y1 = from.y + dy * far;
    // 굴러가는 길 옆으로도 닿으면 더 큰 눈덩이다
    const early = points.filter((p) => along(p) < size * 0.5 && along(p) > -size * 0.5);
    const wide = Math.max(1, ...early.map((p) => (Math.abs((p.x - from.x) * dy) + Math.abs((p.y - from.y) * dx)) / size * 1.1 + 0.6));
    if (reducedMotion) { ring(x1, y1, size * 1.5, '#ffffff', size); return; }
    shape('roll', 0.42, { x: from.x, y: from.y, x1, y1, size, wide });
    const n = 8 + Math.round(far / size) * 3;
    for (let i = 0; i < n; i++) bit('chip', from.x + dx * far * i / n, from.y + dy * far * i / n, size * spread(0.06, 0.14), i % 3 ? '#f6f4ec' : '#b9d2e2', { speed: size * spread(0.4, 1.6), life: 0.45, delay: i / n * 0.3, gravity: size * 3 });
    for (let i = 0; i < 12; i++) bit('chip', x1, y1, size * spread(0.08, 0.17), '#f6f4ec', { speed: size * spread(2, 4.4), life: 0.45, delay: 0.32, gravity: size * 6 });
  }
  function firework(x, y, size, r) {
    ring(x, y, r, COLOR.lamp, size * 2, 0.42); ring(x, y, r * 0.7, CREAM, size, 0.36);
    burst(16, x, y, size, (i, px, py) => bit(i % 2 ? 'curl' : 'star', px, py, size * spread(0.09, 0.14), PARTY[i % 6], { angle: i / 16 * TAU, speed: size * spread(2.4, 4.6), gravity: size * 6, life: spread(0.4, 0.65) }));
  }
  function beam(look, from, points = [], size = 44, dir = [0, 1]) {
    const reach = Math.max(size * 1.5, ...points.map((p) => Math.hypot(p.x - from.x, p.y - from.y) + size * 0.5));
    if (look === 'rowlights' || look === 'cross') wire(from, extent(from, points, 'x', size), size);
    if (look === 'collights' || look === 'cross') wire(from, extent(from, points, 'y', size), size);
    if (look === 'lantern') lampLight(from, points, size);
    if (look === 'gift') firework(from.x, from.y, size, reach);
    if (look === 'snowball' || look === 'roll') rolling(from, points, size, dir);
    if (look === 'globe') {
      ring(from.x, from.y, size * 1.4, COLOR.lamp, size * 1.5, 0.45);
      points.forEach((p) => (reducedMotion ? ring(p.x, p.y, size * 0.6, COLOR.lamp, size, 0.4) : shape('thread', 0.5, { x: from.x, y: from.y, x1: p.x, y1: p.y, size })));
    }
    if (look === 'all') {
      [1, 0.7, 0.4].forEach((k, i) => ring(from.x, from.y, reach * k, [COLOR.lamp, CREAM, '#86c3e6'][i], size * 4, 0.6));
      if (!reducedMotion) points.forEach((p) => bit('star', p.x, p.y, size * 0.17, pick(PARTY), { speed: size * 0.8, life: 0.5, delay: Math.hypot(p.x - from.x, p.y - from.y) / reach * 0.3 }));
    }
  }
  function text(str, x, y, size) {
    if (words.length >= MAX_WORDS) words = words.slice(1);
    words.push({ str: String(str), x, y, size, age: 0, life: 0.95 });
  }
  function confetti(w, h) {
    const unit = Math.min(w, h) / 9;
    if (reducedMotion) { ring(w / 2, h / 2, Math.min(w, h) * 0.45, COLOR.lamp, unit * 2, 0.8); return; }
    for (let i = 0; i < 120; i++) bit(['scrap', 'curl', 'star', 'chip'][i % 4], spread(0, w), spread(-h * 0.35, 0), unit * spread(0.12, 0.22), PARTY[i % 6], { angle: Math.PI / 2, speed: h * spread(0.22, 0.42), gravity: h * 0.1, life: spread(1.7, 2.6), delay: spread(0, 0.5), sway: unit * 1.2 });
  }

  function update(dt) {
    const older = (o) => ({ ...o, age: o.age + dt });
    const alive = (o) => o.age < o.life;
    // 조각은 매 프레임 수백 개라 새로 만들지 않고 제자리에서 옮긴다
    for (const b of bits) {
      b.age += dt;
      if (b.age < 0) continue;
      b.vy += b.gravity * dt; b.x += (b.vx + Math.cos(b.age * 6 + b.spin) * b.sway) * dt; b.y += b.vy * dt; b.rot += b.spin * dt;
    }
    if (bits.length) bits = bits.filter(alive);
    if (shapes.length) shapes = shapes.map(older).filter(alive);
    if (words.length) words = words.map(older).filter(alive);
  }
  function drawWord(ctx, w) {
    const k = w.age / w.life, grow = reducedMotion ? 1 : k < 0.18 ? 0.6 + 0.55 * (k / 0.18) : Math.max(1, 1.15 - (k - 0.18));
    ctx.font = `800 ${Math.round(w.size)}px ${FONT}`;
    const half = ctx.measureText(w.str).width * 0.58 + w.size * 0.15, wide = ctx.canvas.width;
    const x = half * 2 > wide ? wide / 2 : Math.min(wide - half, Math.max(half, w.x));
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - k) * 3);
    ctx.translate(x, Math.max(w.size, w.y - (reducedMotion ? 0 : easeOut(k) * w.size * 1.3)));
    ctx.scale(grow, grow);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#3a1e1c'; ctx.lineWidth = w.size * 0.24; ctx.strokeText(w.str, 0, 0);
    ctx.fillStyle = '#ffe3a0'; ctx.fillText(w.str, 0, 0);
    ctx.restore();
  }
  function draw(ctx) {
    if (!bits.length && !shapes.length && !words.length) return;
    ctx.save();
    for (const s of shapes) SHAPE[s.type](ctx, s, s.age / s.life);
    const m = ctx.getTransform(); // 판이 흔들리는 중이면 그 위에 얹는다
    for (const b of bits) {
      if (b.age < 0) continue;
      const s = b.r / STAMP_R, c = Math.cos(b.rot) * s, n = Math.sin(b.rot) * s;
      ctx.globalAlpha = Math.min(1, (1 - b.age / b.life) * 2.5);
      ctx.setTransform(m.a * c + m.c * n, m.b * c + m.d * n, m.c * c - m.a * n, m.d * c - m.b * n, m.a * b.x + m.c * b.y + m.e, m.b * b.x + m.d * b.y + m.f);
      ctx.drawImage(b.art, -STAMP / 2, -STAMP / 2);
    }
    ctx.restore();
    for (const w of words) drawWord(ctx, w);
  }
  function clear() { bits = []; shapes = []; words = []; }

  return {
    pop, ice, paper, ribbon, snow, spark, steam, beam, text, confetti, update, draw, clear,
    get busy() { return bits.length + shapes.length + words.length > 0; },
    get count() { return bits.length; },
  };
}
