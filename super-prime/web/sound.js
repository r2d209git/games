/* 소리: 음악 이어 붙이기, 효과음, 대사. 소리가 막혀도 게임은 그대로 돌아가요 */
{
  const LOOP = { town: 89.3023, story: 87.2727, pro: 73.0435, gate: 80, platform: 87.2727, tunnel: 84, boss: 51.2, rage: 88.2759, zone2: 55.8140, mall: 73.8461, cars: 68.5714 }, LAYER = { mall: 1, cars: 1, pro: 1, gate: 1, platform: 1, tunnel: 1, rage: 1 }, PRE = .25; // LAYER: 위급하거나 상황이 바뀔 때 켜지는 층(_x)이 있는 곡
  const VOL = { sw1: .30, sw2: .30, sw3: .45, hit: .55, heavy: .8, crit: .85, dodge: .5, perfect: .8, wave: .9, hurt: .7, kill: .5, core: .16, step: .14, tell: .42, orb: .5, level: .75, bossin: .95, roar1: .8, roar2: .9, roar3: .8, slam: .95, bolt: .7, web: .7, flash: .8, dive: .8, bossdie: 1, ui: .35, buy: .6, st_t: .30, st_w: .42, st_r: .30, st_g: .26, st_b: .34, h_bar: .72, h_fang: .75, h_wrench: .62, throw: .34, pop: .75, push1: .7, sp_cry: .42, wr_cry: .40, br_cry: .8, tl_spider: .5, tl_wraith: .5, tl_brute: .75, bite: .62, dust: .4, crumble: .95, panel: .7, jam: .8, shutter: .95, train: 1, webgrow: .42, hatch: .6, siren: .5, scream: .75, pr_item: .8, pr_pick: .75, pr_assist: .9, pr_cover: .95, pr_dodge: .9, pr_log: 1, pr_heal: .8, pr_ready: .7, win: .85, lose: .8, st_v: .5, bl_cry: .42, ch_cry: .5, tl_blind: .5, tl_chainer: .6, screech: .75, chain: .8, engine: 1, roll: .75, gulp: .7, snipe: .9, bolt2: .62, pin: .7, ignite: .85, halt: .9, shieldup: .8, h_shield: .8, brake: .9, lamps: .85, found: .7, pr_now: .9, eat: .6, radio: .6 };
  const MANY = { st_t: 2, st_w: 2, st_r: 2, st_g: 2, st_b: 1, h_bar: 3, h_fang: 3, h_wrench: 2, sp_cry: 2, wr_cry: 2, br_cry: 1, st_v: 2, bl_cry: 2, ch_cry: 2, h_shield: 2 }; // 같은 소리를 여러 벌로 돌려 써요
  const PLACE = { mall: ['st_v1', 'st_v2', 'bl_cry1', 'bl_cry2', 'tl_blind', 'screech', 'found', 'lamps', 'tell'], train: ['ch_cry1', 'ch_cry2', 'tl_chainer', 'chain', 'engine', 'roll', 'gulp', 'st_g1', 'st_g2'], pro: ['dust', 'crumble', 'st_g1', 'st_g2'], gate: ['panel', 'jam', 'shutter', 'siren'], platform: ['train', 'br_cry1', 'tl_brute', 'bossdie'], tunnel: ['webgrow', 'hatch', 'scream', 'st_g1', 'st_g2', 'br_cry1', 'tl_brute'] };
  const FIGHT = ['st_t1', 'st_t2', 'st_w1', 'st_w2', 'st_r1', 'st_r2', 'st_b1', 'h_bar1', 'h_bar2', 'h_bar3', 'h_wrench1', 'h_wrench2', 'throw', 'pop', 'push1', 'sp_cry1', 'sp_cry2', 'wr_cry1', 'wr_cry2', 'tl_spider', 'tl_wraith', 'bite', 'pr_item', 'pr_pick', 'pr_assist', 'pr_cover', 'pr_dodge', 'pr_log', 'pr_heal', 'win', 'lose'];
  const KIT = { yeonu: ['snipe', 'bolt2', 'pin', 'ignite', 'pr_now', 'pr_ready'], mujin: ['halt', 'shieldup', 'h_shield1', 'h_shield2', 'brake', 'eat'], maru: [] };
  const BASE = ['sw1', 'sw2', 'sw3', 'hit', 'heavy', 'crit', 'dodge', 'perfect', 'wave', 'hurt', 'kill', 'core', 'step', 'tell', 'orb', 'level', 'ui', 'buy'];
  const BOSS = ['bossin', 'roar1', 'roar2', 'roar3', 'slam', 'bolt', 'web', 'flash', 'dive', 'bossdie'];
  class Sound {
    constructor(on) { this.on = Object.assign({ music: true, sfx: true, voice: true }, on); this.buf = {}; this.want = ''; this.cur = null; this.gap = {}; this.vEnd = 0; this.talk = null; this.said = ''; this.cr = null; this.crEnd = 0; this.mood = 'walk'; this.hold = 0; this.lay = 0; this.lastV = {}; }
    // 폰은 화면을 한 번 만져야 소리를 낼 수 있어요
    unlock() {
      if (this.dead) return;
      if (!this.ac) {
        const A = window.AudioContext || window.webkitAudioContext; if (!A) { this.dead = true; return; }
        try {
          const ac = this.ac = new A({ latencyHint: 'interactive' }), g = v => { const n = ac.createGain(); n.gain.value = v; return n; };
          const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 6; lim.attack.value = .003; lim.release.value = .16;
          this.out = g(.92); this.out.connect(lim); lim.connect(ac.destination);
          this.lp = ac.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 900; this.lp.Q.value = .8;
          this.mus = g(this.on.music ? .62 : 0); this.duck = g(1); this.mus.connect(this.lp); this.lp.connect(this.duck); this.duck.connect(this.out);
          this.fx = g(this.on.sfx ? .85 : 0); this.fx.connect(this.out); this.vo = g(this.on.voice ? 1.25 : 0); this.vo.connect(this.out);
        } catch (e) { this.dead = true; return; }
        this.load(BASE); if (this.ready) this.ready(); if (this.want) this.music(this.want, true);
      }
      if (this.ac.state !== 'running' && this.ac.resume) { const p = this.ac.resume(); if (p && p.catch) p.catch(() => { }); }
    }
    get(n) { if (!this.ac) return Promise.resolve(null); return this.buf[n] || (this.buf[n] = fetch('audio/' + n + '.mp3').then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => this.ac.decodeAudioData(b, ok, no))).then(b => (this.buf[n].b = b)).catch(() => { setTimeout(() => { delete this.buf[n]; }, 8000); return null; })); }
    load(l) { for (const n of l) this.get(n); }
    prepField(key, fang, who = []) { if (key === 'mall') who = who.concat('yeonu'); if (key === 'train') who = who.concat('mujin'); this.load(FIGHT.concat(...who.map(k => KIT[k] || []),PLACE[key] || [], fang ? ['h_fang1', 'h_fang2', 'h_fang3'] : [])); }
    song(n) { this.get(n); if (LAYER[n]) this.get(n + '_x'); } // 다음 곡을 미리 받아 둬요
    prepBoss(k, who) { this.load(BOSS.concat(KIT[who] || [],'boss', 'rage', 'rage_x', 'pr_assist', 'pr_cover', 'pr_item', 'pr_ready', 'pr_dodge', 'h_bar1', 'h_bar2', 'h_bar3', 'win', 'lose', 'scream', { queen: ['v_q_in', 'v_q_half', 'v_q_die'], warden: ['v_w_in', 'v_w_half', 'v_w_die'] }[k] || [])); }
    ramp(p, v, t) { const now = this.ac.currentTime; p.cancelScheduledValues(now); p.setTargetAtTime(v, now, Math.max(.005, t / 3)); }
    music(n, now) { // 같은 곡이면 그대로, 다른 곡이면 부드럽게 바꿔요. 층이 있는 곡은 두 파일을 한 박자에 맞춰 함께 틀어요
      if (this.want !== n) this.lay = 0; this.want = n; if (!this.ac || (this.cur && this.cur.n === n && !now)) return;
      Promise.all([this.get(n), LAYER[n] ? this.get(n + '_x') : null]).then(([b, x]) => {
        if (!b || this.want !== n || (this.cur && this.cur.n === n)) return; const quick = n === 'boss' || n === 'rage'; this.hush(quick ? .15 : .9);
        const ac = this.ac, t = ac.currentTime + .03, mk = (buf, dest) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = PRE; s.loopEnd = Math.min(buf.duration, PRE + LOOP[n]); s.connect(dest); s.start(t, PRE); return s; }, g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (quick ? .05 : 1.2)); g.connect(this.mus); this.cur = { n, g, s: mk(b, g) };
        if (x) { const q = ac.createGain(); q.gain.value = this.lay; q.connect(g); this.cur.x = mk(x, q); this.cur.xg = q; }
      });
    }
    layer(v) { if (this.lay === v) return; this.lay = v; if (this.ac && this.cur && this.cur.xg) this.ramp(this.cur.xg.gain, v, v ? .5 : 1.6); }
    breath(s) { if (!this.ac) return; const d = this.duck.gain, t = this.ac.currentTime; d.cancelScheduledValues(t); d.setTargetAtTime(0, t, .03); d.setTargetAtTime(1, t + s, .02); } // 잠깐 아무 소리도 없게
    only(L) { for (const n in LOOP) if (!L.includes(n) && n !== this.want && !(this.cur && this.cur.n === n)) this.drop(n); }
    drop(n) { for (const k of [n, n + '_x']) if (this.buf[k]) delete this.buf[k]; } // 다 쓴 곡은 메모리에서 비워요
    hush(t = .3) { const c = this.cur; this.cur = null; if (!c) return; const now = this.ac.currentTime; try { c.g.gain.cancelScheduledValues(now); c.g.gain.setTargetAtTime(0, now, t / 3); c.s.stop(now + t * 2); if (c.x) c.x.stop(now + t * 2); } catch (e) { } setTimeout(() => { if (this.want !== c.n && !(this.cur && this.cur.n === c.n)) this.drop(c.n); }, t * 2000 + 400); }
    stopMusic(t) { this.want = ''; if (this.ac) this.hush(t); }
    feel(m) { // 상황에 따라 음악의 결을 바꿔요: 전투는 활짝, 이동은 조금 닫히고, 멈춤이나 위급할 때는 먹먹하게
      if (!this.ac || this.mood === m) return; this.mood = m; const f = { fight: 18000, walk: 9000, low: 7000, pause: 420, down: 260 }[m]; this.ramp(this.lp.frequency, f, m === 'fight' ? .25 : .7); }
    sfx(n, o = {}) {
      const key = n; if (MANY[n]) { let i = 1 + Math.floor(Math.random() * MANY[n]); if (MANY[n] > 1 && i === this.lastV[n]) i = i % MANY[n] + 1; this.lastV[n] = i; n += i; }
      if (!this.ac || !this.on.sfx || this.ac.state !== 'running') return; const t = this.ac.currentTime, min = o.gap == null ? .035 : o.gap; if (t - (this.gap[n] || -9) < min) return; this.gap[n] = t;
      const p = this.get(n), play = b => { if (!b) return; const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() - .5) * (o.vary == null ? .10 : o.vary)); g.gain.value = (VOL[key] || .6) * (o.vol || 1); s.connect(g); if (this.ac.createStereoPanner && o.pan) { const q = this.ac.createStereoPanner(); q.pan.value = Math.max(-.8, Math.min(.8, o.pan)); g.connect(q); q.connect(this.fx); } else g.connect(this.fx); s.start(t + (o.at || 0)); };
      if (p.b) play(p.b); else if (o.wait) p.then(b => { if (this.ac.currentTime - t < 1) play(b); });
    }
    voice(n, force) { // 한 번에 한 사람만 말해요. 말하는 동안 음악을 낮춰요
      if (!this.ac || !this.on.voice) return; const go = b => {
        if (!b || this.ac.state !== 'running') return; const ac = this.ac, t = ac.currentTime; if (this.talk && t < this.vEnd) { if (!force || this.said.startsWith('va_') && n.startsWith('va_') && this.vEnd - t > .15 && !['va_down', 'va_rage', 'va_low1'].includes(n)) return; this.fade(this.talk); } this.fade(this.cr); // 하진은 하던 말을 끝까지 해요. 쓰러질 때처럼 꼭 필요한 말만 끼어들어요
        const s = ac.createBufferSource(); s.buffer = b; this.via(s, 1); const o = this.head(b); s.start(t, o); this.talk = s; this.said = n; this.vEnd = t + b.duration - o; const d = this.duck.gain; d.cancelScheduledValues(t); d.setTargetAtTime(.42, t, .04); d.setTargetAtTime(1, this.vEnd, .22);
      }; const p = this.get(n); if (p.b) go(p.b); else { const t0 = this.ac.currentTime; p.then(b => { if (this.ac.currentTime - t0 < .6 || n[1] === '_') go(b); }); } // 받아 둔 소리는 누른 그 순간에
    }
    head(b) { // 파일 앞에 붙은 빈 시간을 재서 건너뛰어요
      if (b.head != null) return b.head; let i = 0; if (b.getChannelData) { const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * .2); while (i < n && Math.abs(d[i]) < .02) i++; if (i >= n) i = 0; } return b.head = Math.max(0, i / (b.sampleRate || 44100) - .003); }
    len(n) { const p = this.buf[n]; return p && p.b ? p.b.duration - this.head(p.b) : 0; }
    cry(n, over) { // 말하는 중이 아닐 때만 짧은 기합이나 신음을 내요
      if (!this.ac || !this.on.voice || this.ac.state !== 'running' || (!over && this.ac.currentTime < this.vEnd)) return; const b = this.get(n).b || (this.buf[n] && this.buf[n].b); if (!b || this.cr && this.crEnd - this.ac.currentTime > .12) return; this.fade(this.cr);
      const s = this.ac.createBufferSource(); s.buffer = b; this.via(s, .85); s.start(0, this.head(b)); this.cr = s; this.crEnd = this.ac.currentTime + b.duration - this.head(b); }
    via(s, v) { const g = s.g = this.ac.createGain(); g.gain.value = v; s.connect(g); g.connect(this.vo); }
    fade(s) { if (!s) return; const t = this.ac.currentTime; try { s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, .02); s.stop(t + .09); } catch (e) { } } // 뚝 끊지 않고 짧게 줄여요
    set(k, v) { this.on[k] = v; if (!this.ac) return; this.ramp({ music: this.mus, sfx: this.fx, voice: this.vo }[k].gain, v ? { music: .62, sfx: .85, voice: 1.25 }[k] : 0, .1); }
    sleep() { if (this.ac && this.ac.state === 'running' && this.ac.suspend) this.ac.suspend().catch(() => { }); }
    wake() { if (this.ac && this.ac.state !== 'running' && this.ac.resume) this.ac.resume().catch(() => { }); }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = Sound; else window.Sound = Sound;
}
