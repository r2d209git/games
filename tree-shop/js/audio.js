// 소리의 문. 어떤 경우에도 예외를 던지지 않는다. unlock() 전에는 AudioContext도 만들지 않고 곡도 받지 않는다.
import { SFX_NAMES, createKit, playSfx } from './sfx.js';

export const TRACKS = {
  town: 'Frost Waltz',
  floor1: 'Divertimento K131',
  floor2: 'Winter Chimes',
  floor3: 'Up on a Housetop',
  floor4: 'Suave Standpipe',
  floor5: 'Daily Beetle',
  floor6: 'Fairytale Waltz',
  floor7: 'Enchanted Journey',
  floor8: 'The Snow Queen',
  floor9: 'Dance of the Sugar Plum Fairy',
};
// 출처 표시는 CC BY 4.0의 조건이므로 지우지 말 것(설정 화면에 보인다)
export const CREDIT = `음악: ${Object.values(TRACKS).map((title) => `"${title}"`).join(', ')} — Kevin MacLeod (incompetech.com). `
  + 'Creative Commons 저작자표시 4.0(CC BY 4.0, https://creativecommons.org/licenses/by/4.0/)으로 쓰며, 길이와 음량을 다듬었습니다.';

const FADE_IN = 0.8;
const FADE_OUT = 1.2;
const VOLUME_RAMP = 0.06;
const SAME_SFX_GAP = 0.03;
const RETRY_AFTER_MS = 5000;
const SONG_RATE = 32000; // 풀린 곡은 크다. 표본율을 낮춰 휴대폰 메모리를 아낀다
const GESTURES = ['pointerup', 'touchend', 'click', 'keydown'];

const isSong = (id) => Object.keys(TRACKS).includes(id);
const toLevel = (v, old) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : old);
const loudness = (v) => v ** 1.5; // 귀에 고르게 들리는 눈금

function rampTo(ctx, param, value, seconds) {
  const now = ctx.currentTime;
  const from = param.value;
  param.cancelScheduledValues(now);
  param.setValueAtTime(from, now);
  param.linearRampToValueAtTime(value, now + seconds);
}

function decode(ctx, bytes) {
  return new Promise((done, fail) => {
    ctx.decodeAudioData(bytes, done, fail)?.catch?.(fail);
  });
}

/** 곡 파일(한 곡 2MB 이하)은 받은 채로 들고 있고, 크게 풀린 소리는 틀 때마다 새로 푼다. */
export function createLibrary(ctx, { fetcher, Offline }) {
  const files = new Map();
  async function read(id) {
    const res = await fetcher(new URL(`../audio/${id}.mp3`, import.meta.url));
    if (!res.ok) throw new Error(`곡을 받지 못했다: ${id} ${res.status}`);
    return res.arrayBuffer();
  }
  function fetchOnce(id) {
    if (!files.has(id)) {
      const file = read(id);
      files.set(id, file);
      file.catch(() => files.delete(id));
    }
    return files.get(id);
  }
  return async function load(id, isStale = () => false) {
    const bytes = await fetchOnce(id); // decodeAudioData가 원본을 비우므로 늘 사본을 준다
    if (isStale()) return null; // 그새 곡이 바뀌었으면 수십 MB로 풀지 않는다
    try {
      return await decode(new Offline(2, 1, SONG_RATE), bytes.slice(0));
    } catch {
      return decode(ctx, bytes.slice(0)); // 낮은 표본율을 못 받는 옛 Safari
    }
  };
}

export function createAudio({
  Context = globalThis.AudioContext ?? globalThis.webkitAudioContext,
  Offline = globalThis.OfflineAudioContext ?? globalThis.webkitOfflineAudioContext,
  fetcher = (...args) => globalThis.fetch(...args),
  page = globalThis.document,
} = {}) {
  let ctx = null;
  let kit = null;
  let load = null;
  let deck = null; // 지금 흐르는(또는 받는 중인) 곡 {id, gain, source}
  let wanted = null;
  let failedAt = -Infinity;
  let isHeld = false;
  let isDead = !Context;
  let level = { music: 0.6, sfx: 0.8 };
  const lastPlayed = new Map();

  const safely = (fn) => (...args) => { try { fn(...args); } catch { /* 소리 때문에 게임이 멈추면 안 된다 */ } };
  const isQuiet = () => isHeld || page?.visibilityState === 'hidden';

  function applyVolume(seconds = VOLUME_RAMP) {
    if (!kit) return;
    rampTo(ctx, kit.music.gain, loudness(level.music), seconds);
    rampTo(ctx, kit.sfx.gain, loudness(level.sfx), seconds);
    rampTo(ctx, kit.gate.gain, level.music + level.sfx > 0 ? 1 : 0, seconds);
  }

  function fadeOut({ gain, source }) {
    if (!source) { gain.disconnect(); return; }
    rampTo(ctx, gain.gain, 0, FADE_OUT);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.stop(ctx.currentTime + FADE_OUT + 0.05);
  }

  function begin(mine, buffer) {
    if (deck !== mine) return; // 받는 사이에 다른 곡으로 넘어갔다
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(mine.gain);
    mine.gain.gain.setValueAtTime(0, now);
    mine.gain.gain.linearRampToValueAtTime(1, now + FADE_IN);
    source.start(now);
    mine.source = source;
  }

  function syncMusic() {
    if (!kit) return;
    const target = level.music > 0 ? wanted : null; // 음악을 끈 사람은 곡을 내려받지 않는다
    if ((deck?.id ?? null) === target) return;
    if (deck) fadeOut(deck);
    deck = null;
    if (!target) return;
    const mine = { id: target, gain: ctx.createGain(), source: null };
    mine.gain.connect(kit.music);
    deck = mine;
    load(target, () => deck !== mine).then((buffer) => begin(mine, buffer)).catch(() => {
      if (deck !== mine) return;
      mine.gain.disconnect();
      deck = null;
      failedAt = Date.now(); // 조금 뒤 화면을 누를 때 다시 받는다
    });
  }

  /** 멈춰야 하면 멈추고, 울려야 하면 연다. 전화가 와서 끊긴 때(iOS의 interrupted)도 여기로 온다. */
  function settle() {
    if (!ctx || ctx.state === 'closed') return;
    if (isQuiet()) {
      if (ctx.state === 'running') ctx.suspend()?.catch?.(() => {});
    } else if (ctx.state !== 'running') {
      ctx.resume()?.catch?.(() => {});
    }
  }

  /** iOS는 손가락을 대는 순간(pointerdown)을 허락으로 치지 않는다. 떼는 순간마다 열렸는지 다시 본다. */
  function onGesture() {
    if (isQuiet()) return;
    settle();
    if (!deck && Date.now() - failedAt > RETRY_AFTER_MS) syncMusic();
  }

  function listen() {
    GESTURES.forEach((type) => globalThis.addEventListener?.(type, safely(onGesture), { capture: true, passive: true }));
    page?.addEventListener?.('visibilitychange', safely(settle));
    ctx.onstatechange = safely(settle); // 멈춤과 열림이 엇갈렸을 때 바로잡는다
  }

  function open() {
    if (ctx || isDead) return;
    try {
      ctx = new Context({ latencyHint: 'interactive' });
      kit = createKit(ctx);
      load = createLibrary(ctx, { fetcher, Offline });
      kit.music.gain.value = 0;
      kit.sfx.gain.value = 0;
      applyVolume(0.02);
      listen();
    } catch {
      isDead = true;
      ctx?.close?.()?.catch?.(() => {});
      ctx = kit = load = null;
    }
  }

  return {
    unlock: safely(() => { open(); onGesture(); }),
    music: safely((id = null) => {
      if (id !== null && !isSong(id)) return;
      wanted = id;
      syncMusic();
    }),
    sfx: safely((name, options) => {
      if (!kit || isQuiet() || level.sfx === 0 || ctx.state !== 'running' || !SFX_NAMES.includes(name)) return;
      const now = ctx.currentTime;
      const key = `${name}${options?.kind ?? 0}`; // 다른 장식은 함께 울려도 된다
      if (now - (lastPlayed.get(key) ?? -1) < SAME_SFX_GAP) return;
      if (playSfx(kit, name, now + 0.003, options ?? {})) lastPlayed.set(key, now);
    }),
    setVolume: safely((next) => {
      level = { music: toLevel(next?.music, level.music), sfx: toLevel(next?.sfx, level.sfx) };
      applyVolume();
      syncMusic();
    }),
    suspend: safely(() => { isHeld = true; settle(); }),
    resume: safely(() => { isHeld = false; settle(); }),
    CREDIT,
  };
}
