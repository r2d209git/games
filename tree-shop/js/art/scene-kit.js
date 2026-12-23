// 배경과 손님이 함께 쓰는 붓: 무광 물감, 따뜻한 가장자리, 등불 번짐, 한 번 그려 두는 층.
export const C = {
  night: '#16243f', snow: '#f3f0e6', lamp: '#ffc25c', fir: '#2f6b4f', berry: '#c8413b',
  wood: '#8a5a3b', darkWood: '#4e3023', sky: '#7fb4d6', ink: '#2b1d1a',
};
const MAX_SCALE = 2;      // dpr 3에서도 캐시는 2배까지만(메모리)
const GLOW_PX = 128;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (v) => { const x = clamp(v, 0, 1); return x * x * (3 - 2 * x); };

export function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export function mix(a, b, t) {
  const A = rgb(a), B = rgb(b);
  return `#${A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join('')}`;
}
export function rgba(hex, a) { return `rgba(${rgb(hex).join(',')},${a})`; }

export function canvasOf(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

export function scaleOf(ctx) { const m = ctx.getTransform(); return clamp(Math.hypot(m.a, m.b), 1, MAX_SCALE); }

// 정적인 층은 이름마다 하나만 둔다. version(크기·켜진 수 등)이 같으면 다시 그리지 않는다.
const layers = new Map();
export function layer(ctx, name, version, w, h, paint, most = MAX_SCALE) {
  const scale = Math.min(scaleOf(ctx), most), key = `${version}|${w}|${h}|${scale}`, kept = layers.get(name);
  if (kept?.key === key) return kept.canvas;
  const canvas = canvasOf(w * scale, h * scale), g = canvas.getContext('2d');
  g.scale(scale, scale);
  paint(g);
  if (kept) kept.canvas.width = kept.canvas.height = 0; // iOS는 버린 캔버스의 메모리를 늦게 돌려준다
  layers.set(name, { key, canvas });
  return canvas;
}

const glows = new Map();
export function glow(ctx, x, y, r, color, alpha = 1) {
  if (alpha <= 0.003 || r <= 0) return;
  if (!glows.has(color)) {
    const c = canvasOf(GLOW_PX, GLOW_PX), g = c.getContext('2d'), half = GLOW_PX / 2;
    const fill = g.createRadialGradient(half, half, 0, half, half, half);
    fill.addColorStop(0, rgba(color, 0.95));
    fill.addColorStop(0.25, rgba(color, 0.45));
    fill.addColorStop(0.6, rgba(color, 0.12));
    fill.addColorStop(1, rgba(color, 0));
    g.fillStyle = fill;
    g.fillRect(0, 0, GLOW_PX, GLOW_PX);
    glows.set(color, c);
  }
  ctx.save();
  ctx.globalAlpha *= Math.min(1, alpha);
  ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(glows.get(color), x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function path(build) { const p = new Path2D(); build(p); return p; }
export const oval = (x, y, rx, ry = rx, rot = 0) => path((p) => p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2));
// roundRect는 옛 Safari에 없어 직접 그린다. r은 숫자 또는 [왼위, 오른위, 오른아래, 왼아래]
export function traceBox(p, x, y, w, h, r = 0) {
  const most = Math.min(w, h) / 2, [a, b, c, d] = (Array.isArray(r) ? r : [r, r, r, r]).map((v) => Math.min(v, most));
  p.moveTo(x + a, y); p.lineTo(x + w - b, y); p.quadraticCurveTo(x + w, y, x + w, y + b);
  p.lineTo(x + w, y + h - c); p.quadraticCurveTo(x + w, y + h, x + w - c, y + h);
  p.lineTo(x + d, y + h); p.quadraticCurveTo(x, y + h, x, y + h - d);
  p.lineTo(x, y + a); p.quadraticCurveTo(x, y, x + a, y); p.closePath();
}
export const box = (x, y, w, h, r = 0) => path((p) => traceBox(p, x, y, w, h, r));
export const poly = (...pts) => path((p) => { pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); });
// 점들을 지나는 둥근 닫힌 모양
export const blob = (...pts) => path((p) => {
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  p.moveTo(...mid(pts[pts.length - 1], pts[0]));
  pts.forEach((q, i) => p.quadraticCurveTo(...q, ...mid(q, pts[(i + 1) % pts.length])));
  p.closePath();
});

// 칠한 나무 장난감: 바탕색 + 오른쪽 아래 그늘 + 왼쪽 위 따뜻한 반사광
export function solid(ctx, shape, color, { d = 2, shade = 0.28, rim = 0.4 } = {}) {
  ctx.fillStyle = color;
  ctx.fill(shape);
  ctx.save();
  ctx.clip(shape);
  ctx.lineJoin = 'round';
  ctx.translate(-d, -d);
  ctx.strokeStyle = `rgba(43,22,30,${shade})`;
  ctx.lineWidth = d * 2.4;
  ctx.stroke(shape);
  ctx.translate(d * 1.5, d * 1.5);
  ctx.strokeStyle = `rgba(255,214,150,${rim})`;
  ctx.lineWidth = d * 1.1;
  ctx.stroke(shape);
  ctx.restore();
}

export function line(ctx, color, width, build) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  build(ctx);
  ctx.stroke();
}

// 위에서 아래로 물드는 네모. stops는 [자리, 색] 목록
export function wash(g, x, y, w, h, stops) {
  const fill = g.createLinearGradient(0, y, 0, y + h);
  for (const [k, color] of stops) fill.addColorStop(k, color);
  g.fillStyle = fill; g.fillRect(x, y, w, h);
}
// (x, y)를 원점으로, s배로 그린다
export function at(g, x, y, s, draw, rot = 0) {
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(s, s); draw(g); g.restore();
}
// 물결치는 능선: y(x) 아래를 모두 채운다
export function ridge(g, w, bottom, color, yAt, step = 10) {
  g.fillStyle = color; g.beginPath(); g.moveTo(0, bottom);
  for (let x = 0; x <= w + step; x += step) g.lineTo(x, yAt(x));
  g.lineTo(w + step, bottom); g.fill();
}
export function pine(g, x, y, s, color, snow = 0) {
  g.fillStyle = color;
  for (let i = 0; i < 3; i++) { const Y = y - s * (0.12 + i * 0.26), W = s * (0.34 - i * 0.075); g.fill(poly([x - W, Y], [x, Y - s * 0.44], [x + W, Y])); }
  g.fillRect(x - s * 0.04, y - s * 0.14, s * 0.08, s * 0.15);
  if (snow) for (let i = 0; i < 3; i++) { const Y = y - s * (0.12 + i * 0.26), W = s * (0.34 - i * 0.075); g.fillStyle = `rgba(232,240,243,${snow})`; g.fill(poly([x - W * 0.62, Y - s * 0.16], [x, Y - s * 0.45], [x + W * 0.3, Y - s * 0.3], [x, Y - s * 0.2], [x - W * 0.3, Y - s * 0.24])); }
}
// 떨어지는 눈. slant가 크면 바람에 눕는다
export function snowfall(ctx, { x = 0, y = 0, w, h }, t, { n = 24, fall = 18, slant = 0, size = 1.4, color = 'rgba(243,240,230,.75)', seed = 3 } = {}) {
  const r = random(seed), wrap = (v, m) => ((v % m) + m) % m;
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const z = 0.5 + r(), X = x + wrap(r() * w + t * slant * z + Math.sin(t * 0.7 + i) * 6, w), Y = y + wrap(r() * h + t * fall * z, h);
    ctx.moveTo(X + size * z, Y); ctx.arc(X, Y, size * z, 0, Math.PI * 2);
  }
  ctx.fill();
}
