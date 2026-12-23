// 7층 오로라 언덕(깊은 밤, 하늘의 빛 커튼) · 8층 눈보라 산장(통나무와 벽난로) · 9층 별빛 전망대(돔과 은하수)
import { C, lerp, random, mix, rgba, glow, canvasOf, path, oval, box, poly, blob, solid, line, wash, at, ridge, pine, snowfall, layer } from './scene-kit.js';

const TAU = Math.PI * 2;

// ───────── 7층 오로라 언덕 ─────────
const CURTAINS = [['#3ff0a8', '#1fb59a', '#7a4ad8'], ['#8ff57a', '#2fd0a0', '#c04ab8']];
let ribbons = null;
function curtain(k) { // 폭 1칸짜리 빛줄기 띠. 세로로 늘려 여러 줄을 이어 붙이면 커튼이 된다
  ribbons ??= CURTAINS.map(([low, mid, high]) => { const c = canvasOf(8, 128), g = c.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 128); f.addColorStop(0, rgba(high, 0)); f.addColorStop(0.35, rgba(high, 0.4)); f.addColorStop(0.7, rgba(mid, 0.62)); f.addColorStop(0.93, rgba(low, 0.95)); f.addColorStop(1, rgba(low, 0)); g.fillStyle = f; g.fillRect(0, 0, 8, 128); return c; });
  return ribbons[k];
}
/** 하늘의 빛 커튼. y는 아랫단의 높이, tall은 빛줄기 길이 */
export function aurora(ctx, { x = 0, y, w, tall, step = 9, alpha = 1 }, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const k of [1, 0]) for (let X = 0; X < w; X += step) {
    const q = X / 90 + k * 2.4, fold = Math.sin(q + t * 0.22) + Math.sin(q * 2.3 - t * 0.31) * 0.5, L = tall * (0.62 + 0.24 * Math.sin(q * 1.7 + t * 0.4) + 0.1 * Math.sin(X * 0.9 + k));
    ctx.globalAlpha = alpha * (0.4 + 0.3 * Math.sin(q * 3.1 + t * 0.6 + k) ** 2 + 0.12 * Math.sin(X * 1.7 + t));
    ctx.drawImage(curtain(k), x + X, y + fold * tall * 0.13 - k * tall * 0.24 - L, step + 0.6, L);
  }
  ctx.restore();
}
const hillAt = (m) => (m.wide ? m.tall * 0.5 : m.y1 + 40 * m.u);
export const auroraHill = {
  back(g, w, h, m) {
    const r = random(71), y = hillAt(m), u = m.u;
    wash(g, 0, 0, w, h, [[0, '#04121f'], [0.22, '#08303c'], [0.42, '#0f5450'], [1, '#0a2f3a']]);
    for (let i = 0; i < 110; i++) { g.fillStyle = `rgba(226,250,240,${0.3 + r() * 0.6})`; g.fill(oval(r() * w, r() * y, 0.5 + r() * 1.1)); }
    ridge(g, w, h, '#0d3d46', (x) => y - 26 * u + Math.sin(x / (80 * u)) * 20 * u + Math.sin(x / 33) * 5);
    ridge(g, w, h, '#17585a', (x) => y + 14 * u + Math.sin(x / (110 * u) + 2) * 16 * u);
    wash(g, 0, y + 40 * u, w, h, [[0, 'rgba(23,88,90,0)'], [0.3, '#1b5f62'], [1, '#0e3d48']]);
    const pines = m.wide ? [0.04, 0.12, 0.2, 0.77, 0.85, 0.93, 0.99] : [0.03, 0.12, 0.88, 0.97];
    pines.forEach((k, i) => pine(g, w * k, y + (30 + (i % 3) * 12) * u, (100 + (i % 2) * 34) * u, '#062430', 0.16));
  },
  front(g, w, H, m) {
    const y = H - m.foot, u = m.u;
    ridge(g, w, H, '#3f8c86', (x) => y - (m.low ? 12 : 40) * u + Math.sin(x / (90 * u) + 0.6) * 10 * u);
    pine(g, m.wide ? w - m.side * 0.12 : w * 0.97, y + 6 * u, 128 * u, '#08303a', 0.35); pine(g, m.wide ? w - m.side * 0.34 : w * 0.82, y + 10 * u, 84 * u, '#0b3a42', 0.35);
    at(g, m.wide ? m.side * 0.78 : w * 0.24, y + 2 * u, u, (q) => { // 불 켜진 천막
      glow(q, 0, -36, 130, '#e0762c', 0.55); solid(q, poly([-66, 0], [-6, -92], [10, -92], [70, 0]), '#e8803c', { d: 3 }); solid(q, poly([-40, 0], [-4, -86], [32, 0]), '#ffcf7a', { d: 2, shade: 0.12 }); q.fillStyle = '#8a3f28'; q.fill(poly([-40, 0], [-4, -86], [-10, 0])); q.fillStyle = 'rgba(255,248,214,.75)'; q.fill(poly([-4, 0], [-3, -58], [20, 0]));
      line(q, '#f3e3c0', 1.6, (c) => { c.moveTo(-6, -90); c.lineTo(-84, 4); c.moveTo(10, -90); c.lineTo(88, 4); }); solid(q, poly([2, -92], [2, -112], [22, -104], [2, -98]), '#c8413b', { d: 1 });
    });
    at(g, m.wide ? w - m.side * 0.68 : w * 0.64, y + 4 * u, u, (q) => { // 갈림길 푯말
      solid(q, box(-4, -72, 8, 72, 2), '#6a4a38', { d: 1.4 }); solid(q, poly([-26, -70], [18, -70], [29, -61], [18, -52], [-26, -52]), '#a87a50', { d: 1.8 }); solid(q, poly([26, -46], [-16, -46], [-26, -38], [-16, -30], [26, -30]), '#8a6040', { d: 1.8 }); q.fillStyle = '#d6f0ea'; q.fill(blob([-28, -70], [-10, -76], [16, -75], [20, -69])); });
    ridge(g, w, H, '#b7dcd6', (x) => y - 2 + Math.sin(x / (70 * u)) * 7 * u);
    g.fillStyle = 'rgba(38,96,104,.4)'; for (let i = 0; i < 9; i++) g.fill(oval(w * (0.36 + i * 0.03) + (i % 2) * 7 * u, y + (12 + i * 7) * u, 4.4 * u, 2.6 * u)); // 천막으로 이어진 발자국
  },
  behind(ctx, w, h, t, m) { aurora(ctx, { y: m.wide ? m.tall * 0.46 : m.y1 + 6 * m.u, w, tall: m.wide ? m.tall * 0.48 : 210 * m.u, step: Math.max(8, w / 64) }, t); },
  live(ctx, w, h, t, m) {
    glow(ctx, m.wide ? m.side * 0.8 : w * 0.25, h - m.foot - 26 * m.u, 74 * m.u, '#ffb45e', 0.45 + Math.sin(t * 2.1) * 0.08);
    snowfall(ctx, { w, h }, t, { n: 12, fall: 7, size: 1.2, color: 'rgba(200,255,232,.65)' });
  },
};

// ───────── 8층 눈보라 산장 ─────────
const LOG = ['#9a5f38', '#8a5230', '#a56a40'];
const stormPanes = (w, m) => { const u = m.u, H = m.wide ? m.y1 * 0.72 : m.y1 - m.y0 - 34 * u, y = m.wide ? m.y0 + 24 : m.y0 + 14 * u; return m.wide ? [{ x: m.L - 62 * u, y, W: 124 * u, H }] : [{ x: w * 0.06, y, W: w * 0.27, H }, { x: w * 0.67, y, W: w * 0.27, H }]; };
const hearth = (w, m) => ({ x: m.wide ? w - m.side * 0.62 : w * 0.5, W: 108 * m.u, H: (m.low ? 74 : 92) * m.u });
function stones(g, x, y, W, H, u, seed) { // 막돌 쌓기
  const r = random(seed); g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.fillStyle = '#4a4450'; g.fillRect(x, y, W, H);
  for (let Y = y, i = 0; Y < y + H; Y += 25 * u, i++) for (let X = x - (i % 2) * 18 * u; X < x + W;) { const L = (26 + r() * 20) * u; solid(g, box(X + 1.5, Y + 1.5, L - 3, 22 * u, 8 * u), mix('#8d8790', ['#6f7484', '#a3958c'][i % 2], r()), { d: 1.8, rim: 0.2 }); X += L; }
  g.restore();
}
function snowshoe(g) { solid(g, oval(0, -8, 12, 27), '#b98352', { d: 1.6 }); g.fillStyle = '#e9dcc2'; g.fill(oval(0, -8, 8.4, 23)); line(g, '#a5713f', 1.3, (c) => { for (let i = -24; i <= 8; i += 7) { c.moveTo(-8, i); c.lineTo(8, i + 5); c.moveTo(8, i); c.lineTo(-8, i + 5); } }); line(g, '#b98352', 5, (c) => { c.moveTo(0, 18); c.lineTo(0, 34); }); }
export const lodge = {
  back(g, w, h, m) {
    const u = m.u, T = 32 * u;
    for (let y = 0, i = 0; y < h; y += T, i++) { // 가로로 쌓은 통나무
      wash(g, 0, y, w, T, [[0, '#5a321f'], [0.18, LOG[i % 3]], [0.45, mix(LOG[i % 3], '#d99a5c', 0.22)], [0.86, mix(LOG[i % 3], C.ink, 0.35)], [1, '#3a2018']]);
      const r = random(i + 3); g.fillStyle = 'rgba(50,24,14,.35)'; for (let k = 0; k < 2 + w / 400; k++) g.fill(oval(r() * w, y + T * (0.35 + r() * 0.3), 7 * u, 3 * u));
    }
    g.fillStyle = 'rgba(46,22,18,.34)'; g.fillRect(0, m.y1, w, h);
    for (const q of stormPanes(w, m)) {
      wash(g, q.x, q.y, q.W, q.H, [[0, '#8fb0cc'], [1, '#e4edf2']]);
      g.save(); g.beginPath(); g.rect(q.x, q.y, q.W, q.H); g.clip(); for (const [k, s] of [[0.2, 0.7], [0.75, 0.9]]) pine(g, q.x + q.W * k, q.y + q.H, q.H * s, '#7d9db4', 0.5); g.restore();
    }
    const f = hearth(w, m), W = m.wide ? f.W * 1.5 : 104 * u; stones(g, f.x - W / 2, 0, W, h, u, 8); g.fillStyle = 'rgba(40,24,30,.42)'; g.fillRect(f.x - W / 2, m.y1, W, h);
    const sy = m.wide ? m.y1 * 0.5 : lerp(m.y0, m.y1, 0.5), sx = f.x; for (const s of [-1, 1]) at(g, sx + s * 5 * u, sy, u * 1.25, snowshoe, s * 0.5);
    solid(g, box(-8, -8, w + 16, 22, 5), '#6a3c24', { d: 2.4 });
  },
  front(g, w, H, m) {
    const y = H - m.foot, u = m.u, f = hearth(w, m), O = f.W, W = O * 1.75, top = y - f.H - 34 * u;
    wash(g, 0, y - 8 * u, w, m.foot + 8 * u, [[0, '#7c4a30'], [1, '#3e241c']]); for (let x = -40; x < w; x += 74 * u) line(g, 'rgba(36,16,12,.35)', 2, (c) => { c.moveTo(x + (w / 2 - x) * 0.12, y - 8 * u); c.lineTo(x, H); });
    stones(g, f.x - W / 2, top, W, y - top, u, 19); solid(g, box(f.x - W / 2 - 10 * u, top - 8 * u, W + 20 * u, 15 * u, 4), '#7c4628', { d: 2.4 });
    const open = path((p) => { p.moveTo(f.x - O / 2, y); p.lineTo(f.x - O / 2, y - f.H * 0.62); p.quadraticCurveTo(f.x, y - f.H * 1.24, f.x + O / 2, y - f.H * 0.62); p.lineTo(f.x + O / 2, y); p.closePath(); }); solid(g, open, '#1d1016', { d: 3, rim: 0.12 });
    for (const [x, tilt] of [[-14, 0.14], [14, -0.16]]) at(g, f.x + x * u, y - 9 * u, u, (q) => { solid(q, box(-30, -7, 60, 14, 7), '#6a3f28', { d: 1.8 }); }, tilt);
    glow(g, f.x, y - 20 * u, 210 * u, '#c8561c', 0.62);
    if (m.wide && m.side < 60) return;
    at(g, m.wide ? m.side * 0.76 : w * 0.1, y + 2 * u, u, (q) => { // 장작더미
      for (const [i, n] of [4, 3, 2].entries()) for (let k = 0; k < n; k++) { const X = (k - (n - 1) / 2) * 23, Y = -11 - i * 19; solid(q, oval(X, Y, 11.5), '#7a4a2e', { d: 1.6 }); solid(q, oval(X, Y, 8), '#d9a870', { d: 1 }); line(q, 'rgba(130,76,40,.6)', 1.1, (c) => { c.moveTo(X + 4.6, Y); c.arc(X, Y, 4.6, 0, TAU); }); } });
    at(g, m.wide ? w - m.side * 0.12 : w * 0.89, y + 6 * u, u, (q) => { // 담요를 걸친 안락의자
      solid(q, box(-34, -86, 62, 74, 18), '#a5403a', { d: 3 }); solid(q, box(-40, -44, 78, 34, 12), '#bb4c42', { d: 2.6 }); solid(q, box(-46, -50, 16, 42, 8), '#8f3532', { d: 2 }); q.save(); q.clip(box(-20, -88, 38, 46, 6)); for (let i = 0; i < 5; i++) { q.fillStyle = ['#f0e0c0', '#3f7a6a'][i % 2]; q.fillRect(-20, -88 + i * 10, 38, 10); } q.restore(); for (const x of [-34, 26]) solid(q, box(x, -10, 9, 11, 2), '#5a3324', { d: 1 }); });
  },
  live(ctx, w, h, t, m) {
    const u = m.u, f = hearth(w, m), y = h - m.foot - 9 * u;
    for (const q of stormPanes(w, m)) { // 창밖의 눈보라
      ctx.save(); ctx.beginPath(); ctx.rect(q.x, q.y, q.W, q.H); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineCap = 'round'; const r = random(q.x | 0);
      for (let i = 0; i < 26; i++) { const z = 0.6 + r(), W = q.W + 60, X = q.x + W - ((r() * W + t * 170 * z) % W) - 10, Y = q.y + ((r() * q.H + t * 52 * z) % q.H); ctx.lineWidth = 1.1 * z * u; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + 13 * z * u, Y - 4 * z * u); ctx.stroke(); }
      ctx.fillStyle = `rgba(255,255,255,${(0.14 + Math.sin(t * 0.9) * 0.1).toFixed(3)})`; ctx.fillRect(q.x, q.y, q.W, q.H); ctx.restore();
      line(ctx, '#5a3220', 7 * u, (c) => c.rect(q.x, q.y, q.W, q.H)); line(ctx, '#5a3220', 4 * u, (c) => { c.moveTo(q.x + q.W / 2, q.y); c.lineTo(q.x + q.W / 2, q.y + q.H); c.moveTo(q.x, q.y + q.H / 2); c.lineTo(q.x + q.W, q.y + q.H / 2); });
      ctx.fillStyle = '#f2f6f5'; ctx.fill(blob([q.x - 2, q.y + q.H], [q.x + q.W * 0.2, q.y + q.H - 11 * u], [q.x + q.W * 0.6, q.y + q.H - 6 * u], [q.x + q.W + 2, q.y + q.H - 10 * u], [q.x + q.W + 2, q.y + q.H + 3], [q.x, q.y + q.H + 3]));
    }
    for (const [color, S, k] of [['#e0502c', 1, 0], ['#f59a3c', 0.72, 1], ['#ffe08a', 0.42, 2]]) { // 불꽃
      ctx.fillStyle = color; for (let i = -1; i <= 1; i++) { const H = f.H * S * (i ? 0.56 : 0.8) * (1 + Math.sin(t * 7 + i * 2 + k) * 0.12), W = f.W * 0.17 * (0.5 + S * 0.6), x = f.x + i * f.W * 0.21, lean = Math.sin(t * 5 + i + k) * 5 * u; ctx.beginPath(); ctx.moveTo(x - W, y - 6 * u); ctx.quadraticCurveTo(x - W, y - H * 0.5, x + lean, y - H); ctx.quadraticCurveTo(x + W, y - H * 0.5, x + W, y - 6 * u); ctx.quadraticCurveTo(x, y + 3 * u, x - W, y - 6 * u); ctx.fill(); }
    }
    glow(ctx, f.x, y - 26 * u, 170 * u, '#ff8a3c', 0.42 + Math.sin(t * 6.1) * 0.05 + Math.sin(t * 9.7) * 0.03);
    for (let i = 0; i < 5; i++) { const k = (t * 0.5 + i * 0.21) % 1; ctx.fillStyle = `rgba(255,190,90,${(1 - k).toFixed(3)})`; ctx.fill(oval(f.x + Math.sin(i * 4 + t) * 26 * u, y - k * f.H * 0.9, 1.6 * u)); }
  },
};

// ───────── 9층 별빛 전망대 ─────────
const STARS = ['#fff6da', '#bcd4ff', '#ffd2e4'];
/** 비스듬히 흐르는 은하수. 하늘 한 장(x, y, w, h)에 굽는다 */
export function milkyWay(g, x, y, w, h, seed = 90, rich = 1) {
  const r = random(seed), len = Math.hypot(w, h), a = Math.atan2(-h * 0.72, w);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + w / 2, y + h / 2); g.rotate(a);
  for (let i = 0; i < 46; i++) { const k = (r() - 0.5) * len, off = (r() + r() - 1) * h * 0.2; glow(g, k, off, h * (0.09 + r() * 0.13), ['#7a5ad0', '#c05aa8', '#4a78d8', '#e8a088'][i % 4], 0.2 * rich); }
  for (let i = 0; i < (len * h) / 420; i++) { const off = (r() + r() + r() - 1.5) * h * 0.24; g.fillStyle = rgba(STARS[i % 3], 0.25 + r() * 0.6); g.fill(oval((r() - 0.5) * len, off, 0.4 + r() * 0.8)); }
  g.restore();
}
const orrery = (w, m) => ({ x: m.wide ? m.L : w * 0.22, y: m.wide ? m.y1 * 0.6 : m.y0 + 52 * m.u, R: (m.wide ? 74 : 54) * m.u });
const slit = (w, m) => (m.wide ? { a: Math.max(0, m.side * 1.02), b: w - m.side * 0.98 } : { a: w * 0.13, b: w * 0.95 });
export const observatory = {
  back(g, w, h, m) {
    const u = m.u, r = random(99), s = slit(w, m), sky = m.wide ? h : m.y1 + 180 * u;
    wash(g, 0, 0, w, h, [[0, '#0a0a26'], [0.4, '#1c1746'], [1, '#120e2c']]);
    for (let i = 0; i < 130; i++) { g.fillStyle = rgba(STARS[i % 3], 0.3 + r() * 0.6); g.fill(oval(r() * w, r() * sky, 0.5 + r() * 1.1)); }
    milkyWay(g, -20, m.wide ? 0 : m.y0 - 40, w + 40, m.wide ? h * 0.8 : m.y1 - m.y0 + 130 * u, 90, 1.25);
    if (!m.wide) wash(g, 0, m.y1 + 10 * u, w, h, [[0, 'rgba(22,17,54,0)'], [0.18, '#1a1542'], [1, '#120e2c']]);
    // 열린 돔의 안쪽: 틈으로 하늘이 보이고 양옆은 휘어진 쇠살
    for (const [edge, out, dir] of [[s.a, -30, 1], [s.b, w + 30, -1]]) {
      const shell = path((p) => { p.moveTo(edge + dir * 46 * u, -10); p.quadraticCurveTo(edge - dir * 12 * u, h * 0.2, edge - dir * 14 * u, h); p.lineTo(out, h); p.lineTo(out, -10); p.closePath(); });
      solid(g, shell, '#3c3566', { d: 3, rim: 0.3 }); g.save(); g.clip(shell); for (let y = 40 * u; y < h; y += 66 * u) line(g, 'rgba(12,8,34,.4)', 3, (c) => { c.moveTo(out, y); c.quadraticCurveTo(edge, y - 26 * u, edge + dir * 50 * u, y - 46 * u); }); g.restore();
      line(g, '#c99a4c', 5 * u, (c) => { c.moveTo(edge + dir * 46 * u, -10); c.quadraticCurveTo(edge - dir * 12 * u, h * 0.2, edge - dir * 14 * u, h); });
      g.fillStyle = '#ffe0a0'; for (let i = 1; i < 12; i++) { const k = i / 12, q = 1 - k; g.fill(oval(q * q * (edge + dir * 46 * u) + 2 * q * k * (edge - dir * 12 * u) + k * k * (edge - dir * 14 * u), q * q * -10 + 2 * q * k * h * 0.2 + k * k * h, 1.7 * u)); }
    }
  },
  front(g, w, H, m) {
    const y = H - m.foot, u = m.u;
    wash(g, 0, y - 6, w, m.foot + 6, [[0, '#4a3f7a'], [1, '#1c1638']]);
    for (const [k, a] of [[1, 0.7], [0.72, 0.5], [0.42, 0.4]]) line(g, `rgba(230,184,96,${a})`, 2, (c) => c.ellipse(w / 2, y + m.foot * 0.62, Math.min(w * 0.48, 330) * k, m.foot * 0.52 * k, 0, 0, TAU)); // 바닥에 새긴 별자리판
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.fillStyle = '#e6b860'; g.fill(oval(w / 2 + Math.cos(a) * Math.min(w * 0.48, 330) * 0.86, y + m.foot * 0.62 + Math.sin(a) * m.foot * 0.45, 2.4)); }
    at(g, m.wide ? w - m.side * 0.5 : w * 0.72, y + 4 * u, u * (m.low ? 0.95 : 1.12), (q) => { // 놋쇠 망원경
      solid(q, poly([-9, -46], [9, -46], [30, 0], [-30, 0]), '#5a4a8a', { d: 2.6 }); solid(q, box(-38, -6, 76, 10, 4), '#40346a', { d: 1.6 });
      at(q, 0, -58, 1, (p) => { solid(p, box(-104, -19, 72, 38, 5), '#d9a04c', { d: 3 }); solid(p, box(-114, -23, 16, 46, 5), '#f0c778', { d: 2 }); solid(p, box(-36, -15, 74, 30, 4), '#b9803a', { d: 2.6 }); solid(p, box(34, -10, 34, 20, 4), '#d9a04c', { d: 2 }); solid(p, box(64, -7, 13, 14, 3), '#3c3566', { d: 1.4 }); for (const x of [-34, 32]) solid(p, box(x, -18, 7, 36, 3), '#f0c778', { d: 1.2 }); p.fillStyle = '#a8d0ff'; p.fill(oval(-113, 0, 4, 18)); }, 0.62);
      solid(q, oval(0, -56, 13), '#f0c778', { d: 2 }); });
    if (m.wide && m.side < 60) return;
    at(g, m.wide ? m.side * 0.8 : w * 0.19, y + 2 * u, u, (q) => { // 별 지도를 편 책상과 책
      solid(q, box(-48, -40, 96, 9, 3), '#7a5a8c', { d: 1.8 }); for (const x of [-40, 32]) solid(q, box(x, -32, 8, 32, 2), '#5a4270', { d: 1.4 });
      for (const [i, c] of ['#c8655a', '#e2ab45', '#5fa0c6'].entries()) solid(q, box(-42 + i * 3, -49 - i * 9, 40 - i * 5, 9, 2), c, { d: 1.2 });
      solid(q, path((p) => { p.moveTo(6, -40); p.lineTo(12, -66); p.lineTo(46, -66); p.lineTo(42, -40); p.closePath(); }), '#efe2c4', { d: 1.4 }); line(q, '#5a4a8a', 1.5, (c) => { c.moveTo(16, -48); c.lineTo(22, -58); c.lineTo(31, -53); c.lineTo(39, -61); }); });
  },
  live(ctx, w, h, t, m) {
    const u = m.u, r = random(17), s = slit(w, m);
    for (let i = 0; i < 16; i++) { const x = lerp(s.a + 20, s.b - 20, r()), y = m.wide ? r() * h * 0.7 : m.y0 + r() * (m.y1 - m.y0), a = Math.sin(t * (0.8 + r()) + i * 2) * 0.5 + 0.5, R = (3 + r() * 4) * u * (0.5 + a * 0.5); ctx.fillStyle = rgba(STARS[i % 3], 0.25 + a * 0.7); ctx.fill(poly([x, y - R], [x + R * 0.2, y - R * 0.2], [x + R, y], [x + R * 0.2, y + R * 0.2], [x, y + R], [x - R * 0.2, y + R * 0.2], [x - R, y], [x - R * 0.2, y - R * 0.2])); }
    const k = (t % 7) / 0.9; if (k < 1) { const x = lerp(s.b - 20, s.a + 60, k), y = (m.wide ? 10 : m.y0) + k * 90 * u; line(ctx, `rgba(255,246,218,${(Math.sin(k * Math.PI) * 0.9).toFixed(3)})`, 2.4, (c) => { c.moveTo(x, y); c.lineTo(x + 54 * u, y - 18 * u); }); }
    const q = orrery(w, m); // 천장에 매달린 행성 모형
    line(ctx, '#c99a4c', 2, (c) => { c.moveTo(q.x, 0); c.lineTo(q.x, q.y); }); glow(ctx, q.x, q.y, 48 * u, '#ffb45e', 0.75);
    const balls = [[0.42, 6, '#e0705a', 1.1], [0.7, 8, '#5fb08a', 0.62], [1, 10, '#8a78d8', 0.36]].map(([f, size, color, speed], i) => { const a = t * speed + i * 2.1; return { f, size, color, x: q.x + Math.cos(a) * q.R * f, y: q.y + Math.sin(a) * q.R * f * 0.34, back: Math.sin(a) < 0, ring: i === 2 }; });
    for (const b of balls) line(ctx, 'rgba(230,184,96,.75)', 1.5, (c) => c.ellipse(q.x, q.y, q.R * b.f, q.R * b.f * 0.34, 0, 0, TAU));
    const put = (b) => { solid(ctx, oval(b.x, b.y, b.size * u), b.color, { d: 1.6 }); if (b.ring) line(ctx, '#f0c778', 2, (c) => c.ellipse(b.x, b.y, b.size * 1.7 * u, b.size * 0.5 * u, -0.3, 0, TAU)); };
    balls.filter((b) => b.back).forEach(put); solid(ctx, oval(q.x, q.y, 12 * u), '#ffc25c', { d: 2 }); balls.filter((b) => !b.back).forEach(put);
  },
};
