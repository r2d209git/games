// 효과음: 나무 장난감, 오르골, 썰매 방울을 그 자리에서 합성한다. 휴대폰 스피커에서도 들리게 몸통은 300Hz 위에 둔다.
const MAX_SOURCES = 40; // 이만큼 울리는 중이면 자잘한 소리는 건너뛴다(중급 폰의 소리 스레드 보호)
const CEILING_FROM = 0.6;
const CEILING_ROOM = 0.36;
const CEILING_REACH = 4; // 천장이 받아 내는 최대 크기
const ROOM_SECONDS = 0.7;
const SILENT = 0.0001;
const PENTATONIC = [0, 2, 4, 7, 9];
const FIRST_NOTE = 72; // 연쇄 1 = 도(523Hz)
const TOP_CHAIN = 11; // 그 위로는 더 올리지 않는다(2093Hz)
const TOP_NOTE = 96;
const KIND_BODY = [1, 0.84, 1.26, 1.5, 0.75, 0.67]; // 장식마다 나무 몸통의 크기가 다르다
const ALWAYS = new Set(['win', 'lose', 'star', 'globe', 'bulb', 'deliver', 'lamp', 'star_on', 'floor']);

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** 연쇄 수를 오음계의 높이로 */
export function chainMidi(chain) {
  const whole = Number.isFinite(chain) ? Math.floor(chain) : 1;
  const step = Math.min(TOP_CHAIN, Math.max(1, whole)) - 1;
  return FIRST_NOTE + 12 * Math.floor(step / PENTATONIC.length) + PENTATONIC[step % PENTATONIC.length];
}

/** 0.6까지는 그대로, 큰 소리는 0.96 아래로 둥글게 눕힌다. */
export function ceilingCurve(points = 4097) {
  const mid = (points - 1) / 2;
  return Float32Array.from({ length: points }, (_, i) => {
    const x = ((i - mid) / mid) * CEILING_REACH;
    const size = Math.abs(x);
    if (size <= CEILING_FROM) return x;
    return Math.sign(x) * (CEILING_FROM + CEILING_ROOM * Math.tanh((size - CEILING_FROM) / CEILING_ROOM));
  });
}

function noiseBuffer(ctx, seconds, decay = 0) {
  const buffer = ctx.createBuffer(1, Math.ceil(seconds * ctx.sampleRate), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * Math.exp((-i / ctx.sampleRate) * decay);
  return buffer;
}

function gainOf(ctx, value) {
  const node = ctx.createGain();
  node.gain.value = value;
  return node;
}

function filterOf(ctx, type, f, q = 0.7) {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = f;
  node.Q.value = q;
  return node;
}

/** 효과음 → 고르개 ─┐
 *  음악 ────────────┴→ 부드러운 천장 → 문 → 스피커 */
export function createKit(ctx) {
  const music = gainOf(ctx, 1);
  const sfx = gainOf(ctx, 1);
  const soft = filterOf(ctx, 'lowpass', 7500);
  const squeeze = ctx.createDynamicsCompressor();
  squeeze.threshold.value = -20;
  squeeze.knee.value = 12;
  squeeze.ratio.value = 8;
  squeeze.attack.value = 0.002;
  squeeze.release.value = 0.16;
  const trim = gainOf(ctx, 0.85);
  const room = ctx.createConvolver();
  room.buffer = noiseBuffer(ctx, ROOM_SECONDS, 8);
  sfx.connect(soft).connect(squeeze).connect(trim);
  soft.connect(gainOf(ctx, 0.14)).connect(room).connect(squeeze);

  const shrink = gainOf(ctx, 1 / CEILING_REACH);
  const ceiling = ctx.createWaveShaper();
  ceiling.curve = ceilingCurve();
  const gate = gainOf(ctx, 1);
  trim.connect(shrink);
  music.connect(shrink);
  shrink.connect(ceiling).connect(gate).connect(ctx.destination);
  return { ctx, music, sfx, gate, ceiling, noise: noiseBuffer(ctx, 1), ends: [] };
}

// ── 재료 ─────────────────────────────────────────────

function envelope(kit, t, { gain, attack, dur }) {
  const node = kit.ctx.createGain();
  node.gain.setValueAtTime(0, t);
  node.gain.linearRampToValueAtTime(gain, t + attack);
  node.gain.exponentialRampToValueAtTime(SILENT, t + dur);
  node.gain.linearRampToValueAtTime(0, t + dur + 0.01);
  node.connect(kit.sfx);
  return node;
}

function run(kit, source, env, t, dur, offset = 0) {
  if (offset) source.start(t, offset); else source.start(t);
  source.stop(t + dur + 0.02);
  source.onended = () => env.disconnect();
  kit.ends.push(t + dur);
}

function tone(kit, t, { f, to = f, dur = 0.2, attack = 0.003, gain = 0.3 }) {
  const osc = kit.ctx.createOscillator();
  osc.frequency.setValueAtTime(f, t);
  if (to !== f) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  const env = envelope(kit, t, { gain, attack, dur });
  osc.connect(env);
  run(kit, osc, env, t, dur);
}

function hiss(kit, t, { f = 2000, to = f, q = 0.8, dur = 0.1, attack = 0.002, gain = 0.2 }) {
  const source = kit.ctx.createBufferSource();
  source.buffer = kit.noise;
  source.loop = true;
  const filter = filterOf(kit.ctx, 'bandpass', f, q);
  filter.frequency.setValueAtTime(f, t);
  if (to !== f) filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  const env = envelope(kit, t, { gain, attack, dur });
  source.connect(filter).connect(env);
  run(kit, source, env, t, dur, Math.random() * 0.9);
}

/** 나무토막이 부딪는 소리: 짧은 몸통 + 막대의 둘째 울림(2.76배) + 닿는 순간 */
function wood(kit, t, { f = 520, gain = 0.4, dur = 0.09 }) {
  tone(kit, t, { f: f * 1.04, to: f, dur, attack: 0.001, gain });
  tone(kit, t, { f: f * 2.76, dur: dur * 0.45, attack: 0.001, gain: gain * 0.35 });
  hiss(kit, t, { f: Math.min(4200, f * 4), dur: 0.018, attack: 0.001, gain: gain * 0.5 });
}

/** 오르골의 쇠빗: 맑은 바탕음 + 옅은 옥타브 + 퉁기는 순간 */
function comb(kit, t, { midi, gain = 0.2, dur = 0.8 }) {
  const f = hz(midi);
  tone(kit, t, { f, dur, gain });
  tone(kit, t, { f: f * 2.005, dur: dur * 0.5, gain: gain * 0.22 });
  tone(kit, t, { f: Math.min(5600, f * 5.4), dur: 0.05, attack: 0.001, gain: gain * 0.1 });
}

/** 썰매 방울: 작은 쇠방울 여럿이 조금씩 어긋나 찰랑인다 */
function sleigh(kit, t, { gain = 0.1, dur = 0.16 }) {
  [2630, 3370, 4210].forEach((f, i) => {
    tone(kit, t + i * 0.007, { f: f * (0.98 + Math.random() * 0.04), dur: dur * (1 - i * 0.2), attack: 0.002, gain: gain * (0.5 - i * 0.12) });
  });
  hiss(kit, t, { f: 4800, q: 1.2, dur: dur * 0.6, gain: gain * 0.8 });
}

const melody = (kit, t, notes, gap, options) => notes.forEach((midi, i) => comb(kit, t + i * gap, { midi, ...options }));

// ── 소리 ─────────────────────────────────────────────

const SOUNDS = {
  pick: (k, t) => wood(k, t, { f: 760, gain: 0.44, dur: 0.05 }),
  button: (k, t) => wood(k, t, { f: 600, gain: 0.46, dur: 0.06 }),
  swap(k, t) {
    wood(k, t, { f: 480, gain: 0.4 });
    wood(k, t + 0.055, { f: 640, gain: 0.34, dur: 0.07 });
  },
  nope(k, t) {
    wood(k, t, { f: 390, gain: 0.34 });
    wood(k, t + 0.09, { f: 330, gain: 0.3, dur: 0.11 });
  },
  pop(k, t, { midi, body }) {
    wood(k, t, { f: 520 * body, gain: 0.34 });
    comb(k, t + 0.012, { midi, gain: 0.24, dur: 0.55 });
  },
  frost(k, t) {
    [0, 0.03, 0.075].forEach((d, i) => tone(k, t + d, { f: 2300 - i * 330, to: 1500 - i * 200, dur: 0.07, attack: 0.001, gain: 0.11 }));
    hiss(k, t, { f: 3600, to: 1800, dur: 0.14, gain: 0.24 });
  },
  box(k, t) {
    wood(k, t, { f: 350, gain: 0.4, dur: 0.11 });
    hiss(k, t + 0.02, { f: 1300, to: 3000, dur: 0.16, attack: 0.02, gain: 0.34 });
  },
  ribbon(k, t) {
    hiss(k, t, { f: 1500, to: 3800, q: 1.4, dur: 0.15, attack: 0.04, gain: 0.32 });
    comb(k, t + 0.1, { midi: 84, gain: 0.14, dur: 0.4 });
  },
  lights: (k, t, { midi }) => melody(k, t, [0, 4, 7, 12].map((d) => Math.min(TOP_NOTE, midi + d)), 0.045, { gain: 0.16, dur: 0.5 }),
  gift(k, t) {
    wood(k, t, { f: 320, gain: 0.45, dur: 0.16 });
    hiss(k, t, { f: 900, to: 2600, dur: 0.24, gain: 0.34 });
    [0.05, 0.12].forEach((d) => sleigh(k, t + d, { gain: 0.14 }));
  },
  roll(k, t) {
    [0, 0.08, 0.15, 0.21, 0.26].forEach((d, i) => wood(k, t + d, { f: 310 + i * 22, gain: 0.24 + i * 0.03, dur: 0.08 }));
    hiss(k, t, { f: 500, to: 1100, dur: 0.36, attack: 0.08, gain: 0.3 });
  },
  globe(k, t) {
    melody(k, t, [72, 76, 79, 84, 88, 91], 0.06, { gain: 0.17, dur: 1 });
    [0.1, 0.24, 0.38].forEach((d) => sleigh(k, t + d, { gain: 0.1 }));
  },
  make(k, t, { midi }) {
    wood(k, t, { f: 560, gain: 0.28 });
    melody(k, t + 0.03, [midi, Math.min(TOP_NOTE, midi + 7)], 0.07, { gain: 0.2, dur: 0.7 });
  },
  shuffle: (k, t) => [0, 0.05, 0.09, 0.15, 0.2, 0.27].forEach((d, i) => wood(k, t + d, { f: [520, 390, 640, 450, 580, 350][i], gain: 0.24, dur: 0.07 })),
  tool(k, t) {
    wood(k, t, { f: 440, gain: 0.34 });
    comb(k, t + 0.05, { midi: 79, gain: 0.18, dur: 0.6 });
  },
  star(k, t) {
    melody(k, t, [79, 84, 88], 0.08, { gain: 0.2, dur: 1 });
    sleigh(k, t + 0.16, { gain: 0.12, dur: 0.25 });
  },
  bulb(k, t) {
    wood(k, t, { f: 700, gain: 0.24, dur: 0.05 });
    melody(k, t + 0.06, [76, 83, 88], 0.1, { gain: 0.18, dur: 1.3 });
  },
  win(k, t) {
    melody(k, t, [72, 76, 79, 84, 79, 84, 88], 0.12, { gain: 0.2, dur: 1.1 });
    [0, 0.24, 0.48, 0.72, 0.84].forEach((d) => sleigh(k, t + d, { gain: 0.13 }));
    [60, 67].forEach((midi) => comb(k, t + 0.72, { midi, gain: 0.16, dur: 1.5 }));
  },
  lose: (k, t) => melody(k, t, [76, 74, 72, 67], 0.22, { gain: 0.19, dur: 1.1 }),
  // 코코아 배달: 쟁반에 잔이 놓이고 김이 오른다
  deliver(k, t) {
    wood(k, t, { f: 430, gain: 0.36 });
    melody(k, t + 0.07, [79, 84], 0.09, { gain: 0.2, dur: 0.7 });
    hiss(k, t + 0.1, { f: 1400, to: 2800, dur: 0.35, attack: 0.12, gain: 0.12 });
  },
  // 벨트: 나무 톱니가 네 번 물린다. 수마다 울리므로 여리게
  belt: (k, t) => [0, 0.06, 0.12, 0.18].forEach((d, i) => wood(k, t + d, { f: i % 2 ? 410 : 480, gain: 0.17, dur: 0.045 })),
  // 오로라: 미끄러져 오르는 두 음. 수마다 울리므로 여리게
  aurora(k, t) {
    tone(k, t, { f: hz(72), to: hz(76), dur: 0.55, attack: 0.15, gain: 0.12 });
    tone(k, t + 0.06, { f: hz(79), to: hz(83), dur: 0.55, attack: 0.15, gain: 0.09 });
  },
  // 등불: 심지에 불이 붙고 빛이 퍼진다
  lamp(k, t) {
    hiss(k, t, { f: 700, to: 2400, dur: 0.22, attack: 0.05, gain: 0.3 });
    melody(k, t + 0.08, [72, 79, 84], 0.05, { gain: 0.18, dur: 0.8 });
  },
  // 눈더미: 뽀드득
  drift: (k, t) => [0, 0.07].forEach((d, i) => hiss(k, t + d, { f: 1100 + i * 300, to: 700, q: 1.3, dur: 0.1, attack: 0.015, gain: 0.36 })),
  // 별길: 썰매 방울이 세 번 찰랑이고 그 뒤로 오르골이 여리게. 9층 곡에 종소리가 많아 방울을 앞세운다
  star_on(k, t) {
    [0.26, 0.17, 0.22].forEach((gain, i) => sleigh(k, t + i * 0.12, { gain, dur: 0.24 }));
    melody(k, t + 0.05, [84, 91], 0.12, { gain: 0.11, dur: 0.7 });
  },
  // 새 층: 문을 두드리고 열리며 오르골이 오른다(1.5초 이내)
  floor(k, t) {
    [0, 0.1].forEach((d) => wood(k, t + d, { f: 380, gain: 0.34 }));
    melody(k, t + 0.22, [67, 72, 76, 79, 84], 0.09, { gain: 0.19, dur: 0.8 });
    sleigh(k, t + 0.6, { gain: 0.12, dur: 0.3 });
  },
};

export const SFX_NAMES = Object.keys(SOUNDS);

/** 울렸으면 true. 너무 많이 울리는 중이면 자잘한 소리는 건너뛴다. */
export function playSfx(kit, name, t, { chain = 1, kind = 0 } = {}) {
  kit.ends = kit.ends.filter((end) => end > t);
  if (kit.ends.length >= MAX_SOURCES && !ALWAYS.has(name)) return false;
  SOUNDS[name](kit, t, { midi: chainMidi(chain), body: KIND_BODY[kind] ?? 1 });
  return true;
}
