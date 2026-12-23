// 화면을 갈아 끼우고, 규칙·그림·소리·저장을 잇는다.
import { createGame, swap, tap, useTool, starsOf } from './engine.js';
import { LEVELS } from './levels.js';
import { floorOf } from './floors.js';
import { createBoard } from './board.js';
import { createAudio } from './audio.js';
import { load, store, cleared, withWin, withLoss, wiped } from './save.js';
import { townScreen, shopScreen, floorCard, orderCard, resultCard, settingsCard } from './screens.js';

const HELP_AFTER = 2, HELP_MOVES = 3;      // 두 번 모자라면 손님이 세 번 봐준다
const app = document.getElementById('app'), sayBox = document.getElementById('say');
const audio = createAudio();
let save = load(), board = null, overlay = null;

const sound = (name, opts) => { if (name) audio.sfx(name, opts); };
const keep = (next) => { save = next; store(save); };
const say = (text) => { sayBox.textContent = text; };
audio.setVolume(save.volume);
for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(type, () => audio.unlock(), { passive: true });
document.addEventListener('visibilitychange', () => (document.hidden ? audio.suspend() : audio.resume()));
document.addEventListener('click', (e) => { if (e.target.closest('button')) sound('button'); });
document.addEventListener('gesturestart', (e) => e.preventDefault()); // iOS 두 손가락 확대
document.addEventListener('contextmenu', (e) => { if (e.target.closest('canvas')) e.preventDefault(); });

function open(node) { shut(); overlay = node; app.append(node); for (const c of app.children) c.inert = c !== node; }
function shut() { overlay?.remove(); overlay = null; for (const c of app.children) c.inert = false; }
function stage(node) { board?.destroy(); board = null; overlay = null; app.replaceChildren(node); }

function town(fresh = false) {
  stage(townScreen({ save, lit: cleared(save), fresh, onPlay: order, onSettings: () => settings(false) }));
  audio.music('town');
  if (fresh) setTimeout(() => sound('bulb'), 700);
}
const helperOf = (id) => ((save.losses[id] ?? 0) >= HELP_AFTER ? HELP_MOVES : 0);
function order(id) {
  const level = LEVELS[id - 1], floor = floorOf(id);
  if (!save.met[floor.id]) {
    sound('floor'); audio.music(floor.music);
    open(floorCard({ floor, onOpen: () => { keep({ ...save, met: { ...save.met, [floor.id]: true } }); order(id); } }));
    return;
  }
  open(orderCard({ level, best: save.stars[id], helper: helperOf(id), onStart: () => play(id), onBack: () => { if (board) town(); else { shut(); audio.music('town'); } } }));
}

function play(id, resumed = null) {
  const level = LEVELS[id - 1];
  let game = resumed ?? createGame({ ...level, moves: level.moves + helperOf(id) }, (Date.now() ^ (Math.random() * 2 ** 31)) >>> 0);
  const shop = shopScreen({ level, onPause: () => settings(true, id), onTool: tool });
  stage(shop.root);
  audio.music(floorOf(id).music);
  const view = (g) => ({ score: g.score, moves: g.moves, warm: g.warm, warmth: g.warmth, goals: g.goals });
  const idleTip = () => shop.tip(level.teach && game.score === 0 ? level.teach : null);
  board = createBoard({
    canvas: shop.canvas, set: floorOf(id).set, sound, onView: shop.update,
    onPick: (p) => { if (!board?.tool) { if (p?.sp) shop.tip('한 번 더 누르면 그 자리에서 터져요. 옆 장식과 바꿔도 돼요.'); else idleTip(); } },
    onMove(move) {
      const r = move.tool ? useTool(game, move.tool, move.a, move.b) : 'tap' in move ? tap(game, move.tap) : swap(game, move.a, move.b);
      if (!r.ok) return r;
      game = r.state;
      keep({ ...save, run: game.over ? null : { id, game } });
      shop.tool(null); shop.tip(null);
      if (game.over) keep(game.over === 'win' ? withWin(save, id, starsOf(level, game.score), game.score) : withLoss(save, id)); // 보여 주는 도중에 닫아도 남는다
      return { ...r, after: () => { if (game.over) finish(id, level, game, shop); } };
    },
  });
  board.show(game);
  shop.update(view(game)); idleTip();
  function tool(name) {
    if (board.busy || game.over) return;
    if (name === 'shake') { board.setTool(null); shop.tool(null); sound('tool'); return board.act({ tool: 'shake' }); }
    const next = board.tool === name ? null : name;
    board.setTool(next); shop.tool(next); sound('tool');
    shop.tip(next ? { tongs: '치울 장식이나 상자를 고르세요.', hands: '이웃한 장식 둘을 바꿔요. 짝이 안 맞아도 돼요.' }[next] : null);
  }
}
function finish(id, level, game, shop) {
  const won = game.over === 'win', stars = won ? starsOf(level, game.score) : 0;
  shop.mood(won ? 'happy' : 'sad'); sound(won ? 'win' : 'lose');
  say(won ? `주문 완성. 별 ${stars}개, 점수 ${game.score}` : '움직임을 다 썼습니다.');
  setTimeout(() => {
    if (!shop.root.isConnected) return;
    open(resultCard({ level, won, stars, score: game.score, left: game.goals, last: won && id === LEVELS.length, onNext: () => town(true), onRetry: () => order(id), onTown: () => town() }));
    for (let n = 0; n < stars; n++) setTimeout(() => sound('star', { chain: n + 1 }), 120 + n * 150);
  }, won ? 700 : 450);
}
function settings(playing, id) {
  open(settingsCard({
    reached: floorOf(Math.min(LEVELS.length, cleared(save) + 1)).id, volume: save.volume, credit: audio.CREDIT, playing, onClose: shut,
    onVolume: (name, v) => { keep({ ...save, volume: { ...save.volume, [name]: v } }); audio.setVolume(save.volume); },
    onRetry: () => { keep({ ...save, run: null }); order(id); }, onTown: () => town(), onWipe: () => { keep(wiped(save)); town(); },
  }));
}

// 하던 판이 있으면 그 자리에서 잇는다. 휴대폰은 다른 앱을 여는 사이 페이지를 버리곤 한다.
const { run } = save;
const usable = run?.game?.v === 2 && LEVELS[run.id - 1] && Array.isArray(run.game?.cells) && run.game.cells.length === LEVELS[run.id - 1].map.join('').length;
if (usable) play(run.id, run.game); else town();
globalThis.treeshop = { get board() { return board; }, get save() { return save; } }; // 자동 시험용
