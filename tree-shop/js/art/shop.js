// 판 뒤의 가게. 층마다 장소가 다르다. 세로 화면에서 보이는 곳은 판의 위(y0~y1)와 아래(front)뿐이라 볼거리는 거기에 둔다.
import { clamp, layer, wash } from './scene-kit.js';
import { alleyShop, pond, wrapRoom } from './places-1.js';
import { cafe, workshop, lanternAlley } from './places-2.js';
import { auroraHill, lodge } from './places-3.js';
import { launchPad } from './places-4.js';

const BAR_STEP = 160;  // 주소창이 접히며 높이가 조금 바뀌어도 다시 그리지 않게 올림하는 단위
const LOW = 560;       // 이보다 낮은 가로 화면은 눕힌 휴대폰: 머리판이 왼쪽, 도구가 오른쪽에 선다
// 장소마다 back(위에 붙는 정적인 뒤), front(바닥에 붙는 정적인 앞), live(움직이는 것)
const PLACES = [alleyShop, pond, wrapRoom, cafe, workshop, lanternAlley, auroraHill, lodge, launchPad];

/** 장소들이 함께 쓰는 자리표. L·R은 양옆 볼거리의 가운데, u는 물건 크기 배율 */
function plan(w, h) {
  const wide = w > h, low = wide && h <= LOW, side = wide ? Math.max(0, (w - h * 0.98) / 2) : 0;
  return {
    wide, low, side, tall: h,
    u: wide ? clamp(h / 560, 0.76, 1.6) : clamp(w / 390, 0.82, 1.7),
    y0: low ? 4 : wide ? 14 : 82,
    y1: wide ? h * 0.42 : clamp(h * 0.24, 148, 236),
    L: side ? side * (low ? 0.8 : 0.5) : w * 0.2,
    R: w - (side ? side * (low ? 0.62 : 0.5) : w * 0.2),
    desk: Math.round(low ? 170 : clamp(h * 0.3, 190, 290)),
    foot: low ? 30 : 92,
  };
}
// 도구와 점수 글자가 읽히도록 그 밑을 가라앉힌다
function dimFoot(g, w, m) { wash(g, 0, m.desk - m.foot - 20, w, m.foot + 20, [[0, 'rgba(18,14,30,0)'], [0.45, 'rgba(18,14,30,.34)'], [1, 'rgba(18,14,30,.5)']]); }
function dimSide(g, w, h) {
  const W = 260, fill = g.createLinearGradient(w - W, 0, w, 0);
  fill.addColorStop(0, 'rgba(18,14,30,0)'); fill.addColorStop(0.6, 'rgba(18,14,30,.3)'); fill.addColorStop(1, 'rgba(18,14,30,.42)');
  g.fillStyle = fill; g.fillRect(w - W, 0, W, h);
}

export function drawShop(ctx, w, h, t, { floor = 1 } = {}) {
  const id = clamp(Math.floor(floor) || 1, 1, PLACES.length), place = PLACES[id - 1];
  const tall = Math.ceil(h / BAR_STEP) * BAR_STEP, m = plan(w, tall);
  const back = layer(ctx, 'shop', id, w, tall, (g) => { place.back(g, w, tall, m); if (m.low) dimSide(g, w, tall); });
  const front = layer(ctx, 'counter', `${id}|${tall}`, w, m.desk, (g) => { place.front(g, w, m.desk, m); dimFoot(g, w, m); });
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  ctx.drawImage(back, 0, 0, w, tall);
  place.behind?.(ctx, w, h, t, m);              // 앞 물건에 가려지는 움직임
  ctx.drawImage(front, 0, h - m.desk, w, m.desk); // 앞쪽은 늘 화면 바닥에 붙는다
  place.live(ctx, w, h, t, m);
  ctx.restore();
}
