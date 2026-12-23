// 판을 그리고 손가락을 읽는다. 규칙은 engine.js가, 그림은 art/가 맡는다.
import { createAtlas } from './art/pieces.js';
import { createEffects } from './art/effects.js';
import { findMove } from './engine.js';

const MAX_DPR = 2, HINT_AFTER = 7, DRAG = 0.36;
const MS = { swap: 150, nope: 230, clear: 210, fall: 85, fallMore: 38, turn: 320, fire: 140, shuffle: 460, belt: 260, aurora: 300, drift: 280, deliver: 380 };
const BARE = { on: false, frost: 0, box: 0, lamp: 0, drift: false, mark: null, starred: false };
const easeOut = (t) => 1 - (1 - t) ** 3;
const settleEase = (t) => (t < 0.82 ? (t / 0.82) ** 1.7 : 1 - Math.sin(((t - 0.82) / 0.18) * Math.PI) * 0.035);
const still = matchMedia('(prefers-reduced-motion: reduce)');

/** onMove({a,b}|{tap}|{tool,a,b}) 는 손님의 수를 받아 steps를 돌려준다 */
export function createBoard({ canvas, set, sound, onMove, onView, onPick }) {
  const ctx = canvas.getContext('2d');
  const effects = createEffects({ reducedMotion: still.matches });
  let game = null, cells = [], sprites = new Map(), atlas = null, size = 0, ox = 0, oy = 0;
  let picked = null, tool = null, cursor = null, busy = false, dirty = true, idle = 0, hint = null, press = null;
  let tweens = [], alive = true, last = 0, token = 0, shake = 0;

  // ---- 자리
  function resize() {
    if (!game) return;
    const box = canvas.getBoundingClientRect(), dpr = Math.min(MAX_DPR, devicePixelRatio || 1);
    if (!box.width || !box.height) return;
    canvas.width = Math.round(box.width * dpr); canvas.height = Math.round(box.height * dpr);
    const next = Math.floor(Math.min(canvas.width / (game.w + 0.25), canvas.height / (game.h + 0.25), 84 * dpr));
    if (next !== size) { size = next; atlas = createAtlas(size, set); }
    ox = Math.round((canvas.width - size * game.w) / 2); oy = Math.round((canvas.height - size * game.h) / 2);
    dirty = true;
  }
  const px = (x) => ox + (x + 0.5) * size, py = (y) => oy + (y + 0.5) * size;
  const spot = (i) => ({ x: px(i % game.w), y: py(Math.floor(i / game.w)) });
  const sprite = (p, i) => ({ ...p, x: i % game.w, y: Math.floor(i / game.w), scale: 1, sx: 1, sy: 1, rot: 0, alpha: 1, top: -9 });

  const cellOf = (c) => ({ on: c.on, frost: c.frost, box: c.box, lamp: c.lamp ?? 0, drift: Boolean(c.drift), mark: c.mark ?? null, starred: Boolean(c.starred) });
  let beltRun = 0; // 벨트 무늬가 흐른 칸 수

  function show(state) {
    token++; tweens = []; busy = false; picked = null; tool = null; cursor = null; hint = null; idle = 0;
    game = state; cells = state.cells.map(cellOf);
    sprites = new Map(state.cells.flatMap((c, i) => (c.piece ? [[c.piece.id, sprite(c.piece, i)]] : [])));
    effects.clear(); resize();
  }

  // ---- 움직임: 하나의 rAF가 모든 tween을 민다
  const tween = (ms, fn) => new Promise((done) => { tweens.push({ t: 0, ms: still.matches ? ms * 0.6 : ms, fn, done }); });
  function frame(now) {
    if (!alive) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (!game || document.hidden) return;
    for (const tw of [...tweens]) {
      tw.t += dt * 1000;
      const k = Math.min(1, tw.t / tw.ms);
      tw.fn(k);
      if (k === 1) { tweens.splice(tweens.indexOf(tw), 1); tw.done(); }
      dirty = true;
    }
    if (effects.busy) dirty = true;
    effects.update(dt);
    shake = Math.max(0, shake - dt * 4);
    if (!busy && !press && !game.over) {
      idle += dt;
      if (idle > HINT_AFTER && !hint) hint = findMove(game);
    }
    if (hint || picked !== null || shake) dirty = true;
    if (dirty) { dirty = false; draw(now / 1000); }
  }

  function draw(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (shake && !still.matches) ctx.translate(Math.sin(t * 70) * shake * size * 0.05, Math.cos(t * 57) * shake * size * 0.04);
    cells.forEach((c, i) => { if (c.on) { const p = spot(i); atlas.drawCell(ctx, { ...BARE, on: true, mark: c.mark, starred: c.starred }, p.x, p.y); } });
    for (const { y, dir } of game.belts ?? []) atlas.drawBelt(ctx, px(0), py(y), game.w, dir, beltRun % 1);
    if (picked !== null || cursor !== null) ring(picked ?? cursor, picked !== null ? '#ffc25c' : '#f3f0e6');
    const wig = hint && !still.matches ? Math.sin(t * 7) * 0.09 * Math.max(0, Math.sin(t * 1.6)) : 0;
    const hinted = hint ? [game.cells[hint.a].piece?.id, game.cells[hint.b].piece?.id] : [];
    const held = picked !== null ? game.cells[picked].piece?.id : null;
    for (const s of sprites.values()) {
      const inView = Math.max(0, Math.min(1, s.y - s.top + 1)); // 선반 위에서 스며들듯 나온다
      if (s.alpha * inView <= 0) continue;
      const lift = s.id === held ? 1.1 + Math.sin(t * 6) * 0.025 : 1;
      atlas.draw(ctx, s, px(s.x), py(s.y), { scale: s.scale * lift, sx: s.sx, sy: s.sy, rot: s.rot + (hinted.includes(s.id) ? wig : 0), alpha: s.alpha * inView, glow: hinted.includes(s.id) ? 0.6 : 0 });
    }
    cells.forEach((c, i) => { if (c.frost || c.box || c.lamp || c.drift || c.mark !== null) { const p = spot(i); atlas.drawCell(ctx, { ...c, on: false, starred: false }, p.x, p.y); } });
    effects.draw(ctx);
  }
  function ring(i, color) {
    const p = spot(i), r = size * 0.47;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = Math.max(2, size * 0.055); ctx.beginPath();
    ctx.moveTo(p.x - r + r * 0.4, p.y - r); ctx.arcTo(p.x + r, p.y - r, p.x + r, p.y + r, r * 0.4); ctx.arcTo(p.x + r, p.y + r, p.x - r, p.y + r, r * 0.4); ctx.arcTo(p.x - r, p.y + r, p.x - r, p.y - r, r * 0.4); ctx.arcTo(p.x - r, p.y - r, p.x + r, p.y - r, r * 0.4);
    ctx.closePath(); ctx.stroke(); ctx.restore();
  }

  // ---- steps를 차례로 보여 준다
  const at = (i) => { const x = i % game.w, y = Math.floor(i / game.w); for (const s of sprites.values()) if (Math.round(s.x) === x && Math.round(s.y) === y) return s; return null; };
  const PLAY = {
    async swap({ a, b }) { sound('swap'); await slide(a, b, (k) => easeOut(k), MS.swap); },
    async nope({ a, b }) { sound('nope'); await slide(a, b, (k) => Math.sin(k * Math.PI) * 0.45, MS.nope); },
    async fire({ i, look, dir, cells: hit }) {
      sound({ rowlights: 'lights', collights: 'lights', cross: 'lights', gift: 'gift', snowball: 'roll', roll: 'roll', globe: 'globe', all: 'globe', lantern: 'lamp' }[look]);
      effects.beam(look, spot(i), hit.map(spot), size, dir ?? [0, 1]);
      if (look !== 'rowlights' && look !== 'collights') shake = 1;
      await tween(MS.fire, () => {});
    },
    async turn({ turned }) {
      sound('make');
      turned.forEach(({ id, sp }) => { const s = sprites.get(id); if (s) s.sp = sp; });
      await tween(MS.turn, (k) => turned.forEach(({ id }) => { const s = sprites.get(id); if (s) s.scale = 1 + Math.sin(k * Math.PI) * 0.2; }));
    },
    async clear(step) {
      const { chain, gone, boxes, frost, untied, bursts, born, points, view, lamps = [], drifts = [], marks = [] } = step;
      if (gone.length) sound('pop', { chain, kind: gone[0].kind });
      if (frost.length) sound('frost');
      if (boxes.length) sound('box');
      if (untied.length) sound('ribbon');
      for (const b of bursts) { sound({ gift: 'gift', snowball: 'roll', globe: 'globe' }[b.sp] ?? 'lights'); effects.beam(b.sp, spot(b.i), b.cells.map(spot), size, b.dir); }
      gone.forEach(({ i, kind }) => { const p = spot(i); effects.pop(p.x, p.y, kind, size); });
      frost.forEach((i) => { const p = spot(i); effects.ice(p.x, p.y, size); });
      boxes.forEach((i) => { const p = spot(i); effects.paper(p.x, p.y, size); });
      untied.forEach((i) => { const p = spot(i); effects.ribbon(p.x, p.y, size); });
      if (lamps.length) sound('lamp', { chain: 4 - Math.min(...lamps.map((l) => l.left)) });
      if (drifts.length) sound('drift');
      if (marks.length) sound('star_on', { chain });
      lamps.forEach(({ i }) => { const p = spot(i); effects.spark(p.x, p.y, size); });
      drifts.forEach((i) => { const p = spot(i); effects.snow(p.x, p.y, size); });
      marks.forEach((i) => { const p = spot(i); effects.spark(p.x, p.y, size); });
      sprites.forEach((s) => { if (s.tied && untied.includes(Math.round(s.y) * game.w + Math.round(s.x))) s.tied = false; });
      if (gone.length) { const p = spot(gone[Math.floor(gone.length / 2)].i); effects.text(chain > 1 ? `${chain}번 이어짐  +${points}` : `+${points}`, p.x, p.y, size * (chain > 1 ? 0.5 : 0.4)); }
      if (gone.length >= 12) shake = 1;
      cells = view.cells.map(cellOf);
      onView(view);
      const out = gone.map(({ id }) => sprites.get(id)).filter(Boolean);
      born.forEach(({ i, piece }) => sprites.set(piece.id, { ...sprite(piece, i), scale: 0 }));
      if (born.length) sound('make');
      const fresh = born.map(({ piece }) => sprites.get(piece.id));
      await tween(MS.clear, (k) => {
        out.forEach((s) => { s.scale = k < 0.3 ? 1 + k * 0.5 : 1.15 * (1 - (k - 0.3) / 0.7); s.alpha = 1 - k * k; });
        fresh.forEach((s) => { s.scale = easeOut(k) * (1 + Math.sin(k * Math.PI) * 0.3); });
      });
      gone.forEach(({ id }) => sprites.delete(id));
    },
    async fall({ moves, spawn }) {
      const list = moves.map(({ id, from, to }) => ({ s: sprites.get(id), y0: Math.floor(from / game.w), y1: Math.floor(to / game.w) }));
      for (const { piece, to, drop, top } of spawn) {
        const s = sprite(piece, to), y1 = s.y; s.y = y1 - drop; s.top = top; sprites.set(piece.id, s); list.push({ s, y0: y1 - drop, y1 });
      }
      const far = Math.max(1, ...list.map((m) => m.y1 - m.y0)), ms = MS.fall + 110 + far * MS.fallMore;
      await tween(ms, (k) => list.forEach(({ s, y0, y1 }) => {
        const own = Math.min(1, (k * ms) / (MS.fall + 110 + (y1 - y0) * MS.fallMore));
        s.y = y0 + (y1 - y0) * settleEase(own);
        const squash = own > 0.82 ? Math.sin(((own - 0.82) / 0.18) * Math.PI) * 0.09 : 0; s.sx = 1 + squash; s.sy = 1 - squash;
      }));
      list.forEach(({ s, y1 }) => { s.y = y1; s.sx = s.sy = 1; s.top = -9; });
    },
    async shuffle({ places }) {
      sound('shuffle');
      const list = places.map(({ i, id, kind }) => { const s = sprites.get(id); return s && { s, kind, x0: s.x, y0: s.y, x1: i % game.w, y1: Math.floor(i / game.w) }; }).filter(Boolean);
      await tween(MS.shuffle, (k) => { const e = easeOut(k); list.forEach((m) => { m.s.x = m.x0 + (m.x1 - m.x0) * e; m.s.y = m.y0 + (m.y1 - m.y0) * e; m.s.rot = Math.sin(k * Math.PI) * 0.5; if (k > 0.5) m.s.kind = m.kind; }); });
      list.forEach((m) => { m.s.rot = 0; });
    },
    async deliver({ items, view }) {
      sound('deliver');
      const out = items.map(({ id }) => sprites.get(id)).filter(Boolean);
      items.forEach(({ i }) => { const p = spot(i); effects.steam(p.x, p.y, size); });
      if (view) { cells = view.cells.map(cellOf); onView(view); }
      await tween(MS.deliver, (k) => out.forEach((s) => { s.scale = 1 + Math.sin(k * Math.PI) * 0.18; s.sy = 1; s.alpha = 1 - Math.max(0, k - 0.45) / 0.55; }));
      items.forEach(({ id }) => sprites.delete(id));
    },
    async belt({ moves }) {
      sound('belt');
      const list = moves.map(({ id, from, to }) => { const s = sprites.get(id); return s && { s, x0: from % game.w, x1: to % game.w }; }).filter(Boolean), start = beltRun;
      await tween(MS.belt, (k) => {
        const e = easeOut(k); beltRun = start + e;
        list.forEach(({ s, x0, x1 }) => {
          if (Math.abs(x1 - x0) <= 1) { s.x = x0 + (x1 - x0) * e; return; }
          const dir = x1 > x0 ? -1 : 1; // 끝에서 사라져 반대쪽에서 나온다
          s.x = e < 0.5 ? x0 + dir * e : x1 - dir * (1 - e); s.alpha = Math.abs(e - 0.5) * 2;
        });
      });
      list.forEach(({ s, x1 }) => { s.x = x1; s.alpha = 1; });
    },
    async aurora({ changed }) {
      sound('aurora');
      const list = changed.map(({ id, kind }) => ({ s: sprites.get(id), kind })).filter((m) => m.s);
      await tween(MS.aurora, (k) => list.forEach(({ s, kind }) => { s.sx = Math.max(0.05, Math.abs(Math.cos(k * Math.PI))); if (k > 0.5) s.kind = kind; }));
      list.forEach(({ s, kind }) => { s.sx = 1; s.kind = kind; });
    },
    async drift({ grown, view }) {
      sound('drift');
      const out = grown.map(({ id }) => sprites.get(id)).filter(Boolean);
      grown.forEach(({ i }) => { const p = spot(i); effects.snow(p.x, p.y, size); });
      await tween(MS.drift, (k) => out.forEach((s) => { s.scale = 1 - k; }));
      grown.forEach(({ id }) => sprites.delete(id));
      cells = view.cells.map(cellOf); onView(view);
    },
    async win() { effects.confetti(canvas.width, canvas.height); await tween(500, () => {}); },
    async end({ view }) { onView(view); },
  };
  async function slide(a, b, ease, ms) {
    const sa = at(a), sb = at(b), dx = b % game.w - a % game.w, dy = Math.floor(b / game.w) - Math.floor(a / game.w);
    const from = [sa && [sa.x, sa.y], sb && [sb.x, sb.y]];
    await tween(ms, (k) => { const e = ease(k); if (sa) { sa.x = from[0][0] + dx * e; sa.y = from[0][1] + dy * e; } if (sb) { sb.x = from[1][0] - dx * e; sb.y = from[1][1] - dy * e; } });
  }

  async function act(move) {
    if (busy || !game || game.over) return;
    wake(); pick(null);
    const result = onMove(move);
    if (!result?.steps.length) { if (result && !result.ok) sound('nope'); return; }
    busy = true; const mine = token;
    if (result.ok && tool) setTool(null);
    for (const step of result.steps) { await PLAY[step.t](step); if (mine !== token) return; }
    const { state } = result;
    game = state; busy = false; idle = 0; dirty = true;
    result.after?.();
  }

  // ---- 손가락: 밀기, 또는 톡·톡
  const wake = () => { idle = 0; hint = null; dirty = true; };
  function pick(i) { picked = i; dirty = true; onPick?.(i === null ? null : game.cells[i].piece); }
  const near = (a, b) => Math.abs(a % game.w - b % game.w) + Math.abs(Math.floor(a / game.w) - Math.floor(b / game.w)) === 1;
  function cellAt(e) {
    const box = canvas.getBoundingClientRect(), k = canvas.width / box.width;
    const x = Math.floor(((e.clientX - box.left) * k - ox) / size), y = Math.floor(((e.clientY - box.top) * k - oy) / size);
    return x < 0 || y < 0 || x >= game.w || y >= game.h || !cells[y * game.w + x].on ? null : y * game.w + x;
  }
  function choose(i) {
    if (tool === 'tongs') return act({ tool, a: i });
    const p = game.cells[i].piece;
    if (picked !== null && picked !== i && near(picked, i)) return act(tool ? { tool, a: picked, b: i } : { a: picked, b: i });
    if (picked === i) { if (p?.sp && !tool) return act({ tap: i }); return pick(null); }
    if (!p || p.tied) { sound('nope'); return pick(null); }
    sound('pick'); pick(i);
  }
  function down(e) {
    if (busy || !game || game.over || press) return;
    wake(); cursor = null;
    const i = cellAt(e);
    if (i === null) return pick(null);
    press = { id: e.pointerId, i, x: e.clientX, y: e.clientY };
    try { canvas.setPointerCapture(e.pointerId); } catch { /* 이미 떠난 손가락 */ }
  }
  function move(e) {
    if (press?.id !== e.pointerId || tool === 'tongs') return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y, unit = size / (canvas.width / canvas.getBoundingClientRect().width);
    if (Math.max(Math.abs(dx), Math.abs(dy)) < unit * DRAG) return;
    const a = press.i, side = Math.abs(dx) > Math.abs(dy);
    const x = a % game.w + (side ? Math.sign(dx) : 0), y = Math.floor(a / game.w) + (side ? 0 : Math.sign(dy));
    press = null;
    if (x < 0 || y < 0 || x >= game.w || y >= game.h) return pick(null);
    act(tool ? { tool, a, b: y * game.w + x } : { a, b: y * game.w + x });
  }
  function up(e) { if (press?.id !== e.pointerId) return; const { i } = press; press = null; if (e.type === 'pointerup') choose(i); }
  function key(e) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!game || busy || (!step && e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault(); wake();
    if (!step) { if (cursor !== null) choose(cursor); return; }
    if (cursor === null) { cursor = game.cells.findIndex((c) => c.piece); return; }
    const x = cursor % game.w + step[0], y = Math.floor(cursor / game.w) + step[1];
    if (x < 0 || y < 0 || x >= game.w || y >= game.h) return;
    const to = y * game.w + x;
    if (picked === cursor) act(tool ? { tool, a: cursor, b: to } : { a: cursor, b: to });
    cursor = to;
  }
  function setTool(name) { tool = name; pick(null); canvas.dataset.tool = name ?? ''; onPick?.(null); }

  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('keydown', key);
  const watch = new ResizeObserver(resize); watch.observe(canvas);
  requestAnimationFrame(frame);
  return {
    show, act, setTool, get tool() { return tool; }, get busy() { return busy; },
    /** 시험과 안내가 쓰는 칸의 화면 좌표 */
    spotOf: (i) => { const box = canvas.getBoundingClientRect(), k = canvas.width / box.width, p = spot(i); return { x: box.left + p.x / k, y: box.top + p.y / k }; },
    destroy() { alive = false; token++; watch.disconnect(); },
  };
}
