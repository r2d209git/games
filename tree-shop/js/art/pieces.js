// 장식 도장첩. 모든 그림을 미리 구워 두고, 매 프레임에는 drawImage만 한다.
import { KINDS, SPECIALS } from '../engine.js';
import { COLOR, CREAM, newCanvas, layer, stamp, carve, dot, rounded, blob, stroke, line, star, bow, bulb, shape } from './paint.js';
import { TONES, FIRST_SET, isOrnament, toneOf, paintOrnament } from './ornaments.js';
import { shelf, frost, crate, lampPost, snowdrift, starCell, markBadge, starredCell, beltTile, beltRail, beltEnd } from './cells.js';
import { paintIcon, ICONS } from './icons.js';

const ornament = (px, name) => carve(px, (c) => paintOrnament(c, name), { line: toneOf(name).line, scale: 0.98 });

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
  const fir = carve(px, (c) => paintOrnament(c, 'tree'), { line: TONES[1].line, scale: 0.46, shadow: 0 });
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

// 오로라 장식: 뒤로 번지는 빛 테두리와 앞의 작은 별. 장식 자체의 색은 건드리지 않는다
const AURORA = ['#7df0c0', '#59d6e8', '#8f9cff', '#e08af0', '#ffa6c8'];
export function auroraGlow(px) {
  return layer(px, (ctx) => {
    const g = ctx.createLinearGradient(-42, -42, 42, 42);
    AURORA.forEach((c, i) => g.addColorStop(i / (AURORA.length - 1), c));
    const frame = (c) => { c.moveTo(-30, -44); c.arcTo(44, -44, 44, 44, 15); c.arcTo(44, 44, -44, 44, 15); c.arcTo(-44, 44, -44, -44, 15); c.arcTo(-44, -44, 44, -44, 15); c.closePath(); };
    ctx.beginPath(); frame(ctx); ctx.fillStyle = '#1b2a5c'; ctx.fill();
    ctx.globalAlpha = 0.42; ctx.fillStyle = g; ctx.fill();
    for (const [w, a] of [[15, 0.25], [10, 0.45], [5.5, 1]]) { ctx.globalAlpha = a; ctx.strokeStyle = g; ctx.lineWidth = w; ctx.beginPath(); frame(ctx); ctx.stroke(); }
  });
}
export const auroraSpark = (px) => layer(px, (ctx) => {
  for (const [x, y, r] of [[-39, -39, 11], [40, 38, 9], [41, -40, 6]]) { star(ctx, x, y, r + 3.4, '#1b2a5c', 0.42, 0.06); star(ctx, x, y, r, '#f4fffb', 0.36, 0.06); }
});
export function cocoaTray(px) {
  return carve(px, (ctx) => {
    dot(ctx, 0, 34, 44, '#8a5a3b', 10); dot(ctx, 0, 31, 43, '#d69c64', 9); dot(ctx, 0, 31, 34, '#a86c42', 5.5);
    for (const [x, k] of [[-10, -1], [9, 1]]) stroke(ctx, '#ffffff', 6, (c) => { c.moveTo(x, -27); c.bezierCurveTo(x - 9 * k, -33, x + 9 * k, -38, x, -45); });
    stroke(ctx, CREAM, 8.5, (c) => c.ellipse(27, 4, 10, 12, 0, 0, 7));
    shape(ctx, CREAM, (c) => { c.moveTo(-28, -16); c.lineTo(-26, 25); c.quadraticCurveTo(-24, 34, -14, 34); c.lineTo(13, 34); c.quadraticCurveTo(23, 34, 25, 25); c.lineTo(27, -16); });
    rounded(ctx, -27, 5, 53, 7, 1, '#d0443d'); rounded(ctx, -26, 16, 51, 7, 1, '#429c69');
    dot(ctx, 0, -16, 28, CREAM, 10); dot(ctx, 0, -15, 22.5, '#6d3a20', 6.8);
    rounded(ctx, -13, -21, 13, 9, 3.5, '#ffffff'); rounded(ctx, 2, -17, 12, 8, 3.5, '#ffe3e0');
  }, { line: '#3a1a10' });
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
/** cellPx: 장치 픽셀로 잰 한 칸. set: 그 층의 장식 이름 여섯. 둘 중 하나가 바뀌면 새로 만든다 */
export function createAtlas(cellPx, set = FIRST_SET) {
  const px = Math.max(8, Math.round(cellPx)), baked = new Map();
  const plain = set.map((name) => ornament(px, name));
  const once = (key, make) => { if (!baked.has(key)) baked.set(key, make()); return baked.get(key); };
  const floor = shelf(px), half = floor.width / 2;
  const ART = {
    shine: () => halo(px), tieBack: () => tieBack(px), tieFront: () => tieFront(px), ball: () => packedSnow(px),
    frost1: () => frost(px, 1), frost2: () => frost(px, 2), box1: () => crate(px, 1), box2: () => crate(px, 2),
    cocoa: () => cocoaTray(px), auroraGlow: () => auroraGlow(px), auroraSpark: () => auroraSpark(px),
    lamp1: () => lampPost(px, 1), lamp2: () => lampPost(px, 2), lamp3: () => lampPost(px, 3), drift: () => snowdrift(px),
    starred: () => starredCell(px), rail: () => beltRail(px), beltEnd: () => beltEnd(px), 'belt1': () => beltTile(px, 1), 'belt-1': () => beltTile(px, -1),
  };
  const art = (key) => once(key, ART[key]);
  const markArt = (kind) => once(`mark${kind}`, () => starCell(px, plain[kind], TONES[kind]));
  const badgeArt = (kind) => once(`badge${kind}`, () => markBadge(px, plain[kind], TONES[kind]));
  const specialArt = (sp, kind) => (sp === 'globe' ? once(sp, () => globe(px)) : once(sp + kind, () => RECIPE[sp](px, kind, plain[kind], art('ball'))));

  // 첫 화면을 막지 않게 나머지는 한 장씩 틈틈이 굽는다. 그 전에 필요해지면 그 자리에서 굽는다
  const jobs = [
    ...Object.keys(ART).map((key) => () => art(key)), () => specialArt('globe', -1),
    ...set.flatMap((_, k) => SPECIALS.filter((sp) => sp !== 'globe').map((sp) => () => specialArt(sp, k))),
  ];
  const turn = ++warming;
  const warmUp = () => { if (turn !== warming || !jobs.length) return; jobs.shift()(); setTimeout(warmUp, 24); };
  setTimeout(warmUp, 60);

  function draw(ctx, { kind, sp, tied, item, shift }, x, y, { scale = 1, sx = 1, sy = 1, rot = 0, alpha = 1, glow = 0 } = {}) {
    if (alpha <= 0) return;
    const toy = item === 'cocoa' ? art('cocoa') : sp ? specialArt(sp, kind) : plain[kind];
    if (!toy) return;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.scale(scale * sx, scale * sy);
    const base = ctx.globalAlpha * Math.min(1, alpha);
    if (glow > 0) { ctx.globalAlpha = base * Math.min(1, glow); ctx.drawImage(art('shine'), -half, -half); }
    ctx.globalAlpha = base;
    if (shift) ctx.drawImage(art('auroraGlow'), -half, -half);
    if (tied) ctx.drawImage(art('tieBack'), -half, -half);
    if (shift) ctx.drawImage(toy, -half * 0.88, -half * 0.88, half * 1.76, half * 1.76);
    else ctx.drawImage(toy, -half, -half);
    if (tied) ctx.drawImage(art('tieFront'), -half, -half);
    if (shift) ctx.drawImage(art('auroraSpark'), -half, -half);
    ctx.restore();
  }
  // 판은 선반만 먼저 깔고, 서리와 상자는 on 없이 불러 장식 위에 덮는다
  function drawCell(ctx, { on, frost: cold, box, lamp, drift, mark, starred }, x, y) {
    const left = Math.round(x - half), top = Math.round(y - half), put = (image) => ctx.drawImage(image, left, top);
    if (on) {
      put(floor);
      if (starred) put(art('starred'));
      else if (plain[mark]) { put(markArt(mark)); put(badgeArt(mark)); }
    } else if (plain[mark] && !starred) put(badgeArt(mark)); // 장식 위에 다시 얹으면 표가 가려지지 않는다
    if (cold > 0) put(art(`frost${Math.min(2, cold)}`));
    if (box > 0) put(art(`box${Math.min(2, box)}`));
    if (lamp > 0) put(art(`lamp${Math.min(3, lamp)}`));
    if (drift) put(art('drift'));
  }
  /** 선반 위, 장식 아래에 까는 벨트. phase가 0에서 1로 가면 한 칸 움직인다 */
  function drawBelt(ctx, x0, y, cells, dir, phase = 0) {
    const left = Math.round(x0 - px / 2), top = Math.round(y - px / 2), tile = art(dir < 0 ? 'belt-1' : 'belt1');
    const run = Math.round((((phase * (dir < 0 ? -1 : 1)) % 1) + 1) % 1 * px);
    ctx.save();
    ctx.beginPath(); ctx.rect(left, top, px * cells, px); ctx.clip();
    for (let i = run ? -1 : 0; i < cells; i++) ctx.drawImage(tile, left + i * px + run, top);
    for (let i = 0; i < cells; i++) ctx.drawImage(art('rail'), left + i * px, top);
    ctx.restore();
    for (const x of [left, left + px * cells]) ctx.drawImage(art('beltEnd'), Math.round(x - half), Math.round(y - half));
  }
  return { draw, drawCell, drawBelt, size: px };
}

// ---- 단추와 주문표에 쓰는 그림 한 장
const frostIcon = (px) => {
  const ice = frost(px, 2), flake = ornament(px, 'flake');
  return carve(px, (c) => { rounded(c, -43, -43, 86, 86, 12, '#5f9cc8'); stamp(c, ice, px, 0, 0, 0.93); stamp(c, flake, px, 0, 0, 0.5); }, { line: '#38547a', dusk: '#3d6f9c', warm: '#b5dcf0' });
};
const starMarkIcon = (px) => carve(px, (c) => {
  rounded(c, -43, -43, 86, 86, 14, '#14264d');
  // 썰매 날 두 줄이 별을 지나 하늘로 휘어 오른다
  for (const k of [0, 11]) stroke(c, '#b9cdf5', 4, (p) => { p.moveTo(-35, 21 + k); p.bezierCurveTo(-8, 25 + k, 10 + k * 0.6, 12 + k, 16 + k, -12); });
  star(c, 17, -17, 22, '#ffd67c', 0.5, 0.12);
  for (const [x, y, r] of [[-26, 27, 9], [2, 19, 9], [-22, -20, 7]]) star(c, x, y, r, '#fff6d2', 0.45, 0.08);
}, { line: '#0b142c' });
const beltIcon = (px) => carve(px, (c) => {
  rounded(c, -44, -17, 88, 40, 20, '#c98b52'); rounded(c, -39, -12, 78, 30, 15, '#355f5a');
  for (const x of [-25, 0, 25]) { dot(c, x, 3, 9, '#c98b52'); dot(c, x, 3, 3.4, '#3a1e12'); }
  line(c, '#ffcf6e', 9, [-24, -33], [22, -33]); line(c, '#ffcf6e', 9, [10, -44], [23, -33], [10, -22]);
}, { line: '#3a1e12' });
const auroraIcon = (px, set) => {
  const glow = auroraGlow(px), toy = ornament(px, set[5]), spark = auroraSpark(px);
  return layer(px, (c) => { stamp(c, glow, px, 0, 0, 0.94); stamp(c, toy, px, 0, 0, 0.8); stamp(c, spark, px, 0, 0, 0.94); });
};
const DEVICE = {
  box: (px) => crate(px, 2), frost: frostIcon, cocoa: cocoaTray, lamp: (px) => lampPost(px, 1), drift: snowdrift,
  star_mark: starMarkIcon, belt: beltIcon, aurora: auroraIcon,
};
/** 자리 이름(KINDS)은 set의 그 자리 장식을 준다. 'star'는 보상 별이고, 별 장식이 든 set을 함께 줄 때만 별 장식이다 */
export function iconOf(what, px, set = FIRST_SET) {
  const fit = px * (what.endsWith('lights') ? 0.8 : 0.94), slot = KINDS.indexOf(what);
  let art;
  if (slot >= 0) art = ornament(fit, set[slot]);
  else if (SPECIALS.includes(what)) art = RECIPE[what](fit, 0, ornament(fit, set[0]), what === 'snowball' && packedSnow(fit));
  else if (DEVICE[what]) art = DEVICE[what](fit, set);
  else if (ICONS.includes(what) && !set.includes(what)) art = carve(fit, (c) => paintIcon(c, what), { line: COLOR.ink });
  else if (isOrnament(what)) art = ornament(fit, what);
  else throw new Error(`모르는 그림입니다: ${what}`);
  const out = newCanvas(px);
  out.getContext('2d').drawImage(art, (out.width - art.width) / 2, (out.height - art.height) / 2);
  return out;
}
