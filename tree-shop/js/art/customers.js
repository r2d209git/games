// 동물 손님 여덟. (x, y)는 그림 한가운데, size는 한 변. 안에서는 -50~50 칸에 그린다.
import { C, canvasOf, scaleOf, path, oval, box, poly, blob, solid, line } from './scene-kit.js';

const TAU = Math.PI * 2;
const INK = C.ink;

// ── 얼굴 ──
function eyes(ctx, { gap, y, r = 3.4 }, mood, blink) {
  for (const s of [-1, 1]) {
    const x = s * gap;
    if (mood === 'happy') {
      line(ctx, INK, 2.4, (c) => c.arc(x, y + 1.5, r * 1.05, Math.PI * 1.08, Math.PI * 1.92));
      continue;
    }
    if (blink) { line(ctx, INK, 2.2, (c) => { c.moveTo(x - r, y); c.lineTo(x + r, y); }); continue; }
    ctx.fillStyle = INK;
    ctx.fill(oval(x, y, r, r * 1.18));
    ctx.fillStyle = '#fff6e2';
    ctx.fill(oval(x - r * 0.3, y - r * 0.45, r * 0.34));
    if (mood === 'sad') line(ctx, INK, 1.8, (c) => { c.moveTo(x + s * (r + 1.6), y - r - 1.6); c.lineTo(x - s * (r - 0.6), y - r - 4.6); });
  }
}
function mouth(ctx, x, y, mood, wide = 4.6) {
  if (mood === 'happy') {
    const open = path((p) => { p.moveTo(x - wide, y); p.quadraticCurveTo(x, y + 1.6, x + wide, y); p.quadraticCurveTo(x + wide * 0.7, y + 7.5, x, y + 7.5); p.quadraticCurveTo(x - wide * 0.7, y + 7.5, x - wide, y); p.closePath(); });
    ctx.fillStyle = '#6d2430'; ctx.fill(open);
    ctx.save(); ctx.clip(open); ctx.fillStyle = '#e88374'; ctx.fill(oval(x, y + 7.6, wide * 0.7, 3)); ctx.restore();
  } else if (mood === 'sad') line(ctx, INK, 1.9, (c) => c.arc(x, y + 5.4, wide * 0.72, Math.PI * 1.15, Math.PI * 1.85));
  else line(ctx, INK, 1.8, (c) => { c.moveTo(x - wide * 0.8, y + 0.4); c.quadraticCurveTo(x - wide * 0.4, y + 3.2, x, y + 0.6); c.quadraticCurveTo(x + wide * 0.4, y + 3.2, x + wide * 0.8, y + 0.4); });
}
function cheeks(ctx, gap, y, mood, color = '#e4705f') {
  ctx.save();
  ctx.globalAlpha *= mood === 'happy' ? 0.62 : mood === 'sad' ? 0.16 : 0.34;
  ctx.fillStyle = color;
  for (const s of [-1, 1]) ctx.fill(oval(s * gap, y, 4.6, 3.1));
  ctx.restore();
}
function tear(ctx, x, y, t) {
  const f = (t * 0.55) % 1;
  ctx.save();
  ctx.globalAlpha *= f < 0.75 ? 1 : (1 - f) * 4;
  ctx.fillStyle = '#9fd3ee';
  ctx.fill(path((p) => { const Y = y + f * 9; p.moveTo(x, Y - 4); p.quadraticCurveTo(x + 3.4, Y + 1, x, Y + 2.6); p.quadraticCurveTo(x - 3.4, Y + 1, x, Y - 4); }));
  ctx.restore();
}

// ── 옷 ──
const shoulders = (w, top = 22) => path((p) => {
  p.moveTo(-w, 49); p.bezierCurveTo(-w, top + 6, -w * 0.62, top, 0, top); p.bezierCurveTo(w * 0.62, top, w, top + 6, w, 49);
  p.quadraticCurveTo(0, 52, -w, 49); p.closePath();
});
function scarf(ctx, color, stripe, { w = 20, y = 23, h = 10, tail = 1 } = {}) {
  const hang = blob([tail * 7, y + 1], [tail * 17, y + 2], [tail * 18, y + 21], [tail * 9, y + 23]);
  solid(ctx, hang, color, { d: 1.4 });
  if (stripe) { ctx.save(); ctx.clip(hang); for (const k of [11, 17]) line(ctx, stripe, 2.8, (c) => { c.moveTo(tail * 2, y + k); c.lineTo(tail * 24, y + k + 1); }); ctx.restore(); }
  const wrap = path((p) => { p.moveTo(-w, y - 2); p.quadraticCurveTo(0, y + 7, w, y - 2); p.quadraticCurveTo(w + 4, y + h * 0.5, w - 2, y + h - 1); p.quadraticCurveTo(0, y + h + 7, -w + 2, y + h - 1); p.quadraticCurveTo(-w - 4, y + h * 0.5, -w, y - 2); p.closePath(); });
  solid(ctx, wrap, color, { d: 1.6 });
  if (!stripe) return;
  ctx.save(); ctx.clip(wrap);
  for (let x = -w + 5; x < w; x += 10) line(ctx, stripe, 3, (c) => { c.moveTo(x - 1, y - 3); c.lineTo(x + 1.5, y + h + 8); });
  ctx.restore();
}
function pompom(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; ctx.fill(oval(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.48)); }
  solid(ctx, oval(x, y, r * 0.82), color, { d: 1, rim: 0.5, shade: 0.14 });
}
function beanie(ctx, { x = 0, y, w, h, color, band, pom, rot = 0 }) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const dome = path((p) => { p.moveTo(-w, 0); p.bezierCurveTo(-w, -h * 1.15, w, -h * 1.15, w, 0); p.closePath(); });
  solid(ctx, dome, color, { d: 1.7 });
  ctx.save(); ctx.clip(dome); for (const k of [-0.5, 0, 0.5]) line(ctx, 'rgba(43,22,30,.16)', 1.4, (c) => { c.moveTo(k * w * 1.3, 0); c.quadraticCurveTo(k * w * 1.1, -h * 0.6, 0, -h); }); ctx.restore();
  if (pom) pompom(ctx, 0, -h * 0.92, w * 0.32, pom);
  solid(ctx, box(-w - 2, -4, w * 2 + 4, 8, 4), band, { d: 1.2 });
  ctx.restore();
}
const pair = (ctx, draw) => { for (const s of [-1, 1]) { ctx.save(); ctx.scale(s, 1); draw(s); ctx.restore(); } };

// ── 손님. m = { mood, blink, droop(0|1), wave(-1~1 되풀이 몸짓) } ──
const FIGURES = {
  rabbit(ctx, m) {
    pair(ctx, (s) => {
      ctx.translate(10, -18); ctx.rotate(m.droop ? 1.25 : 0.14 + (s > 0 ? 0.16 : 0));
      solid(ctx, oval(0, -14, 6.6, 17), '#efe6d8');
      ctx.fillStyle = '#e3a49b'; ctx.fill(oval(0, -13, 3, 11.5));
    });
    solid(ctx, shoulders(25), '#3f7d5d');
    solid(ctx, blob([-24, -16], [0, -27], [24, -16], [28, 8], [14, 23], [-14, 23], [-28, 8]), '#f4ecdf');
    beanie(ctx, { y: -17, w: 11, h: 13, color: C.berry, band: '#f3f0e6', pom: '#f3f0e6' });
    eyes(ctx, { gap: 10.5, y: 0, r: 3.6 }, m.mood, m.blink); cheeks(ctx, 17, 7, m.mood);
    ctx.fillStyle = '#d4796f'; ctx.fill(blob([-3.4, 4.4], [3.4, 4.4], [0, 8.8]));
    mouth(ctx, 0, 9, m.mood);
    if (m.mood !== 'happy') { ctx.fillStyle = '#fffaf0'; ctx.fill(box(-2, m.mood === 'sad' ? 11.6 : 10.4, 4, 3.6, 1)); }
    scarf(ctx, '#e9b44c', '#c8413b', { w: 18 });
  },
  bear(ctx, m) {
    pair(ctx, () => { solid(ctx, oval(21, -23 + m.droop * 3, 9.5), '#7c4f33'); ctx.fillStyle = '#c4906a'; ctx.fill(oval(21, -22 + m.droop * 3, 5)); });
    solid(ctx, shoulders(36, 19), '#b5473c');
    ctx.save(); ctx.clip(shoulders(36, 19)); ctx.fillStyle = '#f3e4c6';
    for (let x = -32; x <= 32; x += 8) ctx.fill(poly([x, 38], [x + 3, 42], [x, 46], [x - 3, 42])); ctx.restore();
    solid(ctx, blob([-27, -24], [0, -33], [27, -24], [34, 2], [20, 25], [-20, 25], [-34, 2]), '#8d5c3c', { d: 2.4 });
    solid(ctx, oval(0, 9, 14, 10.5), '#e2bd92', { d: 1.3 });
    eyes(ctx, { gap: 13, y: -4, r: 3.3 }, m.mood, m.blink); cheeks(ctx, 22, 5, m.mood);
    solid(ctx, oval(0, 3.6, 5.2, 3.8), INK, { d: 0.8, rim: 0.3 });
    mouth(ctx, 0, 9.4, m.mood);
    beanie(ctx, { x: 2, y: -24, w: 15, h: 17, color: '#33506e', band: '#7fb4d6', pom: '#7fb4d6', rot: 0.1 });
  },
  fox(ctx, m) {
    const wag = m.wave * (m.mood === 'sad' ? 0.02 : 0.1);
    ctx.save(); ctx.translate(20, 44); ctx.rotate(0.25 + wag + m.droop * 0.16);
    solid(ctx, blob([-7, 4], [-2, -20], [9, -44], [23, -30], [20, -4], [8, 6]), '#d9743a');
    solid(ctx, blob([6, -31], [10, -44], [22, -31], [17, -24], [12, -28]), '#f6ead6', { d: 1 }); ctx.restore();
    pair(ctx, () => {
      ctx.translate(17, -16); ctx.rotate(m.droop * 0.75);
      solid(ctx, blob([-11, 6], [-4, -14], [5, -32], [11, -13], [11, 7]), '#d9743a');
      ctx.fillStyle = '#4b2a25'; ctx.fill(blob([-4, 0], [0, -11], [4.5, -20], [6.5, -8], [6, 1]));
    });
    solid(ctx, shoulders(23), '#2f6b6b');
    solid(ctx, blob([-23, -20], [0, -26], [23, -20], [34, 4], [15, 17], [0, 32], [-15, 17], [-34, 4]), '#e07f41');
    pair(ctx, () => { ctx.fillStyle = '#f9eedb'; ctx.fill(path((p) => { p.moveTo(0, 23.5); p.quadraticCurveTo(-1, 8, 6, 6); p.quadraticCurveTo(18, 4, 28, 5); p.quadraticCurveTo(18, 15, 9, 19); p.quadraticCurveTo(4, 23, 0, 23.5); })); });
    eyes(ctx, { gap: 12, y: -2, r: 3.2 }, m.mood, m.blink); cheeks(ctx, 20, 8, m.mood);
    solid(ctx, oval(0, 8, 3.8, 3), INK, { d: 0.7, rim: 0.3 }); mouth(ctx, 0, 12, m.mood, 4);
    ctx.save(); ctx.translate(-5, -22); ctx.rotate(-0.16);
    solid(ctx, blob([-19, 3], [-18, -9], [2, -14], [20, -7], [17, 4]), '#8c2f3b'); line(ctx, '#8c2f3b', 3, (c) => { c.moveTo(1, -11); c.lineTo(3, -16); }); ctx.restore();
    scarf(ctx, '#f0e3c8', '#2f6b6b', { w: 16, y: 26, tail: -1 });
  },
  owl(ctx, m) {
    solid(ctx, blob([-28, -24], [0, -34], [28, -24], [35, 14], [26, 50], [-26, 50], [-35, 14]), '#77658a', { d: 2.4 });
    pair(ctx, () => solid(ctx, blob([12, -26], [20, -30], [33, -42 + m.droop * 12], [31, -20], [22, -15]), '#77658a'));
    ctx.fillStyle = '#cdbfd0'; ctx.fill(blob([-15, 22], [15, 22], [20, 50], [-20, 50]));
    for (let r = 0; r < 3; r++) for (let i = -2 + (r % 2) * 0.5; i <= 2; i++) line(ctx, '#8b789c', 1.5, (c) => c.arc(i * 7, 30 + r * 6, 2.8, 0.2, Math.PI - 0.2));
    pair(ctx, () => { solid(ctx, oval(12, -5, 14.5), '#efe3d3', { d: 1.4 }); line(ctx, '#c98f3e', 1.6, (c) => c.arc(12, -5, 11.2, 0, TAU)); });
    line(ctx, '#c98f3e', 1.8, (c) => { c.moveTo(-2, -7); c.quadraticCurveTo(0, -9, 2, -7); });
    eyes(ctx, { gap: 12, y: -5, r: 5.2 }, m.mood, m.blink);
    solid(ctx, blob([-4.6, 2], [4.6, 2], [0, m.mood === 'happy' ? 10 : 13]), '#e9a13b', { d: 0.9 });
    if (m.mood === 'happy') solid(ctx, blob([-5.5, 9], [5.5, 9], [4, 18], [-4, 18]), '#a8443a', { d: 0.9 });
    if (m.mood === 'sad') line(ctx, INK, 1.7, (c) => c.arc(0, 19, 4, Math.PI * 1.15, Math.PI * 1.85));
    pair(ctx, () => solid(ctx, blob([20, 14], [35, 12], [39, 30], [29, 48], [20, 40]), '#665578'));
    solid(ctx, blob([-22, -22], [-14, -36], [4, -46], [28, -42], [36, -26], [30, -24], [22, -31], [22, -22]), '#2f6b4f');
    ctx.fillStyle = '#e9d9a8'; for (const [x, y] of [[-8, -31], [4, -37], [15, -34], [3, -28]]) ctx.fill(oval(x, y, 1.7));
    solid(ctx, box(-25, -26, 50, 7, 3.5), '#f3f0e6', { d: 1.1 }); pompom(ctx, 34, -23, 5, '#f3f0e6');
  },
  penguin(ctx, m) {
    const flap = m.mood === 'happy' ? m.wave * 0.25 + 0.75 : 0.12;
    pair(ctx, () => { ctx.save(); ctx.translate(27, 16); ctx.rotate(-flap); solid(ctx, blob([-4, -4], [6, -4], [12, 16], [6, 28], [-3, 18]), '#22314c'); ctx.restore(); });
    solid(ctx, blob([-20, -36], [0, -44], [20, -36], [29, 2], [33, 34], [24, 50], [-24, 50], [-33, 34], [-29, 2]), '#2c3d5b', { d: 2.4 });
    solid(ctx, blob([-15, 20], [15, 20], [24, 38], [17, 50], [-17, 50], [-24, 38]), '#f4eee1', { d: 1.3 });
    solid(ctx, path((p) => { p.moveTo(0, -17); p.bezierCurveTo(6, -30, 24, -24, 22, -6); p.bezierCurveTo(21, 9, 10, 16, 0, 16); p.bezierCurveTo(-10, 16, -21, 9, -22, -6); p.bezierCurveTo(-24, -24, -6, -30, 0, -17); }), '#f4eee1', { d: 1.3 });
    eyes(ctx, { gap: 10, y: -7, r: 3.4 }, m.mood, m.blink); cheeks(ctx, 15.5, 1, m.mood);
    solid(ctx, blob([-7, -1], [0, -4.5], [7, -1], [0, m.mood === 'happy' ? 3 : 6]), '#eb9a3c', { d: 0.9 });
    if (m.mood === 'happy') mouth(ctx, 0, 3.4, 'happy', 3.8);
    if (m.mood === 'sad') mouth(ctx, 0, 6.4, 'sad', 3.6);
    line(ctx, '#d8574c', 4, (c) => c.arc(0, -12, 28.5, Math.PI * 1.08, Math.PI * 1.92));
    pair(ctx, () => { solid(ctx, oval(28, -9, 7, 9.5), '#d8574c', { d: 1.6 }); });
    scarf(ctx, '#7fb4d6', '#f3f0e6', { w: 24, y: 15, h: 9 });
  },
  hedgehog(ctx, m) {
    const N = 19, lift = m.mood === 'happy' ? 2 + m.wave : m.droop * -4;
    for (const [r, color, off] of [[43, '#4a342e', 0], [38, '#6b4c3e', 0.5], [33, '#8a6450', 0]]) {
      const R0 = r * 0.86, spikes = path((p) => {
        for (let i = 0; i <= N; i++) {
          const a = Math.PI * (0.86 + ((i + off) / N) * 1.28), b = a + (Math.PI * 0.64) / N, R = r + lift;
          p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R * 0.84, 6 + Math.sin(a) * R * 0.84); p.lineTo(Math.cos(b) * R * 1.08, 6 + Math.sin(b) * R * 1.08);
        }
        p.quadraticCurveTo(R0, 44, 22, 48); p.lineTo(-22, 48); p.quadraticCurveTo(-R0, 44, -r * 0.8, 24); p.closePath();
      });
      solid(ctx, spikes, color, { d: 0.7, rim: 0.22 });
    }
    solid(ctx, shoulders(24, 23), '#a8794f');
    solid(ctx, path((p) => { p.moveTo(0, -11); p.bezierCurveTo(8, -21, 28, -16, 27, 5); p.bezierCurveTo(26, 21, 12, 27, 0, 27); p.bezierCurveTo(-12, 27, -26, 21, -27, 5); p.bezierCurveTo(-28, -16, -8, -21, 0, -11); }), '#e9c79c');
    pair(ctx, () => solid(ctx, oval(25, -7 + m.droop * 3, 5.4), '#b98760', { d: 1.1 }));
    eyes(ctx, { gap: 10.5, y: 3, r: 3.3 }, m.mood, m.blink); cheeks(ctx, 17.5, 10, m.mood);
    solid(ctx, oval(0, 8.6, 4.8, 4), INK, { d: 0.9, rim: 0.4 }); mouth(ctx, 0, 13.8, m.mood, 4);
    // 도토리 모자
    ctx.save(); ctx.translate(0, -19); ctx.rotate(-0.12); line(ctx, '#5a3a28', 3.4, (c) => { c.moveTo(0, -11); c.quadraticCurveTo(1, -16, 5, -18); });
    const cap = blob([-17, 3], [-14, -10], [0, -15], [14, -10], [17, 3], [0, 7]); solid(ctx, cap, '#c98a3c');
    ctx.save(); ctx.clip(cap); for (let i = -5; i < 6; i++) { line(ctx, 'rgba(78,48,35,.35)', 1.1, (c) => { c.moveTo(i * 6, -16); c.lineTo(i * 6 + 14, 8); c.moveTo(i * 6, -16); c.lineTo(i * 6 - 14, 8); }); } ctx.restore(); ctx.restore();
    scarf(ctx, '#7c5a94', null, { w: 19, y: 26, h: 9 });
  },
  deer(ctx, m) {
    pair(ctx, () => {
      line(ctx, '#a9835a', 4.6, (c) => { c.moveTo(8, -22); c.quadraticCurveTo(11, -34, 22, -37); c.quadraticCurveTo(27, -39, 27, -46); c.moveTo(13, -32); c.quadraticCurveTo(11, -40, 14, -46); });
      line(ctx, 'rgba(255,226,176,.5)', 1.3, (c) => { c.moveTo(7.5, -23); c.quadraticCurveTo(10, -34, 21, -38); });
      ctx.save(); ctx.translate(18, -13); ctx.rotate(m.droop * 0.7 - 0.1); solid(ctx, blob([-3, -4], [9, -10], [22, -5], [12, 5], [-2, 5]), '#b27a4c'); ctx.fillStyle = '#e8bfa0'; ctx.fill(blob([2, -2], [9, -6], [16, -3.5], [9, 2])); ctx.restore();
    });
    const cape = shoulders(31, 20); solid(ctx, cape, '#ece0c6');
    ctx.save(); ctx.clip(cape); line(ctx, C.berry, 3, (c) => { for (let x = -36; x <= 36; x += 6) c.lineTo(x, 39 + ((x / 6) & 1 ? 4 : 0)); }); line(ctx, C.fir, 2.4, (c) => { c.moveTo(-40, 47); c.lineTo(40, 47); }); ctx.restore();
    solid(ctx, blob([-18, -24], [0, -30], [18, -24], [21, -4], [14, 17], [9, 28], [-9, 28], [-14, 17], [-21, -4]), '#c08a58');
    ctx.fillStyle = '#f2dfc0'; for (const [x, y] of [[-7, -19], [7, -19], [0, -14], [-3.5, -24], [4, -24]]) ctx.fill(oval(x, y, 1.6));
    solid(ctx, oval(0, 16, 12, 10.5), '#f0dcbd', { d: 1.3 });
    eyes(ctx, { gap: 11.5, y: -4, r: 3.6 }, m.mood, m.blink); cheeks(ctx, 15, 5, m.mood);
    solid(ctx, oval(0, 11, 5.4, 3.8), '#4b2f2a', { d: 0.9, rim: 0.4 }); mouth(ctx, 0, 16.6, m.mood, 4.2);
    // 뿔에 건 털실 방울
    line(ctx, C.berry, 1.5, (c) => { c.moveTo(-22, -37); c.quadraticCurveTo(0, -25, 22, -37); });
    for (const [x, y, k] of [[-15, -34, '#7fb4d6'], [-5, -31.5, C.berry], [5, -31.5, '#ffc25c'], [15, -34, '#4e9670']]) pompom(ctx, x, y, 3.6, k);
    scarf(ctx, '#4e9670', null, { w: 17, y: 27, h: 8, tail: -1 });
  },
  mouse(ctx, m) {
    pair(ctx, () => { const y = -20 + m.droop * 7; solid(ctx, oval(25, y, 17.5), '#8e96a3', { d: 2 }); ctx.fillStyle = '#e2aaa2'; ctx.fill(oval(25.5, y + 1, 11.5)); });
    line(ctx, '#d9a097', 3, (c) => { const k = m.wave * 3; c.moveTo(18, 47); c.bezierCurveTo(38, 50, 30, 30, 43, 28 + k); });
    solid(ctx, shoulders(21, 24), '#c9543f');
    solid(ctx, blob([-20, -16], [0, -23], [20, -16], [25, 8], [10, 24], [-10, 24], [-25, 8]), '#a7afba');
    solid(ctx, oval(0, 13, 9.5, 7.5), '#e3e2de', { d: 1 });
    eyes(ctx, { gap: 9.5, y: 1, r: 3.8 }, m.mood, m.blink); cheeks(ctx, 16, 9, m.mood);
    pair(ctx, () => line(ctx, 'rgba(43,29,26,.45)', 1, (c) => { c.moveTo(9, 12); c.lineTo(23, 9); c.moveTo(9, 14); c.lineTo(23, 15); }));
    ctx.fillStyle = '#d9776d'; ctx.fill(oval(0, 8.6, 3.2, 2.6)); mouth(ctx, 0, 12.4, m.mood, 3.6);
    // 골무만 한 고깔
    ctx.save(); ctx.translate(1, -17); ctx.rotate(0.14); solid(ctx, blob([-13, 2], [-7, -13], [2, -31], [8, -13], [13, 2]), '#e9b44c');
    solid(ctx, box(-14, -3, 28, 7, 3.5), '#f3f0e6', { d: 1 }); pompom(ctx, 1.6, -22, 4.4, '#f3f0e6'); ctx.restore();
    scarf(ctx, '#3f6ea0', '#a9cfe4', { w: 21, y: 21, h: 12 });
  },
};
export const CUSTOMERS = Object.keys(FIGURES);
const TEAR_AT = { rabbit: [15, 8], bear: [18, 5], fox: [17, 6], owl: [21, 8], penguin: [14, 2], hedgehog: [15, 11], deer: [15, 5], mouse: [14, 9] };

// 몸짓을 FRAMES장으로 나눠 처음 쓸 때 한 번씩 그려 둔다. 최근 손님·크기 KEEP가지만 남긴다.
const MOVERS = new Set(['fox', 'penguin', 'hedgehog', 'mouse']); // wave로 몸을 움직이는 손님. 나머지는 한 장이면 된다
const FRAMES = 12, KEEP = 8, ROOM = 1.3, LOOP = { happy: 0.9, wait: 3.6, sad: 5 };
const books = new Map();
function pose(ctx, id, size, mood, blink, t) {
  const px = Math.ceil(size * scaleOf(ctx) * ROOM), key = `${id}|${px}`, book = books.get(key) ?? new Map();
  books.delete(key); books.set(key, book);
  if (books.size > KEEP) {
    const [oldest, pages] = books.entries().next().value;
    for (const c of pages.values()) c.width = c.height = 0;
    books.delete(oldest);
  }
  const frame = MOVERS.has(id) ? Math.floor((((t / LOOP[mood]) % 1) + 1) % 1 * FRAMES) : 0, name = `${mood}|${blink}|${frame}`;
  if (!book.has(name)) {
    const c = canvasOf(px, px), g = c.getContext('2d');
    g.translate(px / 2, px / 2); g.scale(px / (100 * ROOM), px / (100 * ROOM));
    FIGURES[id](g, { mood, blink, droop: mood === 'sad' ? 1 : 0, wave: Math.sin((frame / FRAMES) * TAU) });
    book.set(name, c);
  }
  return book.get(name);
}

export function drawCustomer(ctx, id, x, y, size, { mood = 'wait', t = 0 } = {}) {
  if (!FIGURES[id]) throw new Error(`모르는 손님: ${id}`);
  const phase = CUSTOMERS.indexOf(id) * 0.83;
  const breath = Math.sin((t + phase) * 2.1) * 0.012;
  const hop = mood === 'happy' ? Math.abs(Math.sin((t + phase) * 5.2)) * 3 : 0;
  const face = LOOP[mood] ? mood : 'wait', blink = face !== 'happy' && (t + phase) % 3.7 > 3.57;
  const sprite = pose(ctx, id, size, face, blink, t + phase);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  ctx.translate(0, 50 - hop);
  ctx.scale(1 - breath, 1 + breath);
  ctx.translate(0, -50 + (mood === 'sad' ? 1.5 : 0));
  ctx.drawImage(sprite, -50 * ROOM, -50 * ROOM, 100 * ROOM, 100 * ROOM);
  if (mood === 'sad') tear(ctx, ...TEAR_AT[id], t + phase);
  ctx.restore();
}
