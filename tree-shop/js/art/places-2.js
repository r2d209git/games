// 4층 코코아 카페(해 질 녘, 타일과 줄무늬 차양) · 5층 장난감 공방(톱니와 기차) · 6층 등불 골목(보랏빛 밤거리)
import { C, random, mix, glow, path, oval, box, poly, blob, solid, line, wash, at, ridge, snowfall, layer } from './scene-kit.js';

const TAU = Math.PI * 2;

// ───────── 4층 코코아 카페 ─────────
function steam(ctx, x, y, s, t, seed) {
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.28 + i / 3 + seed * 0.37) % 1, a = Math.sin(k * Math.PI) * 0.5, Y = y - k * s * 1.5, X = x + (i - 1) * s * 0.16;
    line(ctx, `rgba(255,248,236,${a.toFixed(3)})`, s * (0.09 + k * 0.1), (c) => { c.moveTo(X, Y); c.bezierCurveTo(X + s * 0.2, Y - s * 0.2, X - s * 0.2, Y - s * 0.36, X + Math.sin(t + i) * s * 0.08, Y - s * 0.56); });
  }
}
function mug(g, color, mark = '#fff3dc') { // 바닥 가운데가 원점, 폭 약 40
  line(g, mix(color, C.ink, 0.12), 6, (c) => c.arc(18, -16, 9, -1.5, 1.6));
  solid(g, box(-18, -32, 36, 32, [4, 4, 11, 11]), color, { d: 2.4 }); g.fillStyle = '#4d2a1c'; g.fill(oval(0, -31, 15.5, 4)); g.fillStyle = '#fff6e6'; for (const [x, y] of [[-6, -32], [3, -30.5], [8, -32.5]]) g.fill(oval(x, y, 3.6, 2.4));
  g.fillStyle = mark; g.fill(path((p) => { p.moveTo(0, -8); p.bezierCurveTo(-13, -17, -6, -25, 0, -19); p.bezierCurveTo(6, -25, 13, -17, 0, -8); }));
}
function cakes(g) { // 유리 진열장
  solid(g, box(-62, -78, 124, 78, 8), '#6b3b30', { d: 2.4 }); wash(g, -55, -70, 110, 62, [[0, '#ffe0a3'], [1, '#e8a86a']]);
  for (const y of [-40, -9]) { g.fillStyle = '#fff4df'; g.fillRect(-55, y, 110, 3); }
  for (const [x, c, top] of [[-38, '#c8655a', '#fff0dc'], [0, '#6b4030', '#e8b0a0'], [38, '#e8c070', '#c8413b']]) { solid(g, box(x - 13, -58, 26, 18, 3), c, { d: 1.2 }); solid(g, box(x - 13, -60, 26, 6, 3), top, { d: 0.8 }); g.fillStyle = '#c8413b'; g.fill(oval(x, -63, 3.2)); }
  for (const [x, c] of [[-40, '#a8693c'], [-14, '#d99a9a'], [13, '#8fb48a'], [40, '#a8693c']]) { solid(g, blob([x - 13, -9], [x - 12, -22], [x, -29], [x + 12, -22], [x + 13, -9]), c, { d: 1.4 }); }
  g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(poly([-50, -70], [-30, -70], [-48, -10], [-55, -10], [-55, -52]));
}
function brewer(g) { // 구리 코코아 기계
  solid(g, box(-42, -96, 84, 92, 12), '#b9653c', { d: 3 }); solid(g, box(-48, -104, 96, 13, 6), '#e0a25c', { d: 1.8 });
  solid(g, box(-34, -58, 68, 48, 5), '#4a2a24', { d: 1.6 }); solid(g, oval(-18, -76, 10), '#fff0d5', { d: 1.4 }); line(g, '#c8413b', 2, (c) => { c.moveTo(-18, -76); c.lineTo(-13, -81); });
  for (const [x, c] of [[6, '#c8413b'], [22, '#7fb4a0']]) solid(g, oval(x, -76, 5), c, { d: 1 });
  solid(g, box(-9, -60, 18, 14, 3), '#e0a25c', { d: 1.2 }); at(g, 0, -11, 0.72, (q) => mug(q, '#f4ead6', '#c8413b')); solid(g, box(-48, -10, 96, 10, 4), '#8d4a30', { d: 1.4 });
}
const awning = (w, m) => ({ y: m.wide ? 0 : m.y0 - 8, H: 46 * m.u, W: 34 * m.u });
const globes = (w, m) => (m.wide ? [m.L * 0.55, m.L * 1.25, w - m.side * 0.86, w - m.side * 0.3] : [w * 0.1, w * 0.5, w * 0.9]).map((x, i) => ({ x, y: awning(w, m).y + (i % 2 ? 78 : 96) * m.u }));
export const cafe = {
  back(g, w, h, m) {
    const u = m.u, T = 30 * u;
    wash(g, 0, 0, w, h, [[0, '#7fb8a4'], [0.45, '#5f9a8a'], [1, '#3f6f68']]);
    line(g, 'rgba(240,250,238,.2)', 1.6, (c) => { for (let y = 0, i = 0; y < h; y += T / 2, i++) { c.moveTo(0, y); c.lineTo(w, y); for (let x = (i % 2) * T * 0.5; x < w; x += T) { c.moveTo(x, y); c.lineTo(x, y + T / 2); } } });
    const a = awning(w, m), top = a.y + a.H * 0.6;
    // 노을이 지는 둥근 창
    const W = (m.wide ? 128 : 116) * u, H = (m.wide ? 150 : 128) * u, x = (m.wide ? m.L : w * 0.29) - W / 2, y = top;
    const glass = box(x, y - 20, W, H + 20, 10); g.save(); g.clip(glass); wash(g, x, y, W, H, [[0, '#d8637a'], [0.5, '#f59a5b'], [1, '#ffd98a']]);
    g.fillStyle = '#fff0c0'; g.fill(oval(x + W * 0.62, y + H * 0.66, 15 * u)); ridge(g, w, y + H, '#a85a68', (X) => y + H * 0.76 + Math.sin(X / (17 * u)) * 7 * u); ridge(g, w, y + H, '#7c4560', (X) => y + H * 0.88 + Math.sin(X / (23 * u) + 1) * 5 * u); g.restore();
    line(g, '#fff0d8', 6 * u, (c) => c.rect(x, y - 20, W, H + 20)); line(g, '#fff0d8', 3.4 * u, (c) => { c.moveTo(x + W / 2, y); c.lineTo(x + W / 2, y + H); c.moveTo(x, y + H * 0.5); c.lineTo(x + W, y + H * 0.5); });
    // 분필 메뉴판
    const X = m.wide ? w - m.side * 0.55 : w * 0.74; at(g, X, top + (m.wide ? 78 : 66) * u, u * (m.wide ? 1.05 : 1), (q) => {
      solid(q, box(-66, -52, 132, 104, 6), '#a8693c', { d: 2.4 }); q.fillStyle = '#2d3b38'; q.fill(box(-58, -44, 116, 88, 3));
      const chalk = 'rgba(255,248,230,.86)'; line(q, chalk, 2.6, (c) => { c.moveTo(-42, -10); c.lineTo(-38, 16); c.lineTo(-14, 16); c.lineTo(-10, -10); c.closePath(); c.moveTo(-10, -4); c.quadraticCurveTo(2, 0, -13, 9); for (const s of [-34, -26, -18]) { c.moveTo(s, -16); c.quadraticCurveTo(s + 5, -22, s, -28); } });
      for (const [i, L] of [34, 26, 38].entries()) line(q, ['#f4b8a8', chalk, '#ffd98a'][i], 2.6, (c) => { c.moveTo(12, -22 + i * 17); c.lineTo(12 + L, -22 + i * 17); });
    });
    for (let i = -1; i * a.W < w; i++) solid(g, box(i * a.W, a.y - 10, a.W, a.H + 10, [0, 0, a.W / 2, a.W / 2]), i % 2 ? '#fbecd2' : '#e07a66', { d: 1.8, shade: 0.16 });
    g.fillStyle = 'rgba(60,30,30,.14)'; g.fillRect(0, a.y - 10, w, 12);
    for (const q of globes(w, m)) { line(g, '#4e3023', 2, (c) => { c.moveTo(q.x, a.y + a.H - 8); c.lineTo(q.x, q.y - 12 * u); }); solid(g, box(q.x - 6 * u, q.y - 16 * u, 12 * u, 7 * u, 2), '#e0a25c', { d: 1 }); }
  },
  front(g, w, H, m) {
    const y = H - m.foot, u = m.u;
    at(g, m.wide ? m.side * 0.7 : w * 0.18, y - 4, u, cakes); at(g, m.wide ? w - m.side * 0.55 : w * 0.85, y - 4, u, brewer);
    if (!m.wide) for (const [i, c] of ['#c8413b', '#f0c26a'].entries()) at(g, w * (0.44 + i * 0.13), y - 5, u, (q) => mug(q, c));
    wash(g, 0, y, w, m.foot, [[0, '#c4695a'], [1, '#8a4440']]); for (let x = 10; x < w; x += 46 * u) solid(g, box(x, y + 18, 34 * u, m.foot, 5), '#b55a4e', { d: 1.6 });
    solid(g, box(-8, y - 7, w + 16, 17, 6), '#fbf1de', { d: 2, shade: 0.14 });
  },
  live(ctx, w, h, t, m) {
    const u = m.u, y = h - m.foot;
    globes(w, m).forEach((q, i) => { ctx.fillStyle = '#fff1cd'; ctx.fill(oval(q.x, q.y, 11 * u)); glow(ctx, q.x, q.y, 58 * u, '#ffb45e', 0.7 + Math.sin(t * 1.2 + i) * 0.05); });
    if (!m.wide) for (const i of [0, 1]) steam(ctx, w * (0.44 + i * 0.13), y - 42 * u, 40 * u, t, i);
    steam(ctx, m.wide ? w - m.side * 0.55 : w * 0.85, y - 110 * u, 44 * u, t, 2);
  },
};

// ───────── 5층 장난감 공방 ─────────
function gear(g, R, teeth, color) {
  solid(g, path((p) => { for (let i = 0; i < teeth; i++) for (const [k, r] of [[0, 0.82], [0.2, 1], [0.5, 1], [0.7, 0.82]]) { const a = ((i + k) / teeth) * TAU; p[i || k ? 'lineTo' : 'moveTo'](Math.cos(a) * R * r, Math.sin(a) * R * r); } p.closePath(); }), color, { d: R * 0.06 });
  g.fillStyle = mix(color, C.ink, 0.36); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; g.fill(oval(Math.cos(a) * R * 0.48, Math.sin(a) * R * 0.48, R * 0.15)); } solid(g, oval(0, 0, R * 0.2), '#f0dcae', { d: 1.4 });
}
const gearsAt = (w, m) => { const u = m.u, y = m.wide ? m.y1 * 0.5 : m.y0 + 28 * u, X = m.wide ? m.L * 1.02 : w * 0.17, Z = m.wide ? w - m.side * 0.5 : w * 0.83;
  return [[X, y, 40, 12, '#c8574a', 1, 0], [X + 58 * u, y - 24 * u, 26, 8, '#3f8a86', -1.5, 0.2], [Z, y, 42, 12, '#4a86a8', -1, 0], [Z - 60 * u, y - 22 * u, 26, 8, '#8a5a3b', 1.5, 0.2], ...(m.wide ? [] : [[w * 0.5, y - 12 * u, 24, 8, '#7a9a4a', 1.2, 0]])]; };
const trackY = (m) => (m.low ? 200 : m.wide ? m.y1 + 30 : m.y0 + 94 * m.u);
function train(g) { // 바퀴 바닥이 y=0, 오른쪽으로 간다
  const wheels = (...xs) => { for (const x of xs) { solid(g, oval(x, -6, 7), '#3b2a30', { d: 1.2 }); g.fillStyle = '#f0c763'; g.fill(oval(x, -6, 2.4)); } };
  solid(g, box(70, -34, 46, 24, 8), '#c8413b', { d: 2 }); solid(g, box(52, -52, 28, 42, 4), '#3f7f6a', { d: 2 }); solid(g, box(47, -58, 38, 8, 4), '#f0c763', { d: 1.2 }); g.fillStyle = '#ffe9b0'; g.fill(box(59, -45, 14, 13, 2));
  solid(g, poly([99, -34], [109, -34], [112, -50], [96, -50]), '#3b2a30', { d: 1.2 }); solid(g, oval(117, -22, 4.5), '#ffd98a', { d: 0.8 }); wheels(62, 82, 103);
  for (const [x, c] of [[0, '#4a86a8'], [-52, '#d99a3a']]) { solid(g, box(x, -26, 44, 17, 4), c, { d: 1.8 }); wheels(x + 10, x + 34); line(g, '#3b2a30', 3, (q) => { q.moveTo(x + 44, -11); q.lineTo(x + 52, -11); }); }
  solid(g, box(4, -42, 17, 17, 2), '#f0c763', { d: 1.2 }); solid(g, oval(32, -34, 9), '#c8655a', { d: 1.2 }); solid(g, poly([-46, -25], [-36, -46], [-26, -25]), '#6fa35c', { d: 1.2 }); solid(g, box(-24, -39, 13, 14, 2), '#8a63a4', { d: 1.2 });
}
const TRAIN = 210;
export const workshop = {
  back(g, w, h, m) {
    const u = m.u; wash(g, 0, 0, w, h, [[0, '#e3b04c'], [0.45, '#cc9238'], [1, '#8a5a2c']]);
    g.fillStyle = 'rgba(90,50,16,.2)'; for (let y = 16 * u; y < h; y += 26 * u) for (let x = 13 * u; x < w; x += 26 * u) g.fill(oval(x, y, 2.2 * u)); // 연장을 거는 구멍 판
    const shade = 'rgba(96,54,20,.26)', cy = m.wide ? h * 0.5 : h * 0.44; // 판 뒤에는 연장의 그림자만
    at(g, w * 0.3, cy, u * 1.35, (q) => { q.fillStyle = shade; q.fill(box(-34, -44, 68, 24, 5)); q.fill(box(-7, -24, 14, 92, 5)); q.fill(poly([-32, -44], [-52, -30], [-32, -26])); }, -0.6);
    at(g, w * 0.68, cy + 10, u * 1.35, (q) => { line(q, shade, 15, (c) => { c.moveTo(0, 54); c.lineTo(0, -20); c.moveTo(-17, -46); c.quadraticCurveTo(-19, -20, 0, -20); c.quadraticCurveTo(19, -20, 17, -46); }); }, 0.6);
    const y = trackY(m); solid(g, box(-10, y, w + 20, 11 * u, 3), '#7c4a26', { d: 2 }); g.fillStyle = 'rgba(70,36,14,.25)'; g.fillRect(0, y + 11 * u, w, 7);
    for (let x = 4; x < w; x += 15 * u) { g.fillStyle = '#5a3520'; g.fillRect(x, y - 4 * u, 8 * u, 4 * u); } line(g, '#8f9aa0', 2.4 * u, (c) => { c.moveTo(0, y - 5 * u); c.lineTo(w, y - 5 * u); });
    for (const x of m.wide ? [m.L, w - m.side * 0.5] : [w * 0.14, w * 0.86]) solid(g, poly([x - 5, y + 10 * u], [x + 5, y + 10 * u], [x + 3, y + 34 * u], [x - 3, y + 34 * u]), '#7c4a26', { d: 1.4 });
  },
  front(g, w, H, m) {
    const y = H - m.foot, u = m.u;
    at(g, m.wide ? m.side * 0.72 : w * 0.17, y - 4, u, (q) => { // 뚜껑 열린 공구함
      line(q, '#a8432f', 6, (c) => { c.moveTo(-34, -40); c.lineTo(-34, -66); c.lineTo(34, -66); c.lineTo(34, -40); });
      for (const [x, L, c, tilt] of [[-22, 78, '#e0a030', -0.12], [-4, 88, '#4a86a8', 0.03], [16, 76, '#6fa35c', 0.14]]) at(q, x, -28, 1, (p) => { solid(p, box(-5, -L + 28, 10, 30, 5), c, { d: 1.4 }); p.fillStyle = '#b9c2c4'; p.fillRect(-2, -L + 58, 4, L - 58); }, tilt);
      solid(q, box(-46, -42, 92, 42, 6), '#c8574a', { d: 2.6 }); solid(q, box(-10, -30, 20, 12, 3), '#f0c763', { d: 1.2 });
    });
    at(g, m.wide ? w - m.side * 0.5 : w * 0.83, y - 4, u, (q) => { // 글자 없는 나무 블록 탑과 태엽 로봇
      for (const [x, Y, c, k] of [[-46, 0, '#4a86a8', 0], [-14, 0, '#d99a3a', 1], [-30, -30, '#6fa35c', 2]]) { solid(q, box(x, Y - 30, 30, 30, 4), c, { d: 2 }); q.fillStyle = '#fff0cf'; if (k === 0) q.fill(oval(x + 15, Y - 15, 7)); else if (k === 1) q.fill(poly([x + 15, Y - 23], [x + 23, Y - 8], [x + 7, Y - 8])); else q.fillRect(x + 9, Y - 21, 12, 12); }
      solid(q, box(26, -40, 34, 32, 6), '#8fa9ae', { d: 2.2 }); solid(q, box(29, -66, 28, 24, 7), '#a9c0c2', { d: 2 }); for (const x of [38, 49]) { q.fillStyle = '#2b1d1a'; q.fill(oval(x, -55, 3)); } line(q, '#5a6a70', 3, (c) => { c.moveTo(43, -66); c.lineTo(43, -75); }); solid(q, oval(43, -78, 4.5), '#c8413b', { d: 1 }); for (const x of [30, 47]) solid(q, box(x, -9, 10, 9, 2), '#5a6a70', { d: 1 }); solid(q, oval(43, -24, 6), '#f0c763', { d: 1 });
    });
    wash(g, 0, y, w, m.foot, [[0, '#875226'], [1, '#4e2f1c']]); // 벨트가 도는 작업대
    solid(g, box(-10, y - 6, w + 20, 24 * u, 6), '#4a5560', { d: 2.2 }); for (let x = 16; x < w; x += 44 * u) solid(g, oval(x, y + 6 * u, 7 * u), '#9aa8ac', { d: 1.6 });
  },
  live(ctx, w, h, t, m) {
    const u = m.u, y = trackY(m);
    gearsAt(w, m).forEach(([x, gy, r, teeth, color, speed, turn], i) => { const R = r * u, s = R * 2.2, c = layer(ctx, `gear${i}`, '', s, s, (g) => { g.translate(s / 2, s / 2); gear(g, R, teeth, color); }); ctx.save(); ctx.translate(x, gy); ctx.rotate(t * 0.32 * speed + turn); ctx.drawImage(c, -s / 2, -s / 2, s, s); ctx.restore(); });
    const W = TRAIN * u, span = w + W + 90, x = ((t * 34 * u + w * 0.62) % span) - W, k = 0.92, bob = Math.sin(t * 9) * 0.5;
    const c = layer(ctx, 'train', '', W, 80 * u, (g) => { g.translate(62 * u, 74 * u); g.scale(u, u); train(g); }); ctx.drawImage(c, x, y - 74 * u * k - 6 * u + bob, W * k, 80 * u * k);
    for (let i = 0; i < 4; i++) { const q = (t * 0.7 + i / 4) % 1; ctx.fillStyle = `rgba(255,248,230,${(0.7 * (1 - q)).toFixed(3)})`; ctx.fill(oval(x + W * 0.72 - q * 52 * u, y - (56 + q * 24) * u, (4 + q * 9) * u)); }
    ctx.strokeStyle = 'rgba(240,199,99,.8)'; ctx.lineWidth = 3 * u; ctx.setLineDash([12 * u, 20 * u]); ctx.lineDashOffset = -t * 16 * u; ctx.beginPath(); ctx.moveTo(0, h - m.foot - 3); ctx.lineTo(w, h - m.foot - 3); ctx.stroke(); ctx.setLineDash([]);
  },
};

// ───────── 6층 등불 골목 ─────────
const PAPER = ['#e8553f', '#f5a53c', '#f0c95a', '#e87a8a', '#8fc0a0'];
function paperLamp(g, k, color) { // 매단 곳이 원점, 높이 약 50
  line(g, '#2a1836', 1.6, (c) => { c.moveTo(0, 0); c.lineTo(0, 8); c.moveTo(0, 46); c.lineTo(0, 57); });
  const body = [oval(0, 27, 21, 18), oval(0, 27, 14, 20), box(-14, 10, 28, 34, 7)][k % 3], W = [11, 8, 12][k % 3];
  solid(g, body, color, { d: 2 }); g.save(); g.clip(body); const f = g.createRadialGradient(0, 28, 1, 0, 28, 20); f.addColorStop(0, 'rgba(255,246,205,.95)'); f.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = f; g.fillRect(-24, 4, 48, 46); line(g, 'rgba(120,40,40,.3)', 1.2, (c) => { for (const y of [16, 22, 28, 34, 40]) { c.moveTo(-24, y); c.quadraticCurveTo(0, y + 4, 24, y); } }); g.restore();
  for (const y of [7, 44]) solid(g, box(-W, y, W * 2, 4, 1.5), '#4a2436', { d: 0.8 }); line(g, '#f0c95a', 3, (c) => { c.moveTo(0, 51); c.lineTo(0, 57); });
}
const ropes = (w, m) => { // 골목을 가로지르는 두 줄
  const u = m.u, rows = m.wide ? [[m.low ? 14 : 24, 30, 11], [m.y1 * 0.72, 34, 10]] : [[m.y0 - 6, 14, 5], [m.y0 + 46 * u, 16, 4]];
  return rows.map(([y, sag, n], r) => ({ n, spot: (k) => ({ x: k * w, y: y + sag * u * 4 * k * (1 - k) + (r ? 14 * u * (0.5 - k) : 0) }), r }));
};
function lane(g, x, W, base, top, color, roof, seed, u) { // 골목집 한 채
  const r = random(seed); solid(g, box(x, top, W, base - top, 2), color, { d: 3, rim: 0.14 });
  solid(g, poly([x - 9 * u, top + 6 * u], [x + W * 0.5, top - 36 * u], [x + W + 9 * u, top + 6 * u]), roof, { d: 2, rim: 0.2 }); g.fillStyle = '#cbbfe0'; g.fill(poly([x - 9 * u, top + 5 * u], [x + W * 0.5, top - 38 * u], [x + W + 9 * u, top + 5 * u], [x + W * 0.72, top - 13 * u], [x + W * 0.5, top - 27 * u], [x + W * 0.26, top - 11 * u]));
  for (let y = top + 16 * u, n = 0; n < 3; y += 46 * u, n++) for (const k of [0.2, 0.62]) { const on = r() < 0.7, X = x + W * k; g.fillStyle = on ? '#ffc873' : '#3a2a56'; g.fill(box(X, y, W * 0.2, 24 * u, [8, 8, 2, 2])); line(g, '#2a1836', 1.8, (c) => { c.moveTo(X + W * 0.1, y); c.lineTo(X + W * 0.1, y + 24 * u); c.moveTo(X, y + 13 * u); c.lineTo(X + W * 0.2, y + 13 * u); }); if (on) glow(g, X + W * 0.1, y + 12 * u, 26 * u, '#c8682c', 0.4); }
}
export const lanternAlley = {
  back(g, w, h, m) {
    const u = m.u, base = h, top = m.wide ? h * 0.22 : m.y0 + 40 * u, r = random(31);
    wash(g, 0, 0, w, h, [[0, '#271a4c'], [0.3, '#5b3878'], [0.55, '#8a4d7c'], [1, '#3a2450']]);
    g.fillStyle = 'rgba(255,240,220,.75)'; for (let i = 0; i < 40; i++) g.fill(oval(r() * w, r() * m.y1, 0.6 + r()));
    const mx = w * 0.5, my = m.wide ? 60 : m.y0 + 58 * u; glow(g, mx, my, 90 * u, '#c8a0d8', 0.6); g.fillStyle = '#fff0cf'; g.fill(path((p) => { p.arc(mx, my, 20 * u, 0.5, 4.4); p.quadraticCurveTo(mx + 4 * u, my + 2, mx + 17.5 * u, my + 9.6 * u); }));
    const near = m.wide ? m.side * 0.62 : w * 0.24, far = m.wide ? m.side * 0.5 : w * 0.17;
    for (const s of [0, 1]) { const X = (x, W) => (s ? w - x - W : x); lane(g, X(near * 0.9, far), far, base, top + 34 * u, '#5a3a72', '#3b2a5c', 41 + s, u * 0.8); lane(g, X(-near * 0.12, near), near, base, top + (s ? 10 : 0) * u, '#49305f', s ? '#7a3a5c' : '#35406c', 51 + s, u); }
    g.fillStyle = 'rgba(66,36,86,.32)'; g.fillRect(0, m.y1, w, h);
    for (const q of ropes(w, m)) line(g, '#1e1230', 2, (c) => { for (let i = 0; i <= 40; i++) { const p = q.spot(i / 40); c.lineTo(p.x, p.y); } });
  },
  front(g, w, H, m) {
    const y = H - m.foot, u = m.u, r = random(6), up = y - (m.low ? 14 : 34) * u;
    wash(g, 0, up, w, H - up, [[0, '#6a4a80'], [0.4, '#4c3464'], [1, '#2c1d42']]);
    for (let Y = up, i = 0; Y < H; Y += (9 + i * 1.6) * u, i++) for (let x = ((i % 2) - 1) * 14 * u; x < w; x += (25 + i * 2) * u) { const S = (22 + i * 2) * u; g.fillStyle = mix('#5c4176', ['#8a5f8c', '#4c3666', '#b07a72'][Math.floor(r() * 3)], 0.6); g.globalAlpha = 0.8; g.fill(box(x, Y + 1, S, (7.4 + i * 1.6) * u, 4)); g.globalAlpha = 1; }
    for (const [k, c] of [[0.2, '#c8602c'], [0.5, '#b8503c'], [0.82, '#c8782c']]) glow(g, w * k, y + 4, 90 * u, c, 0.5); // 젖은 돌에 번지는 불빛
    at(g, m.wide ? m.side * 0.8 : w * 0.15, y - 2, u, (q) => { // 등 파는 수레
      for (const x of [-34, 34]) solid(q, box(x - 3, -96, 6, 84, 2), '#6a3c34', { d: 1.2 }); for (let i = 0; i < 6; i++) solid(q, box(-48 + i * 16, -108, 16, 20, [0, 0, 8, 8]), i % 2 ? '#f3e0c0' : '#c8413b', { d: 1.2 });
      for (const [x, k, c] of [[-20, 0, 0], [1, 1, 1], [21, 2, 4]]) at(q, x, -88, 0.62, (p) => paperLamp(p, k, PAPER[c])); glow(q, 0, -68, 62, '#e08a3c', 0.6);
      solid(q, box(-44, -40, 88, 28, 4), '#8a4a3c', { d: 2.2 }); for (const x of [-26, 26]) { solid(q, oval(x, -9, 13), '#4a2a3a', { d: 1.6 }); line(q, '#d9a04c', 2, (c) => { c.arc(x, -9, 8, 0, TAU); }); }
    });
    const X = m.wide ? w - m.side * 0.62 : w * 0.88; at(g, X, y, u, (q) => { solid(q, box(-4, -112, 8, 112, 3), '#2f2240', { d: 1.4 }); solid(q, box(-13, -7, 26, 9, 4), '#2f2240', { d: 1.4 }); solid(q, box(-13, -140, 26, 28, 5), '#ffd07a', { d: 1.6 }); solid(q, poly([-19, -139], [0, -156], [19, -139]), '#2f2240', { d: 1.4 }); q.fillStyle = '#fff4d2'; q.fill(oval(0, -126, 7, 9)); });
    at(g, X - 46 * u, y + 2, u, (q) => { // 접은 우산을 쥔 듯 앉은 고양이 그림자
      q.fillStyle = '#21152f'; q.fill(blob([-16, 0], [-17, -20], [-9, -34], [6, -34], [15, -18], [17, 0])); q.fill(oval(-3, -40, 12, 10.5)); q.fill(poly([-14, -44], [-12, -57], [-4, -48])); q.fill(poly([0, -49], [8, -57], [9, -43])); q.fillStyle = '#ffd07a'; for (const x of [-7, 2]) q.fill(oval(x, -41, 1.8, 2.4)); });
  },
  live(ctx, w, h, t, m) {
    const u = m.u, S = 64 * u, sprites = PAPER.map((color, k) => layer(ctx, `paper${k}`, '', S, S, (g) => { g.translate(S / 2, 2); g.scale(u, u); paperLamp(g, k, color); }));
    for (const q of ropes(w, m)) for (let i = 0; i < q.n; i++) {
      const p = q.spot((i + 0.5) / q.n), k = (i * 2 + q.r * 3) % 5, near = q.r ? 0.82 : 1, a = Math.sin(t * 1.1 + i * 1.3 + q.r) * 0.09;
      if (m.wide && p.x > m.side && p.x < w - m.side && q.r) continue; // 눕힌 화면의 둘째 줄은 판과 겹치는 곳을 비운다
      glow(ctx, p.x, p.y + 27 * u, 50 * u * near, '#f0803c', 0.55 + Math.sin(t * 1.9 + i * 2.1 + q.r) * 0.1);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a); ctx.drawImage(sprites[k], (-S / 2) * near, 0, S * near, S * near); ctx.restore();
    }
    const X = m.wide ? w - m.side * 0.62 : w * 0.88; glow(ctx, X, h - m.foot - 126 * u, 74 * u, C.lamp, 0.62 + Math.sin(t * 2.3) * 0.05);
    const tail = Math.sin(t * 1.4) * 9 * u; line(ctx, '#21152f', 5 * u, (c) => { c.moveTo(X - 33 * u, h - m.foot); c.quadraticCurveTo(X - 12 * u, h - m.foot + 2, X - 14 * u + tail * 0.5, h - m.foot - 18 * u); });
    snowfall(ctx, { w, h }, t, { n: 14, fall: 12, size: 1.3, color: 'rgba(255,225,200,.6)' });
  },
};
