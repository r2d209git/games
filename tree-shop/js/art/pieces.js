// 장식 도장첩. 모든 그림을 미리 구워 두고, 매 프레임에는 drawImage만 한다.
import { KINDS, SPECIALS } from '../engine.js';
import { COLOR, newCanvas, layer, stamp, carve, dot, rounded, blob, stroke, line, star, bow, bulb } from './paint.js';
import { TONES, paintOrnament } from './ornaments.js';
import { paintIcon, ICONS } from './icons.js';

const CREAM = '#fbf1d9';
const ornament = (px, kind, scale = 0.98) => carve(px, (c) => paintOrnament(c, kind), { line: TONES[kind].line, scale });

// ---- 특수 장식
// 전구 줄은 몸을 감고 돌아 얼굴과 무늬를 가리지 않는다. 양끝 전구가 터지는 방향을 알린다
const ROW = { wire: [[-50, 4], [-34, 16], [-22, 18], [-10, 15], [4, 11], [18, 4], [32, 0], [50, 4]], bulbs: [[-42, 9], [-15, 16], [15, 6], [42, 2]] };
const COL = { wire: [[0, -50], [-20, -40], [-27, -20], [-20, 0], [4, 8], [24, 18], [26, 34], [8, 40], [0, 50]], bulbs: [[-4, -43], [-24, -12], [24, 24], [4, 43]] };
function lights(px, toy, { wire, bulbs }) {
  return layer(px, (ctx) => {
    stamp(ctx, toy, px, 0, 0, 0.9);
    const trace = (c) => {
      c.moveTo(...wire[0]);
      for (let i = 1; i < wire.length - 1; i++) { const [x, y] = wire[i], [p, q] = wire[i + 1], end = i === wire.length - 2; c.quadraticCurveTo(x, y, end ? p : (x + p) / 2, end ? q : (y + q) / 2); }
    };
    stroke(ctx, COLOR.ink, 7, trace);
    stroke(ctx, '#58a86c', 3.4, trace);
    ['#ffcf5e', '#ff7d62', '#7fd0ff', '#ffcf5e'].forEach((c, i) => bulb(ctx, ...bulbs[i], i % 3 ? 7 : 8.5, c));
  });
}
function gift(px, kind, toy) {
  const t = TONES[kind];
  const box = carve(px, (ctx) => {
    rounded(ctx, -35, 10, 70, 33, 5, t.main);
    rounded(ctx, -7, 10, 14, 33, 1, CREAM);
    rounded(ctx, -40, 2, 80, 14, 5, t.pale);
    rounded(ctx, -8, 2, 16, 14, 1, CREAM);
    bow(ctx, 0, 14, 1.05, CREAM, '#e2c795');
  }, { line: t.line });
  return layer(px, (ctx) => {
    for (const [x, y, r] of [[-37, -22, 7], [37, -26, 8], [-29, -41, 4.5], [30, -44, 4]]) { star(ctx, x, y, r + 2.4, COLOR.ink); star(ctx, x, y, r, COLOR.lamp); }
    stamp(ctx, toy, px, 0, -15, 0.76);
    stamp(ctx, box, px);
  });
}
const packedSnow = (px) => carve(px, (ctx) => {
  dot(ctx, 0, 0, 40, '#f8f8f4');
  dot(ctx, 1, 1, 32, '#d3e6f1');
  dot(ctx, -1, -1, 30, '#e3f0f6');
}, { line: '#38547a', dusk: '#3d6f9c', warm: '#a9cfe6' });
function snowball(px, kind, toy, ball) {
  return layer(px, (ctx) => {
    stamp(ctx, ball, px);
    stamp(ctx, toy, px, 0, -1, 0.7);
    for (const a of [0.5, 3.6]) stroke(ctx, '#8fb6d2', 3.6, (c) => c.arc(0, 0, 36.5, a, a + 0.75));
  });
}
function globe(px) {
  const glass = carve(px, (ctx) => {
    dot(ctx, 0, -8, 36, '#5d93c4');
    ctx.save(); ctx.beginPath(); ctx.arc(0, -8, 33, 0, 7); ctx.clip();
    const sky = ctx.createLinearGradient(0, -42, 0, 26);
    sky.addColorStop(0, '#2d4a7c'); sky.addColorStop(1, '#ffcf83');
    ctx.fillStyle = sky; ctx.fillRect(-40, -46, 80, 80);
    dot(ctx, 0, 27, 34, '#fbf8ee', 16);
    ctx.restore();
  }, { line: '#1b2f55' });
  const fir = carve(px, (c) => paintOrnament(c, 1), { line: TONES[1].line, scale: 0.46, shadow: 0 });
  const base = carve(px, (ctx) => {
    blob(ctx, [[-28, 22], [28, 22], [36, 43], [-36, 43]], 6, '#a86c42');
    line(ctx, COLOR.lamp, 4, [-26, 32], [26, 32]);
  }, { line: '#3a1e12' });
  return layer(px, (ctx) => {
    stamp(ctx, glass, px); stamp(ctx, fir, px, 0, -3);
    for (const [x, y, r] of [[-20, -20, 3], [18, -25, 3.4], [-9, -33, 2.4], [24, -7, 2.8], [-25, -3, 2.6], [8, -35, 2]]) dot(ctx, x, y, r, '#fffdf4');
    stroke(ctx, 'rgba(255,255,255,.75)', 4.5, (c) => c.arc(0, -8, 28, 3.6, 4.35));
    stamp(ctx, base, px);
  });
}
// 묶는 끈은 장식 뒤로 지나 네 귀에 걸리고, 앞에는 가는 띠와 매듭만 온다
const tieBack = (px) => carve(px, (ctx) => {
  for (const d of [-1, 1]) { line(ctx, '#f9dfe4', 13, [-43 * d, -43], [43 * d, 43]); line(ctx, '#e0648a', 6.5, [-43 * d, -43], [43 * d, 43]); }
}, { line: '#511431', width: 2.4, shadow: 0 });
const tieFront = (px) => carve(px, (ctx) => {
  const band = (c) => { c.moveTo(-45, 14); c.quadraticCurveTo(0, 28, 45, 14); };
  stroke(ctx, '#f9dfe4', 11, band); stroke(ctx, '#e0648a', 5.5, band);
  bow(ctx, 0, 21, 1.02, '#ee7597', '#b23a62');
}, { line: '#511431', width: 2.4, shadow: 0.3 });

// ---- 칸
function shelf(px) {
  return layer(px, (ctx) => {
    rounded(ctx, -49, -49, 98, 98, 13, '#7d5138');
    rounded(ctx, -46, -46, 92, 92, 11, '#2f1d20');
    rounded(ctx, -46, -42, 92, 88, 11, '#432c2d');
    const pool = ctx.createRadialGradient(0, -8, 4, 0, 0, 56);
    pool.addColorStop(0, 'rgba(255,190,104,.3)'); pool.addColorStop(1, 'rgba(255,190,104,0)');
    rounded(ctx, -46, -42, 92, 88, 11, pool);
    line(ctx, 'rgba(255,205,140,.35)', 2, [-36, 45], [36, 45]);
  });
}
// 장식 위에 덮이므로 가운데는 비쳐 보이고, 한 겹은 귀퉁이에만, 두 겹은 둘레에 눈이 쌓인다
const DRIFT = [
  [[-42, -42, 15], [-28, -45, 9], [-45, -27, 9], [42, 42, 15], [27, 45, 10], [45, 27, 9], [42, -44, 9], [-43, 43, 11], [-31, 46, 6]],
  [[-41, -41, 18], [41, -41, 17], [-41, 41, 18], [41, 41, 19], [-22, -46, 13], [-3, -47, 10], [18, -46, 13], [-22, 45, 14], [0, 47, 12], [21, 45, 14], [-46, -20, 12], [-47, 0, 9], [-46, 20, 13], [46, -20, 12], [47, 1, 10], [46, 20, 13]],
];
function frost(px, depth) {
  const inside = (ctx, color) => { rounded(ctx, -46, -46, 92, 92, 11, color); ctx.clip(); };
  const drift = carve(px, (ctx) => {
    inside(ctx, 'rgba(0,0,0,0)');
    DRIFT[depth - 1].forEach(([x, y, r]) => dot(ctx, x, y, r, '#f6fbfd'));
  }, { line: '#6b9dc2', width: 1.6, shadow: 0, dusk: '#4f8fbd', warm: '#b5dcf0' });
  return layer(px, (ctx) => {
    ctx.save(); inside(ctx, depth > 1 ? 'rgba(160,214,246,.22)' : 'rgba(160,214,246,.08)');
    for (const x of depth > 1 ? [-18, 20] : [20]) line(ctx, 'rgba(255,255,255,.34)', 5, [x + 12, -32], [x - 6, -6]);
    ctx.restore();
    ctx.save(); inside(ctx, 'rgba(0,0,0,0)'); stamp(ctx, drift, px); ctx.restore();
    const flakes = depth > 1 ? [[-34, -34], [34, 34], [34, -34], [-34, 34]] : [[-37, -37], [37, 37]];
    for (const [x, y] of flakes) for (let i = 0; i < 3; i++) { const X = Math.cos(i * 1.047 + 0.3) * 6.5, Y = Math.sin(i * 1.047 + 0.3) * 6.5; line(ctx, '#6fa6cb', 2.4, [x - X, y - Y], [x + X, y + Y]); }
  });
}
function crate(px, depth) {
  return carve(px, (ctx) => {
    rounded(ctx, -42, -41, 84, 83, 9, '#cf9c62');
    if (depth > 1) {
      for (const x of [-27, 27]) for (const y of [-25, 27]) star(ctx, x, y, 7, '#f2d3a0');
      rounded(ctx, -8, -41, 16, 83, 0.1, COLOR.berry); rounded(ctx, -42, -8, 84, 16, 0.1, COLOR.berry);
      bow(ctx, 0, -1, 1.5, '#e2574c', '#96282f');
    } else {
      rounded(ctx, -42, -41, 84, 25, 9, '#e0b478');
      line(ctx, '#8f5f36', 3, [-42, -16], [42, -16]);
      rounded(ctx, -9, -41, 18, 40, 1, '#f4e3bd');
      blob(ctx, [[42, 14], [30, 19], [31, 28], [18, 31], [16, 43], [33, 42], [42, 34]], 0, '#5b3826');
      line(ctx, '#f4dcae', 3.4, [42, 14], [30, 19], [31, 28], [18, 31], [16, 42]);
      stroke(ctx, '#8f5f36', 4, (c) => c.arc(-20, 16, 9, 0, 7));
      line(ctx, '#8f5f36', 4, [-20, 11], [-20, 21]); line(ctx, '#8f5f36', 4, [-25, 16], [-15, 16]);
    }
  }, { line: '#452413' });
}
const halo = (px) => layer(px, (ctx) => {
  const g = ctx.createRadialGradient(0, 0, 18, 0, 0, 64);
  g.addColorStop(0, 'rgba(255,214,130,1)'); g.addColorStop(0.55, 'rgba(255,194,92,.6)'); g.addColorStop(1, 'rgba(255,194,92,0)');
  dot(ctx, 0, 0, 65, g);
});

const RECIPE = {
  rowlights: (px, kind, toy) => lights(px, toy, ROW), collights: (px, kind, toy) => lights(px, toy, COL),
  gift, snowball, globe,
};
let warming = 0;
/** cellPx: 장치 픽셀로 잰 한 칸. 크기가 바뀌면 새로 만든다 */
export function createAtlas(cellPx) {
  const px = Math.max(8, Math.round(cellPx));
  const plain = KINDS.map((_, k) => ornament(px, k)), baked = new Map();
  const back = tieBack(px), front = tieFront(px), shine = halo(px), floor = shelf(px), ball = packedSnow(px);
  const ice = [null, frost(px, 1), frost(px, 2)], crates = [null, crate(px, 1), crate(px, 2)];
  const half = floor.width / 2;

  function specialArt(sp, kind) {
    const key = sp === 'globe' ? sp : `${sp}${kind}`;
    if (!baked.has(key)) baked.set(key, RECIPE[sp](px, kind, plain[kind], ball));
    return baked.get(key);
  }
  // 특수 장식은 첫 화면을 막지 않게 한 장씩 틈틈이 굽는다. 그 전에 필요해지면 그 자리에서 굽는다
  const jobs = [['globe', -1], ...KINDS.flatMap((_, k) => SPECIALS.filter((sp) => sp !== 'globe').map((sp) => [sp, k]))];
  const turn = ++warming;
  const warmUp = () => { if (turn !== warming || !jobs.length) return; specialArt(...jobs.shift()); setTimeout(warmUp, 24); };
  setTimeout(warmUp, 60);

  function draw(ctx, { kind, sp, tied }, x, y, { scale = 1, sx = 1, sy = 1, rot = 0, alpha = 1, glow = 0 } = {}) {
    if (alpha <= 0) return;
    const art = sp ? specialArt(sp, kind) : plain[kind];
    if (!art) return;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.scale(scale * sx, scale * sy);
    const base = ctx.globalAlpha * Math.min(1, alpha);
    if (glow > 0) { ctx.globalAlpha = base * Math.min(1, glow); ctx.drawImage(shine, -half, -half); }
    ctx.globalAlpha = base;
    if (tied) ctx.drawImage(back, -half, -half);
    ctx.drawImage(art, -half, -half);
    if (tied) ctx.drawImage(front, -half, -half);
    ctx.restore();
  }
  // 판은 선반만 먼저 깔고, 서리와 상자는 on 없이 불러 장식 위에 덮는다
  function drawCell(ctx, { on, frost: cold, box }, x, y) {
    const left = Math.round(x - half), top = Math.round(y - half);
    if (on) ctx.drawImage(floor, left, top);
    if (cold > 0) ctx.drawImage(ice[Math.min(2, cold)], left, top);
    if (box > 0) ctx.drawImage(crates[Math.min(2, box)], left, top);
  }
  return { draw, drawCell, size: px };
}

/** 단추와 주문표에 쓰는 그림 한 장 */
export function iconOf(what, px) {
  const fit = px * (what.endsWith('lights') ? 0.8 : 0.94), kind = KINDS.indexOf(what);
  let art;
  if (kind >= 0) art = ornament(fit, kind);
  else if (SPECIALS.includes(what)) art = RECIPE[what](fit, 0, ornament(fit, 0), what === 'snowball' && packedSnow(fit));
  else if (what === 'box') art = crate(fit, 2);
  else if (what === 'frost') {
    const ice = frost(fit, 2), flake = ornament(fit, KINDS.indexOf('flake'));
    art = carve(fit, (c) => { rounded(c, -43, -43, 86, 86, 12, '#5f9cc8'); stamp(c, ice, fit, 0, 0, 0.93); stamp(c, flake, fit, 0, 0, 0.5); }, { line: '#38547a', dusk: '#3d6f9c', warm: '#b5dcf0' });
  }
  else if (ICONS.includes(what)) art = carve(fit, (c) => paintIcon(c, what), { line: COLOR.ink });
  else throw new Error(`모르는 그림입니다: ${what}`);
  const out = newCanvas(px);
  out.getContext('2d').drawImage(art, (out.width - art.width) / 2, (out.height - art.height) / 2);
  return out;
}
