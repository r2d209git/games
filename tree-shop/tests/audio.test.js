import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CREDIT, TRACKS, createAudio, createLibrary } from '../js/audio.js';
import { FLOORS } from '../js/floors.js';
import { SFX_NAMES, ceilingCurve, chainMidi, createKit, playSfx } from '../js/sfx.js';

const SFX = 'pick swap nope pop frost box ribbon lights gift roll globe make shuffle tool star win lose button bulb deliver belt aurora lamp drift star_on floor'.split(' ');
const SONGS = ['town', ...FLOORS.map((f) => f.music)];
const tick = () => new Promise((r) => { setTimeout(r, 5); });

// ── 가짜 Web Audio: 만든 것과 상태만 적어 둔다 ──
class Param {
  value = 0;
  setValueAtTime(v) { this.value = v; }
  linearRampToValueAtTime(v) { this.value = v; }
  exponentialRampToValueAtTime(v) { assert.ok(v > 0); this.value = v; }
  cancelScheduledValues() {}
}
function world({ allow = true } = {}) {
  const log = { contexts: [], sources: [], fetched: [], decoded: 0, allow };
  const node = () => {
    const made = { connect: (to) => to, disconnect() {}, start() { log.sources.push(made); }, stop() { made.stopped = true; } };
    for (const name of ['gain', 'frequency', 'Q', 'threshold', 'knee', 'ratio', 'attack', 'release']) made[name] = new Param();
    return made;
  };
  class Context {
    state = 'suspended'; currentTime = 0; sampleRate = 8000; destination = {};
    constructor(options) { if (typeof options === 'object') log.contexts.push(this); }
    change(state) { if (this.state !== state) { this.state = state; this.onstatechange?.(); } }
    async resume() { if (!log.allow) throw new Error('손짓이 필요하다'); this.change('running'); }
    async suspend() { this.change('suspended'); }
    createBuffer(c, length) { return { getChannelData: () => new Float32Array(length) }; }
    decodeAudioData(bytes, done) { log.decoded += 1; done({ song: true }); }
  }
  for (const kind of ['Gain', 'BiquadFilter', 'DynamicsCompressor', 'Convolver', 'WaveShaper', 'Oscillator', 'BufferSource']) Context.prototype[`create${kind}`] = node;
  log.page = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  const fetcher = async (url) => { log.fetched.push(url.pathname.split('/').pop()); return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) }; };
  log.songs = () => log.sources.filter((s) => s.buffer?.song);
  log.audio = createAudio({ Context, Offline: Context, fetcher, page: log.page });
  return log;
}

test('소리: 설계서의 이름과 함수가 모두 있다', () => {
  assert.deepEqual([...SFX_NAMES].sort(), [...SFX].sort());
  assert.deepEqual(Object.keys(TRACKS), SONGS);
  assert.deepEqual(Object.keys(createAudio({ Context: undefined })).sort(), ['CREDIT', 'music', 'resume', 'setVolume', 'sfx', 'suspend', 'unlock']);
});

test('소리: AudioContext가 없거나 만들다 터져도 예외가 없다', () => {
  const broken = class { constructor() { throw new Error('막힘'); } };
  for (const Context of [undefined, broken, class {}]) {
    const a = createAudio({ Context });
    for (let i = 0; i < 2; i += 1) {
      a.music('town'); a.unlock(); a.sfx('pop', null); a.sfx('없음'); a.music('없음'); a.music(); a.setVolume(); a.setVolume(null);
      a.setVolume({ music: NaN }); a.suspend(); a.resume(); a.music(null);
    }
  }
});

test('첫 터치 전에는 아무것도 만들거나 받지 않는다', async () => {
  const w = world();
  w.audio.setVolume({ music: 1, sfx: 1 }); w.audio.music('town'); w.audio.sfx('pop');
  await tick();
  assert.equal(w.contexts.length + w.fetched.length + w.sources.length, 0);
  w.audio.unlock();
  await tick();
  assert.deepEqual(w.fetched, ['town.mp3']);
  assert.equal(w.songs().length, 1);
  assert.equal(w.songs()[0].loop, true);
});

test('첫 손짓이 거절돼도(iOS pointerdown) 다음 손짓에 열린다', async () => {
  const w = world({ allow: false });
  w.audio.unlock();
  await tick();
  assert.equal(w.contexts[0].state, 'suspended');
  w.audio.sfx('pop');
  assert.equal(w.sources.length, 0);
  w.allow = true;
  w.audio.unlock();
  await tick();
  assert.equal(w.contexts[0].state, 'running');
  assert.equal(w.contexts.length, 1);
  w.audio.sfx('pop');
  assert.ok(w.sources.length > 0);
});

test('unlock을 한 번만 불러도 손가락을 떼는 순간 스스로 다시 연다', async (t) => {
  const hands = new EventTarget();
  globalThis.addEventListener = hands.addEventListener.bind(hands);
  t.after(() => { delete globalThis.addEventListener; });
  const w = world({ allow: false });
  w.audio.unlock();
  await tick();
  w.allow = true;
  hands.dispatchEvent(new Event('touchend'));
  await tick();
  assert.equal(w.contexts[0].state, 'running');
});

test('탭이 가려지면 멈추고 돌아오면 잇는다', async () => {
  const w = world();
  const show = async (state) => { w.page.visibilityState = state; w.page.dispatchEvent(new Event('visibilitychange')); await tick(); };
  w.audio.unlock();
  await tick();
  await show('hidden');
  assert.equal(w.contexts[0].state, 'suspended');
  w.audio.unlock(); w.audio.resume();
  await tick();
  assert.equal(w.contexts[0].state, 'suspended');
  await show('visible');
  assert.equal(w.contexts[0].state, 'running');
  w.audio.suspend();
  await show('visible');
  assert.equal(w.contexts[0].state, 'suspended');
  w.audio.resume();
  await tick();
  assert.equal(w.contexts[0].state, 'running');
});

test('전화가 와서 끊기면(iOS interrupted) 스스로 다시 연다', async () => {
  const w = world();
  w.audio.unlock();
  await tick();
  w.contexts[0].change('interrupted');
  await tick();
  assert.equal(w.contexts[0].state, 'running');
});

test('음악 음량이 0이면 받지 않고, 올리면 그때 받는다', async () => {
  const w = world();
  w.audio.setVolume({ music: 0 });
  w.audio.unlock(); w.audio.music('floor1');
  await tick();
  assert.deepEqual(w.fetched, []);
  w.audio.setVolume({ music: 0.5 });
  await tick();
  assert.deepEqual(w.fetched, ['floor1.mp3']);
  w.audio.setVolume({ music: 0 });
  assert.equal(w.songs()[0].stopped, true);
});

test('곡: 받는 사이에 바꾸면 마지막 곡만 울리고, 같은 곡은 다시 시작하지 않는다', async () => {
  const w = world();
  w.audio.unlock();
  w.audio.music('town'); w.audio.music('floor2'); w.audio.music('floor2');
  await tick();
  assert.equal(w.songs().length, 1);
  assert.deepEqual(w.fetched, ['town.mp3', 'floor2.mp3']);
  assert.equal(w.decoded, 1); // 버려질 곡은 풀지 않는다
  w.audio.music(null);
  assert.equal(w.songs()[0].stopped, true);
});

test('곡: 한 번 받은 파일은 다시 받지 않고, 실패하면 다음에 다시 받는다', async () => {
  let calls = 0, ok = false;
  const Offline = class { decodeAudioData(b, done) { done(b); } };
  const load = createLibrary({}, { Offline, fetcher: async () => { calls += 1; return { ok, status: 404, arrayBuffer: async () => new ArrayBuffer(4) }; } });
  await assert.rejects(load('town'));
  ok = true;
  await load('town'); await load('town');
  assert.equal(calls, 2);
});

test('곡: 낮은 표본율을 못 받는 기기에서는 원래 방식으로 푼다', async () => {
  const Offline = class { constructor() { throw new Error('NotSupported'); } };
  const load = createLibrary({ decodeAudioData: (b, done) => { done('풀림'); } }, { Offline, fetcher: async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(4) }) });
  assert.equal(await load('town'), '풀림');
});

test('효과음: 같은 순간의 되풀이와 지나친 겹침을 막는다', async () => {
  const w = world();
  w.audio.unlock();
  await tick();
  w.audio.sfx('pop', { chain: 1, kind: 2 });
  const once = w.sources.length;
  w.audio.sfx('pop', { chain: 1, kind: 2 });
  assert.equal(w.sources.length, once);
  for (let i = 0; i < 12; i += 1) { w.contexts[0].currentTime += 0.031; SFX.forEach((name) => w.audio.sfx(name, { kind: i % 6 })); }
  const before = w.sources.length;
  w.audio.sfx('box', { kind: 99 });
  assert.equal(w.sources.length, before);
});

test('연쇄: 오음계로만 오르고 2100Hz를 넘지 않는다', () => {
  const notes = Array.from({ length: 30 }, (_, i) => chainMidi(i + 1));
  notes.slice(0, 11).forEach((n, i) => assert.ok(i === 0 || n > notes[i - 1]));
  notes.forEach((n) => { assert.ok([0, 2, 4, 7, 9].includes(n % 12)); assert.ok(n <= 96); });
  [0, -3, NaN, undefined, null, 'x', Infinity].forEach((bad) => assert.equal(chainMidi(bad), 72));
});

test('천장: 0은 0이고, 줄지 않으며, 1을 넘지 않는다', () => {
  const curve = ceilingCurve();
  assert.equal(curve[2048], 0);
  assert.ok(curve.every((v, i) => Math.abs(v) < 0.97 && (i === 0 || v >= curve[i - 1])));
});

test('곡 파일: 모두 mp3이고 곡마다 2MB 이하이며, 출처에 곡 이름·저작자·라이선스가 있다', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  SONGS.forEach((id) => {
    const bytes = readFileSync(new URL(`../audio/${id}.mp3`, import.meta.url));
    assert.ok(bytes.subarray(0, 3).toString() === 'ID3' || bytes[0] === 0xff, id);
    assert.ok(bytes.length > 500_000, `${id}: 잘린 듯하다`);
    assert.ok(bytes.length <= 2_000_000, `${id}: 2MB가 넘는다`);
    assert.ok(bytes.subarray(0, 400).includes(TRACKS[id]), `${id}: 파일의 제목 태그가 TRACKS와 다르다`);
    assert.ok(readme.includes(`"${TRACKS[id]}"`), `${id}: README에 곡 이름이 없다`);
  });
  [...Object.values(TRACKS), 'Kevin MacLeod', 'incompetech.com', 'CC BY 4.0', 'creativecommons.org/licenses/by/4.0'].forEach((part) => assert.ok(CREDIT.includes(part), part));
});

/** 효과음 하나를 가짜 소리판에 울려 언제 무엇이 시작되고 끝나는지 적는다 */
function score(name) {
  const starts = [];
  const node = () => {
    const made = { connect: (to) => to, disconnect() {}, stop() {}, start(t) { starts.push({ t, f: made.first }); } };
    for (const key of ['gain', 'frequency', 'Q', 'threshold', 'knee', 'ratio', 'attack', 'release']) made[key] = new Param();
    made.frequency.setValueAtTime = (f) => { made.first ??= f; };
    return made;
  };
  const ctx = { sampleRate: 8000, createBuffer: (c, length) => ({ getChannelData: () => new Float32Array(length) }) };
  for (const kind of ['Gain', 'BiquadFilter', 'DynamicsCompressor', 'Convolver', 'WaveShaper', 'Oscillator', 'BufferSource']) ctx[`create${kind}`] = node;
  const kit = createKit(ctx);
  playSfx(kit, name, 0);
  return { starts, end: Math.max(...kit.ends) };
}

test('효과음: 새 층이 열리는 소리는 1.5초 안에 끝난다', () => {
  assert.ok(score('floor').end <= 1.5);
});

test('효과음: 별길이 켜지면 썰매 방울이 오르골보다 먼저, 세 번 찰랑인다', () => {
  const { starts, end } = score('star_on');
  const shakes = starts.filter(({ f }) => f > 2500 && f < 2750).map(({ t }) => t); // 가장 낮은 방울
  const comb = starts.filter(({ f }) => f < 2000).map(({ t }) => t);
  assert.equal(shakes.length, 3);
  assert.ok(shakes[0] < Math.min(...comb));
  assert.ok(end <= 1);
});
