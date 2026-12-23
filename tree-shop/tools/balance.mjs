// 판마다 봇의 승률을 잰다. 사용: node tools/balance.mjs [--levels 1-40] [--games 200] [--seconds 50] [--seed 1000] [--tune] [--json 파일]
// --tune: 움직임을 넉넉히 주고, 주문을 채우는 데 몇 수가 드는지 분포를 본다(moves를 고를 때 쓴다).
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { LEVELS } from '../js/levels.js';
import { BOTS, play } from '../tests/bots.js';

const MAX_WORKERS = 8, TUNE_MOVES = 120, BATCH = 10;
const quantile = (list, q) => (list.length ? list[Math.min(list.length - 1, Math.floor(list.length * q))] : null);
const pct = (x) => `${Math.round(x * 100)}%`.padStart(4);
const ascending = (list) => [...list].sort((a, b) => a - b);

if (isMainThread) await main(); else work();

function options(argv) {
  const get = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i < 0 ? fallback : argv[i + 1]; };
  const [from, to = from] = get('levels', '1-40').split('-').map(Number);
  return { from, to, games: Number(get('games', 200)), seconds: Number(get('seconds', 50)), seed: Number(get('seed', 1000)), tune: argv.includes('--tune'), json: get('json', null) };
}
function work() {
  const { tune, until, seed } = workerData;
  parentPort.on('message', (job) => {
    if (!job || Date.now() > until) { parentPort.close(); return; }
    const level = LEVELS[job.id - 1], used = tune ? { ...level, moves: TUNE_MOVES } : level;
    const results = [];
    for (let n = 0; n < BATCH && Date.now() < until; n++) results.push(play(used, seed + job.batch * BATCH + n, BOTS[job.bot]));
    parentPort.postMessage({ ...job, results });
  });
  parentPort.postMessage(null);
}
async function main() {
  const o = options(process.argv.slice(2)), found = new Map(), jobs = [];
  // 시간이 모자라도 모든 판이 고르게 재지도록 batch를 바깥에 둔다
  for (let batch = 0; batch < Math.ceil(o.games / BATCH); batch++) for (let id = o.from; id <= o.to; id++) for (const bot of Object.keys(BOTS)) jobs.push({ id, bot, batch });
  const until = Date.now() + o.seconds * 1000;
  await Promise.all(Array.from({ length: MAX_WORKERS }, () => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { tune: o.tune, seed: o.seed, until } });
    worker.on('message', (m) => {
      if (m) { const key = `${m.id}:${m.bot}`; found.set(key, [...(found.get(key) ?? []), ...m.results]); }
      worker.postMessage(jobs.shift() ?? null);
    });
    worker.on('error', fail); worker.on('exit', done);
  })));
  const rows = LEVELS.slice(o.from - 1, o.to).map((level) => rowOf(level, found));
  rows.forEach((r) => console.log(o.tune ? tuneLine(r) : line(r)));
  if (o.json) writeFileSync(o.json, JSON.stringify(rows.map((r) => ({ id: r.id, moves: r.moves, novice: r.novice.rate, regular: r.regular.rate, ...(o.tune && { turns: { novice: r.novice.turns, regular: r.regular.turns } }), games: r.regular.games, scores: [quantile(r.regular.scores, 0.4), quantile(r.regular.scores, 0.8)] }))));
}
function rowOf(level, found) {
  const of = (bot) => {
    const all = found.get(`${level.id}:${bot}`) ?? [], wins = all.filter((r) => r.won);
    return { games: all.length, rate: wins.length / all.length, turns: ascending(all.map((r) => (r.won ? r.turns : Infinity))), scores: ascending(wins.map((r) => r.score)) };
  };
  return { id: level.id, moves: level.moves, stars: level.stars, novice: of('novice'), regular: of('regular') };
}
function line({ id, moves, stars, novice, regular }) {
  return `${String(id).padStart(2)}  수 ${moves}  초보 ${pct(novice.rate)} (${novice.games})  보통 ${pct(regular.rate)} (${regular.games})  별 ${stars.join('/')}  측정 ${quantile(regular.scores, 0.4)}/${quantile(regular.scores, 0.8)}`;
}
function tuneLine({ id, moves, novice, regular }) {
  const qs = (list) => [0.1, 0.25, 0.5, 0.6, 0.7, 0.8, 0.9].map((q) => String(quantile(list, q)).padStart(3)).join(' ');
  return `${String(id).padStart(2)}  지금 ${moves}  초보 ${qs(novice.turns)} (${novice.games})  보통 ${qs(regular.turns)} (${regular.games})`;
}
