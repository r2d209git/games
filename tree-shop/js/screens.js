// 판 말고 모든 화면: 마을, 가게 머리, 주문 카드, 결과 카드, 설정.
import { iconOf } from './art/pieces.js';
import { drawTown, bulbAt, treeHeight, floorBand, drawCustomer, drawShop } from './art/scenes.js';
import { LEVELS } from './levels.js';
import { FLOORS, floorOf, ORNAMENT_NAMES } from './floors.js';
import { KINDS, TOOLS, WARM_FULL } from './engine.js';

const MAX_DPR = 2;
const NAMES = {
  frost: '서리', box: '포장 상자', cocoa: '코코아 배달', lamp: '등불', drift: '눈더미', star: '별길',
  rowlights: '가로 전구 줄', collights: '세로 전구 줄', gift: '선물 폭죽', snowball: '눈덩이', globe: '스노볼',
};
/** 주문 이름 → 그 층에서 보이는 이름. 자리 이름(KINDS)은 층의 장식으로 바뀐다 */
const nameOf = (what, set) => (KINDS.includes(what) ? ORNAMENT_NAMES[set[KINDS.indexOf(what)]] : NAMES[what]);
const artOf = (what) => (what === 'star' ? 'star_mark' : what);
const GUESTS = { rabbit: '토끼', bear: '곰', fox: '여우', owl: '부엉이', penguin: '펭귄', hedgehog: '고슴도치', deer: '사슴', mouse: '생쥐', dodam: '썰매 사슴 도담이', santa: '산타' };

export function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k === 'class') node.className = v;
    else if (v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : v);
  }
  node.append(...kids.flat().filter((x) => x !== null && x !== undefined));
  return node;
}
function icon(what, css, set) {
  const c = iconOf(what, css * MAX_DPR, set), copy = el('canvas', { width: c.width, height: c.height, 'aria-hidden': 'true', class: 'icon' });
  copy.style.width = copy.style.height = `${css}px`;
  copy.getContext('2d').drawImage(c, 0, 0);
  return copy;
}
const fit = (canvas) => {
  const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(MAX_DPR, devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
  const ctx = canvas.getContext('2d'); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
};
/** 화면에 붙어 있는 동안만 도는 그리기. 배경은 초당 20번이면 넉넉하다 */
function animate(canvas, draw, fps = 20) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let prev = -1e9, seen = false;
  const loop = (now) => {
    if (canvas.isConnected) seen = true; else if (seen) return;
    requestAnimationFrame(loop);
    if (!canvas.isConnected || document.hidden || now - prev < 1000 / fps - 4) return;
    prev = now;
    const { ctx, w, h } = fit(canvas);
    if (w && h) draw(ctx, w, h, still ? 0 : now / 1000);
  };
  requestAnimationFrame(loop);
  return canvas;
}
function guest(id, mood, css) {
  const c = el('canvas', { class: 'guest', role: 'img', 'aria-label': `${GUESTS[id]} 손님` });
  c.style.width = c.style.height = `${css}px`;
  return animate(c, (ctx, w, h, t) => drawCustomer(ctx, id, w / 2, h / 2, Math.min(w, h), { mood, t }), 24);
}
const starRow = (n, css = 22) => el('span', { class: 'stars', role: 'img', 'aria-label': `별 ${n}개` }, [1, 2, 3].map((i) => { const s = icon('star', css); if (i > n) s.classList.add('off'); return s; }));

// ---- 마을
export function townScreen({ save, lit, fresh, onPlay, onSettings }) {
  const total = LEVELS.length, current = Math.min(total, lit + 1);
  const canvas = el('canvas', { class: 'town-view', 'aria-hidden': 'true' });
  const tree = el('div', { class: 'town-tree' });
  const scroller = el('div', { class: 'town-scroll', tabindex: '-1' }, tree);
  const stars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  const root = el('section', { class: 'town' }, canvas, scroller,
    el('header', { class: 'town-head' }, el('h1', {}, '반짝반짝 트리 가게'), el('span', { class: 'purse' }, icon('star', 20), `${stars}`), el('button', { class: 'round', 'aria-label': '설정', onclick: onSettings }, gear())),
    el('footer', { class: 'town-foot' }, el('button', { class: 'go', onclick: () => onPlay(current) }, lit >= total ? '마지막 주문 다시 받기' : `${current}번째 주문 받기`)));
  const plates = FLOORS.map((f) => el('span', { class: `plate${lit + 1 >= f.from ? '' : ' shut'}` }, el('b', {}, `${f.id}층`), lit + 1 >= f.from ? f.name : '아직 안 보여요'));
  let width = 0;
  const place = () => {
    const w = scroller.clientWidth;
    if (!w || w === width) return;
    width = w;
    tree.style.height = `${treeHeight(w, total)}px`;
    tree.replaceChildren(...LEVELS.map(({ id }) => {
      const p = bulbAt(id, w), open = id <= lit + 1, got = save.stars[id] ?? 0;
      const b = el('button', { class: `bulb${open ? '' : ' shut'}`, disabled: !open, 'aria-label': `${id}번째 주문${got ? `, 별 ${got}개` : open ? '' : ', 아직 잠김'}`, onclick: () => onPlay(id) }); // 숫자는 그림(paintBulb)이 전구 안에 쓴다. 여기서 또 쓰면 겹쳐 보인다
      b.style.left = `${p.x}px`; b.style.top = `${p.y}px`;
      if (got) b.append(el('i', {}, '★'.repeat(got)));
      return b;
    }), ...plates);
    FLOORS.forEach((f, i) => { plates[i].style.top = `${floorBand(f.id, w).bottom}px`; });
    scroller.scrollTop = bulbAt(current, w).y - scroller.clientHeight * 0.55;
  };
  new ResizeObserver(place).observe(scroller);
  const born = performance.now();
  animate(canvas, (ctx, w, h, t) => {
    const shown = fresh && performance.now() - born < 700 ? lit - 1 : lit; // 방금 깬 판의 전구는 잠깐 뒤에 켜진다
    drawTown(ctx, w, h, t, { lit: shown, total, current: shown + 1, scroll: scroller.scrollTop });
  }, 60);
  return root;
}
const gear = () => { const s = el('span', { class: 'gear', 'aria-hidden': 'true' }); s.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.4"/><circle cx="8.5" cy="17" r="2.4"/></svg>'; return s; };

// ---- 가게(판이 놓이는 화면)
export function shopScreen({ level, onPause, onTool }) {
  const floor = floorOf(level.id), { set } = floor;
  const back = animate(el('canvas', { class: 'shop-back', 'aria-hidden': 'true' }), (ctx, w, h, t) => drawShop(ctx, w, h, t, { floor: floor.id }), 12);
  const canvas = el('canvas', { class: 'shelf', tabindex: '0', role: 'application', 'aria-label': '장식 선반. 방향키로 옮기고 엔터로 고릅니다.' });
  const goals = level.goals.map((g) => { const n = el('b', {}, `${g.n}`); const node = el('li', { 'aria-label': nameOf(g.what, set) }, icon(artOf(g.what), 30, set), n); return { node, n, left: g.n }; });
  const moves = el('b', { class: 'moves-n' }, `${level.moves}`), score = el('b', {}, '0');
  const face = el('div', { class: 'face' }, guest(level.customer, 'wait', 64));
  const tools = Object.entries(TOOLS).map(([name, label]) => el('button', { class: 'tool', 'data-tool': name, 'aria-pressed': 'false', onclick: () => onTool(name) }, icon(name, 30), el('span', {}, label)));
  const heat = el('i'), count = el('b', {}, '1');
  const tip = el('p', { class: 'tip', hidden: true });
  const root = el('section', { class: 'shop' }, back,
    el('header', { class: 'counter' }, face, el('ul', { class: 'goals', 'aria-label': '주문' }, goals.map((g) => g.node)), el('div', { class: 'moves' }, moves, el('small', {}, '번 남음')), el('button', { class: 'round', 'aria-label': '잠깐 멈춤', onclick: onPause }, gear())),
    el('div', { class: 'shelf-box' }, canvas, tip),
    el('footer', { class: 'bench' }, el('div', { class: 'warmth', 'aria-label': '온기' }, icon('warmth', 30), count, el('span', { class: 'heat' }, heat)), tools, el('div', { class: 'score' }, el('small', {}, '점수'), score)));
  return {
    root, canvas,
    update(v) {
      v.goals.forEach((g, i) => { const o = goals[i]; if (o.left !== g.left) { o.left = g.left; o.n.textContent = g.left || '✓'; o.node.classList.toggle('done', !g.left); o.node.classList.remove('bump'); void o.node.offsetWidth; o.node.classList.add('bump'); } });
      moves.textContent = v.moves; moves.parentNode.classList.toggle('few', v.moves <= 5);
      score.textContent = v.score.toLocaleString('ko-KR'); count.textContent = v.warmth; heat.style.transform = `scaleX(${v.warm / WARM_FULL})`;
      tools.forEach((b) => { b.disabled = v.warmth < 1; });
    },
    tool(name) { tools.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tool === name))); },
    tip(text) { tip.textContent = text ?? ''; tip.hidden = !text; },
    mood(m) { face.replaceChildren(guest(level.customer, m, 64)); },
  };
}

// ---- 카드
function card(label, kids, onClose) {
  const box = el('div', { class: 'card', role: 'dialog', 'aria-modal': 'true', 'aria-label': label, tabindex: '-1' }, kids);
  const veil = el('div', { class: 'veil' }, box);
  if (onClose) { veil.addEventListener('click', (e) => { if (e.target === veil) onClose(); }); veil.addEventListener('keydown', (e) => { if (e.key === 'Escape') onClose(); }); }
  requestAnimationFrame(() => box.focus({ preventScroll: true }));
  return veil;
}
export function floorCard({ floor, onOpen }) {
  return card(`${floor.id}층 ${floor.name}`, [
    el('p', { class: 'no' }, `${floor.id}층이 열렸어요`), el('h2', { class: 'floor-name' }, floor.name),
    el('div', { class: 'parade', 'aria-hidden': 'true' }, floor.set.map((name) => icon(name, 42, floor.set))),
    floor.news ? el('div', { class: 'news' }, icon(artOf(floor.news), 54, floor.set), el('p', {}, floor.intro)) : el('p', { class: 'talk' }, floor.intro),
    el('button', { class: 'go', onclick: onOpen }, '들어가기'),
  ]);
}
export function orderCard({ level, best, helper, onStart, onBack }) {
  const floor = floorOf(level.id), { set } = floor;
  return card(`${level.id}번째 주문`, [
    el('p', { class: 'no' }, `${floor.name} · ${level.id}번째 주문`), guest(level.customer, 'wait', 128), el('p', { class: 'talk' }, level.talk),
    el('ul', { class: 'goals big' }, level.goals.map((g) => el('li', {}, icon(artOf(g.what), 40, set), el('span', {}, `${nameOf(g.what, set)} `, el('b', {}, `${g.n}`))))),
    level.teach ? el('p', { class: 'teach' }, level.teach) : null,
    el('p', { class: 'fine' }, helper ? `움직임 ${level.moves}번 + 손님이 봐준 ${helper}번` : `움직임 ${level.moves}번`), best ? starRow(best) : null,
    el('button', { class: 'go', onclick: onStart }, '시작하기'), el('button', { class: 'plain', onclick: onBack }, '마을로'),
  ], onBack);
}
const THANKS = ['마음에 쏙 들어요!', '집이 환해지겠어요.', '포장까지 완벽해요.', '이웃에게도 자랑할래요.'];
export function resultCard({ level, won, stars, score, left, last, onNext, onRetry, onTown }) {
  const { set } = floorOf(level.id);
  const kids = won
    ? [el('p', { class: 'no' }, '주문 완성'), starRow(stars, 46), guest(level.customer, 'happy', 128), el('p', { class: 'talk' }, last ? '마을 트리에 불이 모두 켜졌어요!' : THANKS[level.id % THANKS.length]), el('p', { class: 'fine' }, `점수 ${score.toLocaleString('ko-KR')}`),
      el('button', { class: 'go', onclick: onNext }, last ? '트리 보러 가기' : '전구 켜러 가기'), el('button', { class: 'plain', onclick: onRetry }, '다시 하기')]
    : [el('p', { class: 'no' }, '조금 모자랐어요'), guest(level.customer, 'sad', 128),
      el('ul', { class: 'goals big' }, left.filter((g) => g.left).map((g) => el('li', {}, icon(artOf(g.what), 36, set), el('span', {}, `${nameOf(g.what, set)} `, el('b', {}, `${g.left}`), '개 더')))),
      el('button', { class: 'go', onclick: onRetry }, '다시 해 보기'), el('button', { class: 'plain', onclick: onTown }, '마을로')];
  return card(won ? '주문 완성' : '주문 실패', kids);
}
export function settingsCard({ reached, volume, credit, playing, onVolume, onClose, onRetry, onTown, onWipe }) {
  const slider = (name, label) => el('label', { class: 'slide' }, el('span', {}, label), el('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(volume[name] * 100), oninput: (e) => onVolume(name, e.target.value / 100) }));
  let sure = false;
  const wipe = el('button', { class: 'plain warn', onclick: () => { if (sure) return onWipe(); sure = true; wipe.textContent = '한 번 더 누르면 별과 전구가 모두 지워져요'; } }, '처음부터 다시 하기');
  return card('설정', [
    el('h2', {}, playing ? '잠깐 멈춤' : '설정'), slider('music', '음악'), slider('sfx', '효과음'),
    el('details', {}, el('summary', {}, '장식과 장치 보기'), el('ul', { class: 'book' }, [
      ['rowlights', '가로로 넷. 한 줄을 모두 치워요.'], ['collights', '세로로 넷. 한 칸 줄을 모두 치워요.'], ['gift', 'ㄱ, ㅗ, + 모양. 둘레를 터뜨려요.'], ['snowball', '네모로 넷. 민 쪽으로 굴러가요.'], ['globe', '한 줄로 다섯. 바꾼 장식을 모두 모아요.'],
    ].map(([k, text]) => el('li', {}, icon(k, 34), el('span', {}, el('b', {}, NAMES[k]), text))), el('li', {}, icon('warmth', 34), el('span', {}, el('b', {}, '온기'), '장식을 모으면 차올라요. 하나로 도구를 한 번 써요. 움직임은 줄지 않아요.')),
      FLOORS.filter((f) => f.news && f.id <= reached).map((f) => el('li', {}, icon(artOf(f.news), 34), el('span', {}, el('b', {}, f.name), f.intro))))),
    el('details', {}, el('summary', {}, '음악을 만든 사람'), el('p', { class: 'credit' }, credit)),
    el('button', { class: 'go', onclick: onClose }, playing ? '이어서 하기' : '닫기'),
    ...(playing ? [el('button', { class: 'plain', onclick: onRetry }, '이 판 다시 하기'), el('button', { class: 'plain', onclick: onTown }, '마을로')] : [wipe]),
  ], onClose);
}
