// 9층 산타의 썰매 출발장: 달 밝은 코발트빛 밤, 불 켜진 작업장, 등불이 늘어선 눈 활주로
import { C, clamp, lerp, random, mix, rgba, glow, path, oval, box, poly, blob, solid, line, wash, at, ridge, pine, snowfall, layer } from './scene-kit.js';
import { santaHead, santaArm, starShape, jingle } from './customers-2.js';

const COAT = '#a8324a', FUR = '#f4ead6', GOLD = '#f0b849', HIDE = '#6e4130', MINT = '#8fdcc2', SACK = '#4c8a5e', STAR = '#ffe39a';

// ── 썰매 한 벌. 가운데가 원점, 오른쪽을 본다. 폭 170, 높이 90 안 ──
const TEAM = { w: 176, h: 96 };
function sack(g, s, color = SACK) { // 바닥 가운데가 원점, 폭 50
  at(g, 0, 0, s, (q) => {
    solid(q, blob([-23, -2], [-27, -22], [-13, -40], [13, -40], [27, -22], [23, -2], [0, 2]), color, { d: 2.6 });
    line(q, 'rgba(20,40,34,.28)', 2, (c) => { c.moveTo(-8, -37); c.quadraticCurveTo(-15, -24, -13, -10); c.moveTo(9, -37); c.quadraticCurveTo(14, -26, 11, -14); });
    solid(q, blob([-12, -40], [-17, -52], [-4, -48], [4, -54], [17, -50], [12, -40]), color, { d: 1.6 });
    line(q, GOLD, 4, (c) => { c.moveTo(-11, -41); c.quadraticCurveTo(0, -37, 11, -41); });
    solid(q, starShape(0, -20, 8), '#ffdf94', { d: 1 });
  });
}
function runner(g) { // 달리는 도담이. 몸 가운데가 원점
  for (const [x, y, a, b] of [[-13, 5, -30, 17], [12, 5, 31, 14]]) line(g, mix(HIDE, C.ink, 0.35), 5, (c) => { c.moveTo(x, y); c.quadraticCurveTo((x + a) / 2, y + 11, a, b); });
  for (const [x, y, a, b] of [[-14, 6, -24, 23], [13, 6, 25, 20]]) { line(g, HIDE, 5.6, (c) => { c.moveTo(x, y); c.quadraticCurveTo((x + a) / 2 + 2, y + 9, a, b); }); g.fillStyle = C.ink; g.fill(oval(a, b, 3.4)); }
  solid(g, blob([-22, -6], [-28, -14], [-18, -11]), '#f3e2c4', { d: 0.8 });
  solid(g, blob([-22, -7], [0, -10], [16, -12], [22, 0], [12, 10], [-14, 11], [-24, 4]), HIDE, { d: 2 });
  line(g, C.berry, 3.4, (c) => { c.moveTo(6, -10); c.quadraticCurveTo(11, 0, 7, 10); });
  solid(g, blob([10, -6], [16, -26], [28, -26], [24, -4], [18, 4]), HIDE, { d: 1.6 });
  line(g, '#d9b98a', 3.6, (c) => { c.moveTo(22, -34); c.quadraticCurveTo(17, -44, 8, -45); c.moveTo(18, -41); c.quadraticCurveTo(18, -49, 13, -53); c.moveTo(25, -34); c.quadraticCurveTo(27, -44, 22, -51); });
  at(g, 9, -45, 1, (q) => jingle(q, 3));
  solid(g, blob([18, -36], [28, -38], [35, -31], [30, -20], [19, -22]), HIDE, { d: 1.6 });
  solid(g, blob([30, -32], [41, -28], [41, -20], [30, -19]), '#f3e2c4', { d: 1.2 }); g.fillStyle = '#1c1517'; g.fill(oval(41, -26.5, 3, 2.6));
  g.fill(oval(29.5, -30, 1.8, 2.2)); g.fillStyle = '#fdf6e6'; g.fill(starShape(33, -35.5, 3.4));
  solid(g, blob([19, -34], [8, -38], [6, -32], [17, -29]), HIDE, { d: 0.9 });
  solid(g, blob([13, -21], [30, -18], [27, -10], [11, -14]), MINT, { d: 1.2 }); solid(g, blob([13, -19], [-2, -25], [-12, -20], [-3, -17], [11, -12]), MINT, { d: 1.2 });
}
function team(g, rider) {
  line(g, '#ffd98a', 1.8, (c) => { c.moveTo(-22, 8); c.quadraticCurveTo(12, 16, 40, 2); });
  at(g, 44, 0, 1, runner);
  line(g, GOLD, 4, (c) => { c.moveTo(-82, 34); c.lineTo(-24, 34); c.quadraticCurveTo(-6, 34, -8, 20); for (const x of [-68, -34]) { c.moveTo(x, 33); c.lineTo(x + 2, 22); } });
  at(g, rider ? -66 : -58, 14, 0.78, (q) => sack(q, 1)); if (!rider) at(g, -34, 14, 0.52, (q) => sack(q, 1, '#c98a3c'));
  if (rider) at(g, -34, -14, 0.5, (q) => { solid(q, blob([-24, 14], [24, 14], [34, 56], [-34, 56]), COAT, { d: 3 }); santaHead(q, { mood: 'happy', droop: 0, wave: 0, blink: false }); });
  solid(g, path((p) => { p.moveTo(-86, -8); p.quadraticCurveTo(-80, 6, -62, 6); p.lineTo(-32, 6); p.quadraticCurveTo(-22, 4, -20, -8); p.quadraticCurveTo(-10, -10, -11, 2); p.quadraticCurveTo(-13, 24, -34, 25); p.lineTo(-66, 25); p.quadraticCurveTo(-86, 22, -86, -8); p.closePath(); }), C.berry, { d: 2.6 });
  line(g, '#ffd98a', 2.4, (c) => { c.moveTo(-83, -3); c.quadraticCurveTo(-78, 10, -62, 10); c.lineTo(-32, 10); c.quadraticCurveTo(-20, 9, -17, -4); }); g.fillStyle = '#ffd98a'; g.fill(starShape(-48, 17, 5));
}
/** 하늘을 나는 썰매. turn이 음수면 왼쪽을 본다(-1~1). rider는 산타가 탔는지.
 * zoom은 구운 그림을 늘이고 줄이는 배율: 부르는 쪽에서 ctx.scale을 걸면 매번 다시 굽게 되니 이것을 쓴다 */
export function drawTeam(ctx, x, y, s, { tilt = 0, turn = 1, zoom = 1, rider = false } = {}) {
  const sprite = layer(ctx, rider ? 'teamRide' : 'team', 1, TEAM.w * s, TEAM.h * s, (g) => { g.scale(s, s); g.translate(TEAM.w / 2, TEAM.h * 0.58); team(g, rider); });
  ctx.save(); ctx.translate(x, y); ctx.scale(turn * zoom, zoom); ctx.rotate(tilt); ctx.drawImage(sprite, (-TEAM.w / 2) * s, -TEAM.h * 0.58 * s, TEAM.w * s, TEAM.h * s); ctx.restore();
}
/** 지나온 길에 남는 별. trace(i)는 i번째 별의 자리 {x, y}, 건너뛰려면 null */
export function starTrail(ctx, trace, n, size, t) {
  for (let i = 0; i < n; i++) {
    const q = trace(i); if (!q) continue;
    const k = 1 - i / n; ctx.fillStyle = rgba(STAR, (k * (0.65 + 0.35 * Math.sin(t * 7 + i * 2.3))).toFixed(3));
    ctx.fill(starShape(q.x + Math.sin(i * 5.1) * size * 0.9, q.y + Math.cos(i * 3.7) * size * (0.5 + i / n), size * (0.45 + k * 0.6), 0.36));
  }
}

// ── 출발장의 자리 ──
const horizonOf = (m) => (m.wide ? m.tall * 0.45 : m.y1 + 4 * m.u);
const moonAt = (w, m) => ({ x: m.low ? w - m.side : m.wide ? m.R : w * 0.74, y: m.wide ? m.y1 * 0.4 : m.y0 + 58 * m.u, r: (m.low ? 56 : 60) * m.u });
const hutAt = (w, m) => ({ x: m.low ? m.side : m.wide ? m.L : w * 0.25, y: horizonOf(m) - 20 * m.u, s: m.u * (m.low ? 0.95 : 0.92) });
const santaAt = (w, m) => (m.wide ? w - m.side * (m.low ? 0.9 : 0.42) : w * 0.83);
const sacksAt = (w, m) => (m.wide ? m.side * (m.low ? 0.86 : 0.42) : w * 0.145);
const FAR = 6, NEAR = 3, LAMPS = FAR + NEAR;
/** 먼 활주로의 등. 화면 위에서 잰 y */
const farLamps = (w, m) => Array.from({ length: FAR }, (_, i) => { const k = ((FAR - i) / FAR) ** 1.7; return { off: lerp(w * 0.035, w * 0.45, k), y: horizonOf(m) + lerp(8, m.low ? 110 : 190, k) * m.u, s: lerp(0.28, 0.95, k) * m.u }; });
/** 가까운 활주로의 등. 화면 바닥에서 앞 층의 높이 H만큼 올라간 곳이 y의 0 */
const nearLamps = (w, H, m) => Array.from({ length: NEAR }, (_, i) => { const k = 1 - i / (NEAR - 1), half = w / 2; return { off: m.wide ? half - m.side * (m.low ? lerp(1.2, 1.13, k) : lerp(1, 0.84, k)) : lerp(w * 0.12, w * 0.2, k), y: H - m.foot + lerp(-50, 4, k) * m.u, s: lerp(0.62, 1, k) * m.u }; });
function post(g, x, y, s) {
  at(g, x, y, s, (q) => { q.fillStyle = 'rgba(30,50,100,.3)'; q.fill(oval(5, 0, 13, 3.4)); line(q, '#5a3a34', 4.4, (c) => { c.moveTo(0, 0); c.lineTo(0, -24); }); solid(q, box(-7.5, -42, 15, 18, 5), '#8f7048', { d: 1.4 }); solid(q, poly([-10, -41], [0, -51], [10, -41]), COAT, { d: 1 }); });
}
// 등불은 가까운 데서 먼 데로 차례차례 밝아진다
function shine(ctx, x, y, s, i, t) {
  const phase = (((t * 0.62 - i / LAMPS) % 1) + 1) % 1, a = 0.28 + 0.72 * Math.max(0, 1 - phase * 2.6);
  ctx.fillStyle = rgba(mix('#d98f3c', '#fff0b8', a), 0.4 + a * 0.6); ctx.fill(box(x - 5.4 * s, y - 40 * s, 10.8 * s, 14 * s, 3.4 * s)); glow(ctx, x, y - 32 * s, (20 + a * 30) * s, '#ffb24a', 0.2 + a * 0.7);
}
const bothSides = (w, q, draw) => { for (const s of [-1, 1]) draw(w / 2 + s * q.off, q.y, q.s); };

function paintMoon(g, q) {
  glow(g, q.x, q.y, q.r * 3.1, '#8fb0f0', 0.55); glow(g, q.x, q.y, q.r * 1.7, '#ffe9b8', 0.5);
  solid(g, oval(q.x, q.y, q.r), '#fbeac0', { d: q.r * 0.06, shade: 0.1, rim: 0.2 });
  g.fillStyle = 'rgba(214,182,128,.36)'; for (const [x, y, r] of [[-0.42, -0.28, 0.2], [0.3, -0.46, 0.12], [0.2, 0.2, 0.26], [-0.36, 0.42, 0.13], [0.62, 0.02, 0.1], [-0.02, -0.12, 0.08]]) g.fill(oval(q.x + x * q.r, q.y + y * q.r, r * q.r, r * q.r * 0.88));
}
/** 작업장 한 채. 바닥 가운데가 원점, 폭 130쯤 */
function workshop(g) {
  glow(g, 0, -20, 120, '#e8893c', 0.5);
  solid(g, box(26, -84, 13, 34, 2), '#7a5a5c', { d: 1.6 }); solid(g, box(23, -88, 19, 7, 3), '#eef4fb', { d: 1 });
  solid(g, box(28, -36, 40, 36, 3), '#8d4038', { d: 2 }); solid(g, poly([22, -34], [48, -54], [74, -34]), '#e6eef9', { d: 1.8, shade: 0.16 });
  solid(g, box(-46, -46, 78, 46, 3), '#a84a3c', { d: 2.4 }); line(g, 'rgba(60,20,24,.25)', 1.4, (c) => { for (const y of [-36, -26, -16, -6]) { c.moveTo(-45, y); c.lineTo(31, y); } });
  solid(g, poly([-46, -44], [-7, -78], [32, -44]), '#a84a3c', { d: 2 });
  solid(g, path((p) => { p.moveTo(-56, -40); p.quadraticCurveTo(-30, -62, -7, -90); p.quadraticCurveTo(16, -62, 42, -40); p.quadraticCurveTo(36, -34, 30, -41); p.quadraticCurveTo(10, -56, -7, -72); p.quadraticCurveTo(-24, -56, -44, -41); p.quadraticCurveTo(-50, -34, -56, -40); p.closePath(); }), '#eef4fb', { d: 2, shade: 0.16 });
  solid(g, box(-23, -34, 32, 34, [16, 16, 0, 0]), '#ffd98a', { d: 2, shade: 0.12 }); at(g, -7, -1, 0.44, (q) => sack(q, 1)); line(g, '#5e2f2a', 2.8, (c) => { c.moveTo(-23, 0); c.lineTo(-23, -18); c.quadraticCurveTo(-23, -34, -7, -34); c.quadraticCurveTo(9, -34, 9, -18); c.lineTo(9, 0); });
  for (const [x, y, W] of [[-41, -30, 12], [15, -30, 11], [35, -25, 11], [51, -25, 11]]) { solid(g, box(x, y, W, 13, 2), '#ffd98a', { d: 1, shade: 0.1 }); line(g, '#5e2f2a', 1.6, (c) => { c.rect(x, y, W, 13); c.moveTo(x + W / 2, y); c.lineTo(x + W / 2, y + 13); }); }
  g.fillStyle = '#ffe9b0'; g.fill(starShape(-7, -57, 6)); solid(g, starShape(-7, -96, 7), '#ffcf6b', { d: 1 });
}
function standingSanta(g) { // 발밑이 원점, 키 118. 오른팔은 live에서 흔든다
  g.fillStyle = 'rgba(40,62,116,.34)'; g.fill(oval(4, 0, 38, 6));
  for (const s of [-1, 1]) solid(g, box(s * 12 - 9, -11, 18, 11, [5, 5, 3, 3]), '#4e3023', { d: 1.4 });
  solid(g, blob([-20, -70], [20, -70], [31, -44], [36, -6], [0, -3], [-36, -6], [-31, -44]), COAT, { d: 3 });
  solid(g, blob([-36, -13], [0, -10], [36, -13], [37, -5], [0, -1], [-37, -5]), FUR, { d: 1.6, shade: 0.14 });
  for (const y of [-38, -23]) solid(g, starShape(0, y, 4.6), '#ffcf6b', { d: 0.8 });
  at(g, 24, -62, 0.68, (q) => santaArm(q, 26), -0.22);
  at(g, 0, -82, 0.72, (q) => santaHead(q, { mood: 'happy', droop: 0, wave: 0, blink: false }));
}
const parcel = (g, x, y, W, H, color, band) => { solid(g, box(x, y - H, W, H, 3), color, { d: 1.8 }); g.fillStyle = band; g.fillRect(x + W / 2 - 2.6, y - H, 5.2, H); g.fillRect(x, y - H * 0.62, W, 4.6); for (const s of [-1, 1]) solid(g, oval(x + W / 2 + s * 5.6, y - H - 3, 6, 3.6, s * -0.4), band, { d: 0.8 }); };

export const launchPad = {
  back(g, w, h, m) {
    const u = m.u, y = horizonOf(m), r = random(57);
    wash(g, 0, 0, w, h, [[0, '#0a1440'], [(y / h) * 0.55, '#1d3b86'], [y / h, '#5179c4'], [1, '#5179c4']]);
    for (let i = 0; i < 90; i++) { const Y = r() ** 1.3 * y; g.fillStyle = `rgba(246,240,220,${((0.35 + r() * 0.6) * (1 - (Y / y) * 0.7)).toFixed(3)})`; g.fill(oval(r() * w, Y, 0.6 + r() * 1.1)); }
    paintMoon(g, moonAt(w, m));
    ridge(g, w, h, '#4468ae', (x) => y - 24 * u + Math.sin(x / (76 * u) + 1) * 13 * u + Math.sin(x / 31) * 3);
    const low = y - 8 * u; for (let i = 0; i < w / 26; i++) pine(g, r() * w, low + 6 * u, (24 + r() * 26) * u, '#27478c', 0.3);
    ridge(g, w, h, '#86a6dc', (x) => low + Math.sin(x / (120 * u)) * 6 * u);
    wash(g, 0, y + 6 * u, w, h, [[0, 'rgba(134,166,220,0)'], [0.16, '#7093d0'], [0.6, '#4c6eb2'], [1, '#6b8cc8']]);
    const k = hutAt(w, m); g.fillStyle = 'rgba(255,196,104,.3)'; g.fill(poly([k.x - 20 * k.s, k.y], [k.x + 6 * k.s, k.y], [k.x + 40 * k.s, k.y + 54 * k.s], [k.x - 44 * k.s, k.y + 54 * k.s])); at(g, k.x, k.y + 5 * k.s, k.s, workshop);
    const far = farLamps(w, m), near = far[0], end = far[FAR - 1]; // 달빛에 다져진 길
    const road = g.createLinearGradient(0, end.y, 0, near.y); road.addColorStop(0, 'rgba(224,235,252,.5)'); road.addColorStop(1, 'rgba(214,228,250,0)');
    g.fillStyle = road; g.fill(poly([w / 2 - near.off, near.y], [w / 2 - end.off, end.y], [w / 2 + end.off, end.y], [w / 2 + near.off, near.y]));
    for (const q of [...far].reverse()) bothSides(w, q, (x, Y, s) => post(g, x, Y, s));
  },
  front(g, w, H, m) {
    const y = H - m.foot, u = m.u, lamps = nearLamps(w, H, m), top = y - 62 * u;
    ridge(g, w, H, '#dfe9f8', (x) => top + Math.sin(x / (84 * u) + 0.4) * 5 * u);
    wash(g, 0, top + 6 * u, w, H - top, [[0, 'rgba(176,200,236,0)'], [0.4, '#a9c2e8'], [1, '#6f8fca']]);
    const [near, , far] = lamps, cx = w / 2; // 썰매 자국이 난 활주로
    if (!m.wide) {
      g.fillStyle = 'rgba(112,144,204,.5)'; g.fill(poly([cx - far.off * 0.9, top + 2], [cx + far.off * 0.9, top + 2], [cx + near.off * 1.5, H], [cx - near.off * 1.5, H]));
      for (const s of [-1, 1]) for (const k of [0.3, 0.42]) line(g, 'rgba(240,246,255,.6)', 2, (c) => { c.moveTo(cx + s * far.off * k, top + 6); c.lineTo(cx + s * near.off * k * 1.5, H); });
    }
    for (const q of [...lamps].reverse()) bothSides(w, q, (x, Y, s) => post(g, x, Y, s));
    if (m.wide && m.side < 60) return;
    at(g, sacksAt(w, m), y + 2 * u, u * (m.low ? 0.78 : 0.92), (q) => { // 실을 차례를 기다리는 선물
      q.fillStyle = 'rgba(40,62,116,.3)'; q.fill(oval(4, 0, 56, 7)); at(q, -26, -12, 0.98, (p) => sack(p, 1, '#b8473f')); at(q, 14, -8, 1.24, (p) => sack(p, 1)); parcel(q, -52, 2, 30, 24, '#e2ab45', '#a8324a'); parcel(q, 30, 3, 24, 20, '#7fb4d6', '#fdf6e6'); });
  },
  behind(ctx, w, h, t, m) {
    const u = m.u, y0 = m.wide ? m.y1 * 0.72 : m.y1 - 22 * u, y1 = m.wide ? m.y1 * 0.16 : m.y0 + 22 * u, s = u * (m.low ? 0.62 : 0.66);
    farLamps(w, m).forEach((q, i) => bothSides(w, q, (x, y, k) => shine(ctx, x, y, k, i + NEAR, t)));
    // 썰매: 작업장 지붕 위로 떠올라 달 앞을 지나 오른쪽 위로 사라진다
    const k = (((t + 4) % 13) / 9.5), at01 = (v) => ({ x: lerp(-90 * u, w + 90 * u, v), y: lerp(y0, y1, v) - Math.sin(v * Math.PI) * 26 * u + Math.sin(v * 15) * 3 * u });
    if (k > 1.35) return;
    const p = at01(k), q = at01(k + 0.01); starTrail(ctx, (i) => { const v = at01(k - (0.1 * 390 * u) / w - i * 0.016 * clamp((390 * u) / w, 0.3, 1)); return { x: v.x, y: v.y + 8 * u }; }, 20, 5.4 * u, t);
    if (k < 1.1) drawTeam(ctx, p.x, p.y, s, { tilt: Math.atan2(q.y - p.y, q.x - p.x) });
  },
  live(ctx, w, h, t, m) {
    const u = m.u, H = m.desk;
    nearLamps(w, H, m).forEach((q, i) => bothSides(w, q, (x, y, s) => shine(ctx, x, y + h - H, s, i, t)));
    if (!m.wide || m.side >= 60) {
      const s = u * (m.low ? 0.84 : 0.98), X = santaAt(w, m), Y = h - m.foot + 4 * u, W = 120, T = 140;
      const body = layer(ctx, 'padSanta', 1, W * s, T * s, (g) => { g.scale(s, s); g.translate(W / 2, T - 10); standingSanta(g); });
      const arm = layer(ctx, 'padArm', 1, 44 * s, 64 * s, (g) => { g.scale(s, s); g.translate(22, 10); at(g, 0, 0, 0.68, (q) => santaArm(q, 35)); });
      const busy = Math.sin(t * 0.7) > -0.5, wave = busy ? Math.sin(t * 5.4) * 0.3 : 0; // 잠깐씩 쉬었다가 다시 흔든다
      ctx.save(); ctx.translate(X - 25 * s, Y - 62 * s); ctx.rotate(Math.PI - 0.7 + wave); ctx.scale(-1, 1); ctx.drawImage(arm, -22 * s, -10 * s, 44 * s, 64 * s); ctx.restore();
      ctx.drawImage(body, X - (W / 2) * s, Y - (T - 10) * s, W * s, T * s);
    }
    snowfall(ctx, { w, h }, t, { n: 16, fall: 11, size: 1.4, color: 'rgba(236,243,255,.8)' });
  },
};
