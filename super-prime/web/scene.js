/* 전투 화면 그리기. 규칙(core.js)이 내보낸 일(events)을 받아 연출만 해요. */
(function (root) {
  const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
  const out = t => 1 - Math.pow(1 - cl(t), 3), inn = t => cl(t) * cl(t), io = t => { t = cl(t); return t * t * (3 - 2 * t); };
  const DISP = '"Black Han Sans","IBM Plex Sans KR",sans-serif';
  const LANE = { '0': .02, '-1': -.17, '1': .12 };
  const SIZE = { spider: .80, wraith: .86, brute: .92, eel: .92, diver: .98, nurse: .98, moth: .92, queen: 1.0, eelking: 1.0, warden: 1.0 };
  const TOP = { spider: .98, wraith: 1.98, brute: 1.86, eel: 1.18, diver: 1.62, nurse: 1.42, moth: 1.62, queen: 2.12, eelking: 2.20, warden: 2.72 };
  const MID = { spider: .5, wraith: 1.05, brute: 1.0, eel: .75, diver: .9, nurse: .9, moth: 1.1, queen: 1.0, eelking: 1.2, warden: 1.35 };
  const EYE = { spider: [.42, .50], wraith: [.22, .78], brute: [.36, .68], eel: [.80, .85], diver: [.30, .86], nurse: [.42, .82], moth: [.10, .84], queen: [.62, .50], eelking: [1.15, .82], warden: [.20, .80] };
  const FOOT = { brute: .72, wraith: .34, eel: .45, diver: .42, nurse: .45, moth: .32, queen: 1.15, eelking: .7, warden: .7 };
  /* 구역별 분위기: 살아 있는 불빛(x, y, 크기, 종류, 세기), 어둡게 덮는 색, 가장자리 색 */
  const ZONES = [
    { name: '폐역', no: '1구역', shade: 'rgba(5,10,13,.30)', spots: [[8.15, 2.02, 3.4, 'red', 'pulse', .5], [4.55, 1.52, 1.9, 'warm', 'buzz', .34], [13.6, .30, 2.3, 'teal', 'slow', .30], [8.9, .3, 1.7, 'teal', 'slow', .25]], mote: '#bfe9e4', cut: '#4fd8d2' },
    { name: '침수 상가', no: '2구역', shade: 'rgba(6,8,20,.24)', spots: [[1.5, 2.1, 3.2, 'pink', 'buzz', .42], [7.5, 2.1, 2.6, 'teal', 'slow', .34], [16.5, 2.1, 2.8, 'pink', 'flick', .40], [8.95, .75, 1.7, 'cold', 'slow', .35], [6.1, .2, 1.7, 'teal', 'slow', .25]], mote: '#8fd0ff', cut: '#ff4f8e' },
    { name: '정전 병동', no: '3구역', shade: 'rgba(8,10,8,.26)', spots: [[9.9, 2.0, 3.0, 'green', 'buzz', .42], [16.2, 2.1, 2.4, 'red', 'pulse', .45], [.6, 2.1, 2.4, 'red', 'pulse', .45], [2.6, 1.5, 1.6, 'warm', 'sway', .5], [6.2, 1.5, 1.6, 'warm', 'sway', .5], [11.4, 1.5, 1.6, 'warm', 'sway', .5], [17.2, 1.5, 1.6, 'warm', 'sway', .5]], mote: '#ffcf8f', cut: '#ffb347' }];
  const BOSS = { queen: ['거미여왕', '폐역의 주인'], eelking: ['물살 장어', '물 아래에서 기다리는 것'], warden: ['등불 파수꾼', '마지막 불을 지키는 자'] };

  class Scene {
    constructor(cv, img, meta, opt) {
      opt = opt || {};
      this.cv = cv; this.g = cv.getContext('2d'); this.img = img; this.meta = meta; this.make = opt.make; this.calm = !!opt.calm;
      this.t = 0; this.cam = 0; this.look = 0; this.orbs = []; this.pops = []; this.mobs = []; this.fx = []; this.parts = []; this.nums = []; this.hs = 0; this.shake = 0; this.black = 0; this.low = false;
      this.b = null; this.trail = []; this.flash = 0; this.zoom = 0; this.runT = 0; this.swingT = 9; this.swingK = 0;
      this.motes = Array.from({ length: 26 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: .4 + Math.random(), p: Math.random() * TAU, d: .3 + Math.random() * .9 }));
      this.white = {}; this.zone = 0; this.cine = 0; this.combo = 0; this.comboT = 0; this.focus = 0; this.cracks = []; this.flashW = 0; this.slowmo = 0; this.air = [];
      this.white.hero = this.tint(img.hero, '#ffd9c9'); this.white.run = this.tint(img.run, '#ffd9c9'); this.ghost = { hero: this.tint(img.hero, '#4fe0d8'), run: this.tint(img.run, '#4fe0d8') };
      this.puff = this.glow('rgba(9,14,19,', .85); this.teal = this.glow('rgba(70,225,215,', .9); this.red = this.glow('rgba(255,70,40,', .8); this.warm = this.glow('rgba(255,170,90,', .7); this.cold = this.glow('rgba(170,215,230,', .5); this.pink = this.glow('rgba(255,60,140,', .8); this.green = this.glow('rgba(70,255,140,', .7);
    }
    white1(k) { return this.white[k] || (this.white[k] = this.tint(this.img[k], '#eafffb')); }
    has(k) { return !!this.img['mob_' + k]; }
    tint(im, c) { const a = this.make(im.width, im.height), g = a.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, a.width, a.height); return a; }
    glow(c, a) { const n = 128, b = this.make(n, n), g = b.getContext('2d'), r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, c + a + ')'); r.addColorStop(.35, c + a * .45 + ')'); r.addColorStop(.7, c + a * .1 + ')'); r.addColorStop(1, c + '0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); return b; }
    size(w, h, dpr) {
      this.W = w; this.H = h; this.dpr = dpr; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
      this.ppm = Math.max(58, Math.min(Math.max(w / 4.6, (h - 64) / 5.35), 150)); this.gy = h - Math.min(.98 * this.ppm, h * .235);
    }
    bind(b) { this.b = b; if (!this.W) this.size(300, 300, 1); this.mobs = []; this.fx = []; this.parts = []; this.nums = []; this.cam = b.h.x + .7; this.trail = []; }
    X(x) { return this.W / 2 + (x - this.cam) * this.ppm; }         // 세계 좌표(m) -> 화면
    Y(y, z) { return this.gy - y * this.ppm + (z || 0) * this.ppm; }
    U(px) { return this.cam + (px - this.W / 2) / this.ppm; }       // 화면 -> 세계

    /* 규칙에서 온 일 */
    on(e) {
      const h = this.b.h, m = e.id && this.mobs.find(q => q.id === e.id);
      switch (e.t) {
        case 'pack':
          e.mobs.forEach(q => this.mobs.push({ id: q.id, ref: q, k: q.k, z: LANE[q.lane] || 0, hit: 9, die: null, ph: Math.random(), show: 1, born: 0 }));
          if (e.boss) { this.cine = 2.3; this.intro = e.boss; this.fx.push({ k: 'intro', t: 0, d: 2.3, boss: e.boss }); this.shake = 14; }
          else if (e.elite) { this.word(['선로가 울린다', '물살이 거세진다', '병동이 깨어난다'][this.zone], .5, .30, 26, '#ff6a45', 1.5); this.shake = 8; }
          break;
        case 'call': e.mobs.forEach(q => { this.mobs.push({ id: q.id, ref: q, k: q.k, z: LANE[q.lane] || 0, hit: 9, die: null, ph: Math.random(), show: 1, born: 0 }); this.fx.push({ k: 'ring', t: 0, d: .5, x: q.x, c: '#ff6a45' }); }); break;
        case 'half': this.shake = 12; this.flashW = .18; this.focus = .7; break;
        case 'boom': this.boom(e); break;
        case 'flash': this.flashW = .55; this.shake = 10; break;
        case 'bossdie': this.slowmo = 1.5; this.flashW = .4; this.shake = 18; this.focus = 1.4; this.word('처치', .5, .34, 64, '#ffffff', 1.8); this.word(BOSS[e.k][0], .5, .40, 24, '#ff8a3c', 1.8); break;
        case 'gift': break;
        case 'gifton': this.word({ web: '실 덫', cut: '물살 베기', light: '섬광' }[e.gift], .5, .34, 26, { web: '#e8eef0', cut: '#7fd4ff', light: '#ffe2a0' }[e.gift], .9); break;
        case 'gifthit': this.fx.push({ k: 'g_' + e.gift, t: 0, d: { web: .9, cut: .6, light: .8 }[e.gift], x: e.x, f: e.face, seed: Math.random() * 99 }); this.shake = Math.max(this.shake, 9); if (e.gift === 'light') this.flashW = .22; if (e.gift === 'cut') this.focus = .35; break;
        case 'zone': this.setZone(e.zone); this.bind(this.b); this.black = 1.5; this.title(); break;
        case 'swing': this.swingT = 0; this.swingK = e.k; this.swingW = e.wind; break;
        case 'land': if (e.heavy) { if (e.n) this.crack(h.x + h.face * 1.05, .55); this.shake = Math.max(this.shake, 4); this.fx.push({ k: 'dust', t: 0, d: .4, x: h.x + h.face * 1.05, r: 1 }); } break;
        case 'cast': this.word('결정 파동', .5, .34, 24, '#7ff2ea', .9); break;
        case 'wave': this.fx.push({ k: 'wave', t: 0, d: .55, x: h.x, f: e.face }); this.shake = Math.max(this.shake, 8); break;
        case 'dodge': if (e.perfect) { this.flash = .75; this.focus = .4; this.word('간파', .5, .30, 40, '#eafffb', .8); this.fx.push({ k: 'ring', t: 0, d: .5, x: h.x }); } for (let i = 0; i < 5; i++) this.part(h.x, .05, -e.face * (60 + Math.random() * 120), -Math.random() * 60, .5, 'dust'); break;
        case 'hit': if (m) this.strike(m, e); break;
        case 'lunge': if (m && e.kind === 'orb') this.fx.push({ k: 'boom', t: 0, d: .2, x: m.ref.x + m.ref.face * .45, y: 1.0, r: .3, c: '#e8452c', seed: 3 }); break;
        case 'hurt': this.num('-' + e.n, h.x, 1.95, '#ff7a63', 22); this.combo = 0; this.shake = Math.max(this.shake, e.k === 'brute' || BOSS[e.k] ? 13 : 6); this.fx.push({ k: 'claw', t: 0, d: .26, x: h.x, y: 1.05, r: e.k === 'brute' ? .75 : .5, f: e.dir }); this.red2 = .35; break;
        case 'pop': this.fx.push({ k: 'boom', t: 0, d: .22, x: e.x, y: 1.0, r: .42, c: '#e8452c', seed: 5 }); break;
        case 'kill': if (m) { m.die = 0; this.burst(m, e); } break;
        case 'level': this.fx.push({ k: 'cut', t: 0, d: 1.7, lv: e.lv, prime: e.prime }); this.fx.push({ k: 'pillar', t: 0, d: 1.0 }); break;
        case 'down': this.word('쓰러졌다', .5, .36, 34, '#ff6a45', 2.0); break;
        case 'revive': this.bind(this.b); this.black = 1; this.combo = 0; break;
      }
    }
    setZone(z) { if (this.zone !== z) { this.zone = z; this.cracks = []; } }
    title() { const Z = ZONES[this.zone]; this.fx.push({ k: 'zone', t: 0, d: 2.4, a: Z.no, b: Z.name }); }
    crack(x, r, hot) { this.cracks.push({ x, r, t: 0, seed: Math.random() * 99, hot }); if (this.cracks.length > 9) this.cracks.shift(); }
    boom(e) { // 바닥 예고가 터지는 순간
      const big = e.kind === 'slam' || e.kind === 'splash'; this.shake = Math.max(this.shake, big ? 15 : 7); this.fx.push({ k: 'b_' + e.kind, t: 0, d: big ? .8 : .5, x: e.x, r: e.r, seed: Math.random() * 99 });
      if (e.kind !== 'splash') this.crack(e.x, big ? 1.2 : .5, e.kind !== 'slam'); const n = big ? 26 : 9; for (let i = 0; i < n; i++) this.part(e.x + (Math.random() - .5) * e.r * 1.6, .1, (Math.random() - .5) * 420, -Math.random() * (big ? 620 : 380), .8, e.kind === 'splash' ? 'drop' : e.kind === 'slam' ? 'rock' : 'spark'); if (big) for (let i = 0; i < 8; i++) this.part(e.x, .1, (i - 3.5) * 90, -30, .9, 'dust'); }
    strike(m, e) {
      this.combo++; this.comboT = 2.2; this.comboP = .16; if (e.crit || e.heavy) this.focus = Math.max(this.focus, e.crit ? .22 : .10);
      m.hit = 0; m.dir = e.dir; const x = m.ref.x - e.dir * .22, y = MID[m.k] * SIZE[m.k] + .1 - m.z;
      this.num(String(e.n), m.ref.x + (Math.random() - .5) * .3 - (e.crit ? .15 : 0), TOP[m.k] * SIZE[m.k] + .18 - m.z, e.crit ? '#ff8a3c' : e.kind === 'skill' ? '#8ff7ee' : '#ffffff', e.crit ? 34 : e.heavy ? 28 : 23, e.crit);
      const big = e.crit || e.heavy; this.fx.push({ k: 'boom', t: 0, d: big ? .30 : .18, x, y, r: big ? .60 : .38, c: e.crit ? '#ff6a2a' : '#2fc9c4', seed: Math.random() * 99 });
      for (let i = 0; i < (big ? 14 : 7); i++) this.part(x, y, e.dir * (Math.random() * .9 + .1) * 330, -Math.random() * 300 + 40, .45, i % 3 ? 'ink' : 'spark');
      if (e.crit) { this.hs = .08; this.shake = Math.max(this.shake, 8); this.fx.push({ k: 'sfx', t: 0, d: .55, x: x + e.dir * .45, y: y + .85, s: ['콰직!', '퍽!', '쾅!'][Math.floor(Math.random() * 3)], a: -.2 + Math.random() * .16 }); }
      else { this.hs = Math.max(this.hs, e.heavy ? .055 : .025); this.shake = Math.max(this.shake, e.heavy ? 5 : 1.6); }
    }
    burst(m, e) {
      const x = m.ref.x, y = MID[m.k] * SIZE[m.k] - m.z, n = m.k === 'brute' ? 26 : BOSS[m.k] ? 60 : 12;
      for (let i = 0; i < n; i++) this.part(x + (Math.random() - .5) * .7, y + (Math.random() - .5) * .7, (Math.random() - .5) * 140, -Math.random() * 120 - 20, 1.0, 'puff');
      const c = Math.min(16, Math.ceil(e.core / 2) + 1);
      for (let i = 0; i < c; i++) this.parts.push({ k: 'core', x: x * this.ppm, y: this.Y(y), vx: (Math.random() - .5) * 190, vy: -180 - Math.random() * 120, t: -i * .05, d: .85, r: 0 });
    }
    // 입자와 숫자는 세계 픽셀 좌표(x*ppm)로 두고 그릴 때 카메라만큼 옮겨요
    part(x, y, vx, vy, d, k) { if (this.parts.length < (this.low ? 60 : 170)) this.parts.push({ k, x: x * this.ppm, y: this.Y(y), vx, vy, t: 0, d: d * (.6 + Math.random() * .6), r: Math.random() * TAU, s: .5 + Math.random() }); }
    num(s, x, y, c, px, big) { this.nums.push({ s, x: x * this.ppm, y: this.Y(y), c, px, big, t: 0, d: big ? .95 : .75, vx: (Math.random() - .5) * 30 }); if (this.nums.length > 24) this.nums.shift(); }
    word(s, x, y, px, c, d) { this.fx.push({ k: 'word', t: 0, d, s, x, y, px, c }); }

    update(dt) { // 돌려주는 값은 규칙에 쓸 시간(타격 순간 잠깐 멈춤)
      const B = this.b, h = B.h; this.runT += dt * (B.D.speed / 2.5); this.swingT += dt; this.t += dt; this.flash = Math.max(0, this.flash - dt); this.focus = Math.max(0, this.focus - dt); this.flashW = Math.max(0, this.flashW - dt); if ((this.comboT -= dt) <= 0) this.combo = 0; this.comboP = Math.max(0, (this.comboP || 0) - dt); this.cracks.forEach(c => c.t += dt); this.cracks = this.cracks.filter(c => c.t < 3.2); this.weather(dt); this.red2 = Math.max(0, (this.red2 || 0) - dt);
      const want = B.phase === 'fight' ? h.x * .62 + (B.lo + B.hi) / 2 * .38 + h.face * .25 : h.x + .75; this.cam += (want - this.cam) * Math.min(1, dt * 4.5);
      const half = this.W / 2 / this.ppm - .45; if (h.x < this.cam - half) this.cam = h.x + half; if (h.x > this.cam + half) this.cam = h.x - half;
      if (h.act === 'dodge' || (h.act === 'atk' && h.combo === 2 && h.t < h.wind + .05)) this.trail.push({ x: h.x, t: 0, p: this.pose(), f: h.face }); this.trail.forEach(q => q.t += dt); this.trail = this.trail.filter(q => q.t < .24).slice(-9);
      if (B.sure > 0 && Math.random() < dt * 40) this.part(h.x + (Math.random() - .5) * .5, .3 + Math.random() * 1.4, -h.face * 40, -90, .5, 'ember');
      if (h.act === 'run' && Math.floor(this.runT * 13 / 4) !== this.stepN) { this.stepN = Math.floor(this.runT * 13 / 4); this.part(h.x - h.face * .15, .02, -h.face * 40, -20, .4, 'dust'); if (this.onStep) this.onStep(); }
      for (const m of this.mobs) { m.hit += dt; m.born += dt; if (m.die != null) m.die += dt; const f = Math.max(0, m.ref.hp / m.ref.max); m.show += (f - m.show) * Math.min(1, dt * 9); }
      this.mobs = this.mobs.filter(m => !(m.die > .75));
      for (const p of this.parts) { p.t += dt; if (p.t < 0) continue; if (p.k === 'core') p.vy += 520 * dt; else if (p.k === 'puff' || p.k === 'dust' || p.k === 'ember') { p.vx *= .95; p.vy *= .96; } else p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'ink' && p.y > this.gy + 14) { p.y = this.gy + 14; p.vx = p.vy = 0; } }
      this.parts = this.parts.filter(p => p.t < p.d); this.fx.forEach(f => f.t += dt); this.fx = this.fx.filter(f => f.t < f.d); this.nums.forEach(n => n.t += dt); this.nums = this.nums.filter(n => n.t < n.d);
      this.shake = Math.max(0, this.shake - dt * 42); this.black = Math.max(0, this.black - dt * 1.6);
    }
    stop(dt) { if (this.hs > 0) { this.hs -= dt; return dt * .06; } if (this.slowmo > 0) { this.slowmo -= dt; return dt * .28; } return dt; }
    weather(dt) { // 구역마다 움직이는 것: 지나가는 열차 불빛, 천장 물줄기와 물결, 번개와 불티
      const z = this.zone, P = this.ppm; this.wt = (this.wt || 0) + dt;
      if (z === 0) { if (this.train == null && this.wt > 9) { this.train = 0; this.wt = 0; if (this.onAir) this.onAir('train'); } if (this.train != null) { this.train += dt; this.shake = Math.max(this.shake, 2.2 * Math.sin(cl(this.train / 2.4) * Math.PI)); if (this.train > 2.4) { this.train = null; this.wt = Math.random() * 3; } } }
      if (z === 1) { for (const q of [-1.6, .5, 1.9]) if (Math.random() < dt * 26) { const x = Math.floor(this.cam / 4) * 4 + q + 2; this.part(x, 3.6, (Math.random() - .5) * 8, 260, .78, 'drip'); } if (Math.random() < dt * 5) this.air.push({ x: this.cam + (Math.random() - .5) * 5, z: (Math.random() - .3) * .8, t: 0 }); }
      if (z === 2) { if (this.wt > 7) { this.wt = Math.random() * 3; this.bolt = .5; if (this.onAir) this.onAir('thunder'); } this.bolt = Math.max(0, (this.bolt || 0) - dt); if (Math.random() < dt * 7) this.part(this.cam + (Math.random() - .5) * 5, Math.random() * .4, (Math.random() - .5) * 30, -40 - Math.random() * 40, 2.2, 'ember'); }
      this.air.forEach(a => a.t += dt); this.air = this.air.filter(a => a.t < .9);
    }

    draw() {
      if (!this.b || !this.W) return;
      const g = this.g, W = this.W, H = this.H, P = this.ppm, h = this.b.h, D = this.dpr;
      g.setTransform(D, 0, 0, D, 0, 0); g.imageSmoothingQuality = 'high';
      const sh = this.calm ? 0 : this.shake, sx = sh ? Math.sin(this.t * 91) * sh : 0, sy = sh ? Math.cos(this.t * 77) * sh * .6 : 0;
      g.fillStyle = '#0a1013'; g.fillRect(0, 0, W, H); g.save(); g.translate(sx, sy);
      this.back(); this.motesDraw(0);
      const f = this.flash; if (f > 0) { g.fillStyle = `rgba(6,40,46,${.55 * Math.min(1, f * 3)})`; g.fillRect(-20, -20, W + 40, H + 40); }
      const L = this.mobs.slice().sort((a, b) => a.z - b.z);
      if (L.length) { g.globalAlpha = .30; const c = L.reduce((a, m) => a + m.ref.x, 0) / L.length; g.drawImage(this.cold, this.X(c) - P * 1.3, this.gy - P * 1.75, P * 2.6, P * 2.1); g.globalAlpha = 1; }
      this.floor(); for (const m of L) this.danger(m); for (const z of this.b.haz) this.hazDraw(z);
      g.fillStyle = 'rgba(2,5,7,.55)'; g.beginPath(); g.ellipse(this.X(h.x), this.gy + 2, P * .40, P * .075, 0, 0, TAU); g.fill();
      for (const m of L) { const a = cl(m.born / .5) * (m.die != null ? 1 - m.die / .5 : 1); if (a <= 0 || m.ref.st === 'air') continue; g.globalAlpha = a; g.beginPath(); g.ellipse(this.X(m.ref.x), this.Y(0, m.z) + 1, P * (FOOT[m.k] || .6), P * .10, 0, 0, TAU); g.fill(); } g.globalAlpha = 1;
      let done = false; for (const m of L) { if (!done && m.z > .06) { this.heroDraw(); done = true; } this.mobDraw(m); }
      if (!done) this.heroDraw();
      for (const o of this.b.orbs) if (o.t >= 0) this.orbDraw(o);
      for (const q of this.fx) if (this['fx_' + q.k] && q.k !== 'word') this['fx_' + q.k](q, q.t / q.d);
      this.partsDraw(); this.front(); this.motesDraw(1); g.restore();
      for (const m of this.mobs) this.barDraw(m); if (this.focus > 0 && !this.calm) this.focusDraw(); this.numsDraw(); this.comboDraw();
      if (!this.vg || this.vgk !== W + 'x' + H) { this.vgk = W + 'x' + H; const r = g.createRadialGradient(W / 2, H * .58, Math.min(W, H) * .42, W / 2, H * .55, Math.hypot(W, H) * .60); r.addColorStop(0, 'rgba(4,8,11,0)'); r.addColorStop(1, 'rgba(4,8,11,.78)'); this.vg = r; }
      g.fillStyle = this.vg; g.fillRect(0, 0, W, H);
      if (this.red2 > 0) { const r = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.hypot(W, H) * .55); r.addColorStop(0, 'rgba(200,30,15,0)'); r.addColorStop(1, `rgba(200,30,15,${this.red2 * 1.3})`); g.fillStyle = r; g.fillRect(0, 0, W, H); }
      if (this.b.phase === 'walk' && h.act !== 'down') this.goDraw();
      if (h.act === 'down') { g.fillStyle = `rgba(4,7,9,${cl((h.t - 1.0) / 1.2)})`; g.fillRect(0, 0, W, H); }
      if (this.black) { g.fillStyle = `rgba(4,7,9,${this.black})`; g.fillRect(0, 0, W, H); }
      for (const q of this.fx) if (q.k === 'word') this.fx_word(q, q.t / q.d);
      if (this.flashW > 0) { g.fillStyle = `rgba(255,255,255,${(this.calm ? .25 : .85) * Math.min(1, this.flashW * 2.4)})`; g.fillRect(0, 0, W, H); }
      this.bossBar();
      for (const q of this.fx) if (q.k === 'intro') this.introDraw(q); else if (q.k === 'zone') this.zoneDraw(q);
      for (const q of this.fx) if (q.k === 'cut') this.cut(q);
    }
    goDraw() { const g = this.g, x = this.W - 34 + Math.sin(this.t * 6) * 5, y = this.gy - this.ppm * 1.0; g.globalAlpha = .55 + .4 * Math.sin(this.t * 6); g.fillStyle = '#f2702a'; for (let i = 0; i < 2; i++) { const o = x - i * 17; g.beginPath(); g.moveTo(o - 8, y - 17); g.lineTo(o + 10, y); g.lineTo(o - 8, y + 17); g.lineTo(o - 1, y); g.fill(); } g.globalAlpha = 1; }
    danger(m) { // 공격 예고: 바닥의 붉은 범위가 차오르면 맞아요
      const r = m.ref; if (r.st !== 'tell' || m.die != null) return; const g = this.g, P = this.ppm, u = cl(r.t / r.dur), M = this.meta.reach[m.k] || {};
      if (r.kind === 'flash') { g.globalAlpha = .25 + .5 * u; g.strokeStyle = '#ffd27a'; g.lineWidth = 3 + 5 * u; g.beginPath(); g.arc(this.X(r.x), this.gy - P * 1.6, P * mix(3.4, .25, u), 0, TAU); g.stroke(); g.globalAlpha = 1; return; } if (r.kind === 'cols' || r.kind === 'leap') return; if (r.kind === 'orb' || r.kind === 'fan') { const x = this.X(r.x + r.face * .4), w = r.face * P * 3.6; g.globalAlpha = .16 + .3 * u; const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(255,60,30,.9)'); q.addColorStop(1, 'rgba(255,60,30,0)'); g.fillStyle = q; g.fillRect(Math.min(x, x + w), this.gy - P * .06, Math.abs(w), P * .12); g.globalAlpha = 1; return; }
      const a = r.x - r.face * .3, len = r.kind === 'rush' ? 3.4 : (M.r || 1.4), x0 = this.X(a), x1 = this.X(a + r.face * len), cx = (x0 + x1) / 2, rx = Math.abs(x1 - x0) / 2, y = this.Y(0, m.z) + 2;
      g.fillStyle = 'rgba(232,50,28,.26)'; g.beginPath(); g.ellipse(cx, y, rx, P * .15, 0, 0, TAU); g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,110,80,.85)'; g.stroke();
      g.save(); g.clip(); g.fillStyle = 'rgba(255,70,40,.62)'; const w = (x1 - x0) * u; g.fillRect(Math.min(x0, x0 + w), y - P * .2, Math.abs(w), P * .4); g.restore();
    }
    hazDraw(z) { if (z.t < 0) return; const g = this.g, P = this.ppm, u = cl(z.t / z.dur), x = this.X(z.x), y = this.gy + 2, r = z.r * P; g.fillStyle = 'rgba(232,50,28,.26)'; g.beginPath(); g.ellipse(x, y, r, r * .24, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,110,80,.9)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(255,70,40,.62)'; g.beginPath(); g.ellipse(x, y, r * u, r * .24 * u, 0, 0, TAU); g.fill();
      if (z.kind === 'slam' || z.kind === 'splash') { if (u > .8) { g.globalAlpha = .6; g.fillStyle = '#05080a'; const h = P * 4 * (1 - (u - .8) / .2); g.beginPath(); g.ellipse(x, y - h - P * .8, r * .7, P * .9, 0, 0, TAU); g.fill(); g.globalAlpha = 1; } } else { const c = z.kind === 'bolt' ? '#7fe9ff' : '#ffd27a'; g.globalAlpha = .10 + .22 * u; g.fillStyle = c; g.fillRect(x - r * .28 * u, 0, r * .56 * u + 1, y); g.globalAlpha = 1; } }
    orbDraw(o) { if (o.web) return this.webOrb(o); if (o.lamp) return this.lampOrb(o); const g = this.g, P = this.ppm, x = this.X(o.x), y = this.Y(1.0 + Math.sin(o.t * 7) * .05), r = P * .30; g.globalCompositeOperation = 'lighter'; g.drawImage(this.red, x - r * 2, y - r * 2, r * 4, r * 4); for (let i = 1; i < 5; i++) { g.globalAlpha = .5 - i * .1; g.drawImage(this.red, x - Math.sign(o.vx) * i * P * .13 - r, y - r, r * 2, r * 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#12060a'; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + o.t * 5, q = r * (i % 2 ? .62 : .42); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); g.fillStyle = '#ff7a4a'; g.beginPath(); g.arc(x, y, r * .2, 0, TAU); g.fill(); }
    loop(im, off, y, w, hh) { if (!im) return; off = ((off % w) + w) % w; for (let x = -off; x < this.W; x += w) this.g.drawImage(im, x, y, w + .6, hh); }
    back() {
      const Z = ZONES[this.zone], far = this.img[this.zone ? 'far' + (this.zone + 1) : 'far'] || this.img.far, near = this.img[this.zone ? 'near' + (this.zone + 1) : 'near'] || this.img.near;
      const g = this.g, P = this.ppm, M = this.meta.bg[this.zone], fw = M.far.m * M.far.kx * P, fh = (M.far.y1 - M.far.y0) * P, fo = this.cam * P * (this.zone === 2 ? .76 : .62) + fw * .32 - this.W / 2, fy = this.gy - M.far.y1 * P;
      if (fy > 0) { g.fillStyle = '#070b0d'; g.fillRect(-20, -20, this.W + 40, fy + 22); }
      this.loop(far, fo, fy, fw, fh);
      if (fy > 0) { const q = g.createLinearGradient(0, fy, 0, fy + P * .9); q.addColorStop(0, '#070b0d'); q.addColorStop(1, 'rgba(7,11,13,0)'); this.topFade = [q, fy]; } else this.topFade = null;
      g.globalCompositeOperation = 'lighter'; const t = this.t;       // 살아 있는 불빛
      const lit = { pulse: .25 + .75 * (Math.sin(t * 2.1) * .5 + .5), buzz: (Math.sin(t * 13) + Math.sin(t * 7.3) + Math.sin(t * 1.7) > 1.1) ? .3 : 1, slow: .75 + .25 * Math.sin(t * 1.3), flick: Math.sin(t * 23) + Math.sin(t * 9.1) > .9 ? .15 : .9, sway: .8 + .2 * Math.sin(t * 5.3) * Math.sin(t * 2.2) };
      for (const [mx, my, sz, c, how, al] of Z.spots) { let x = mx * M.far.kx * P - fo; if (how === 'sway') x += Math.sin(t * 1.1 + mx) * P * .05; x = ((x % fw) + fw) % fw; for (const q of [x, x - fw]) if (q > -sz * P && q < this.W + sz * P) { g.globalAlpha = al * lit[how]; g.drawImage(this[c], q - sz * P / 2, this.gy - my * P - sz * P / 2, sz * P, sz * P); } }
      if (this.train != null) { const u = this.train / 2.4, x = mix(this.W * 1.9, -this.W * 1.6, u), y = this.gy - P * 1.25; for (let i = 0; i < 9; i++) { g.globalAlpha = .5; g.drawImage(i % 4 ? this.warm : this.cold, x + i * P * .72 - P * .6, y - P * .7, P * 1.4, P * 1.4); g.globalAlpha = .55; g.fillStyle = i % 4 ? '#ffc98a' : '#d9f2ff'; g.fillRect(x + i * P * .72 - P * .2, y - P * .13, P * .42, P * .24); } }
      if (this.bolt > 0) { g.globalAlpha = (this.bolt > .38 || (this.bolt < .26 && this.bolt > .16)) ? .34 : .10; g.fillStyle = '#bcd8ff'; g.fillRect(-20, -20, this.W + 40, this.H + 40); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.fillStyle = Z.shade; g.fillRect(-20, -20, this.W + 40, this.H + 40);   // 인물이 앞으로 나오게 뒤를 한 톤 어둡게
      const nw = M.near.m * P, nh = (M.near.y1 - M.near.y0) * P, ny = this.gy - M.near.y1 * P; this.loop(near, this.cam * P + nw * .335 - this.W / 2, ny, nw, nh);
      if (this.topFade) { g.fillStyle = this.topFade[0]; g.fillRect(-20, this.topFade[1] - 1, this.W + 40, P * .9 + 1); }
      if (ny + nh < this.H + 10) { g.fillStyle = '#0b1114'; g.fillRect(-20, ny + nh - 1, this.W + 40, this.H - ny - nh + 30); }
      if (!this.low) { g.globalAlpha = .16; for (let i = 0; i < 4; i++) { const w = P * 4.2, x = ((i * .31 + t * .011 * (i % 2 ? 1 : -1) - this.cam * .06) % 1 + 1) % 1; g.drawImage(this.cold, x * (this.W + w) - w, this.gy - P * (.55 + .1 * i), w, P * 1.0); } g.globalAlpha = 1; }
    }
    floor() { // 바닥의 금, 물결
      const g = this.g, P = this.ppm;
      for (const c of this.cracks) { const a = cl((3.2 - c.t) / 1.2), k = out(c.t / .12), n = 9; g.save(); g.translate(this.X(c.x), this.gy + 3); g.scale(1, .26); g.globalAlpha = a; g.lineJoin = 'miter'; for (let pass = c.hot && c.t < 1.2 ? 0 : 1; pass < 2; pass++) { g.strokeStyle = pass ? 'rgba(4,7,9,.95)' : `rgba(255,170,90,${1 - c.t / 1.2})`; for (let i = 0; i < n; i++) { const an = i / n * TAU + Math.sin(c.seed + i * 3) * .3, L = c.r * P * (.55 + .45 * Math.abs(Math.sin(c.seed * 3 + i * 5))) * k; g.lineWidth = pass ? 3.5 : 9; g.beginPath(); g.moveTo(0, 0); let x = 0, y = 0; for (let j = 1; j <= 4; j++) { const w = an + Math.sin(c.seed + i * 7 + j * 4) * .55; x += Math.cos(w) * L / 4; y += Math.sin(w) * L / 4; g.lineTo(x, y); } g.stroke(); } } g.restore(); } g.globalAlpha = 1;
      for (const a of this.air) { g.globalAlpha = .5 * (1 - a.t / .9); g.strokeStyle = '#a9dcf5'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(this.X(a.x), this.gy + P * (.25 + a.z * .5), P * .36 * out(a.t / .9), P * .09 * out(a.t / .9), 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
    front() { const f = this.img.fg; if (!f) return; const hh = this.H * 1.04, w = hh * f.width / f.height; this.loop(f, this.cam * this.ppm * 1.55 + w * .5, -this.H * .02, w, hh); }
    motesDraw(front) { const g = this.g; g.fillStyle = ZONES[this.zone].mote; for (const m of this.motes) { if ((m.d > .9) !== !!front) continue; const x = (((m.x - this.cam * .12 * m.d + Math.sin(this.t * .3 + m.p) * .03) % 1) + 1) % 1, y = (((m.y - this.t * .012 * m.s) % 1) + 1) % 1; g.globalAlpha = (.25 + .3 * Math.sin(this.t * m.s + m.p)) * (front ? .8 : .6); if (g.globalAlpha > .02) g.fillRect(x * this.W, y * this.H, 1.2 + m.d, 1.2 + m.d); } g.globalAlpha = 1; }

    /* 주인공: idle 12칸 + 자세 3칸(예비, 치켜들기, 내려치기) + 달리기 8칸 */
    pose() {
      const h = this.b.h, I = this.meta.hero.idle; let f = Math.floor(this.t * 6) % I, s = 'hero';
      if (h.act === 'run') { s = 'run'; f = Math.floor(this.runT * 13) % 8; } else if (h.act === 'dodge') { s = 'run'; f = h.t < h.dur * .7 ? 0 : 7; }
      else if (h.act === 'atk') { const w = h.t < h.wind * .8; f = h.combo === 1 ? (w ? I + 2 : h.t < h.dur * .9 ? I + 1 : I) : h.combo === 2 ? (w ? I + 1 : I + 2) : (w ? I : I + 2); }
      else if (h.act === 'cast') f = h.t < h.wind ? I + 1 : I + 2; else if (h.act === 'hurt') f = I;
      return { s, f };
    }
    heroPut(src, p, x, face, a, rot, sq) { const g = this.g, M = this.meta[p.s], s = this.ppm / M.ppm; g.globalAlpha = a; g.save(); g.translate(x, this.gy + 4); if (rot) g.rotate(rot); g.scale(-face * s * (2 - (sq || 1)), s * (sq || 1)); g.drawImage(src, (p.f % M.cols) * M.w, Math.floor(p.f / M.cols) * M.h, M.w, M.h, -M.ax, -M.ay, M.w, M.h); g.restore(); g.globalAlpha = 1; }
    heroDraw() {
      const g = this.g, h = this.b.h, P = this.ppm, p = this.pose(), im = this.img[p.s]; let x = this.X(h.x), rot = 0, sq = 1;
      if (h.act === 'hurt') { rot = -h.face * .16 * (1 - h.t / h.dur); } if (h.act === 'dodge') rot = h.face * .20; if (h.act === 'down') rot = -h.face * io(h.t / .5) * 1.2; if (h.act === 'atk' && h.combo === 2 && h.t >= h.wind) sq = 1 - .06 * (1 - cl((h.t - h.wind) / .15));
      for (const q of this.trail) this.heroPut(this.ghost[q.p.s], q.p, this.X(q.x), q.f, .34 * (1 - q.t / .24), h.act === 'dodge' ? rot : 0);
      g.globalCompositeOperation = 'lighter'; const c = h.act === 'cast' && !h.done ? 1 + 2.4 * cl(h.t / h.wind) : this.b.sure > 0 ? 1.9 : 1; g.globalAlpha = Math.min(.75, .28 * c); const gr = P * 1.5 * Math.min(1.7, c); g.drawImage(this.teal, x - h.face * P * .12 - gr / 2, this.gy - P * 1.35 - gr / 2, gr, gr); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      const blink = h.inv > 0 && h.act !== 'dodge' && h.act !== 'cast' && h.act !== 'hurt' && Math.floor(this.t * 16) % 2; const fade = h.act === 'down' ? 1 - cl((h.t - .9) / 1) : blink ? .45 : 1;
      this.heroPut(im, p, x, h.face, fade, rot, sq); if (h.act === 'hurt' && h.t < .1) this.heroPut(this.white[p.s], p, x, h.face, .8, rot);
      if (h.act === 'atk' && h.t >= h.wind * .75) this.arc(x, h.face, h.combo, (h.t - h.wind * .75) / (h.combo === 2 ? .26 : .19));
    }
    arc(x, face, k, u) { // 콤보마다 궤적이 달라요: 내려베기, 올려베기, 큰 내려찍기
      if (u >= 1) return; const g = this.g, P = this.ppm, N = 22, big = k === 2, R = P * (big ? 1.32 : 1.12), up = k === 1; g.save(); g.translate(x + face * P * .22, this.gy - P * (up ? .92 : 1.0)); g.scale(face, up ? -1 : 1);
      const a0 = (big ? -2.3 : -1.5) + 1.3 * inn(u), a1 = mix(big ? -1.2 : -.8, big ? 1.0 : .75, out(u * 1.8));
      const shape = (r, th) => { g.beginPath(); for (let i = 0; i <= N; i++) { const a = mix(a0, a1, i / N); g.lineTo(Math.cos(a) * r * 1.06, Math.sin(a) * r); } for (let i = N; i >= 0; i--) { const q = i / N, a = mix(a0, a1, q), z = r - th * Math.pow(Math.sin(Math.PI * Math.pow(q, 1.6)), .8); g.lineTo(Math.cos(a) * z * 1.06, Math.sin(a) * z); } g.closePath(); g.fill(); };
      const hot = this.b.sure > 0; g.globalAlpha = (1 - inn(u)) * .55; g.fillStyle = hot ? '#f2702a' : '#35cfc9'; shape(R, P * (big ? .56 : .34)); g.globalAlpha = 1 - inn(u); g.fillStyle = hot ? '#ffd2b0' : '#b9fbf5'; shape(R, P * (big ? .25 : .15)); g.fillStyle = '#ffffff'; shape(R, P * .07); g.restore(); g.globalAlpha = 1;
    }
    fx_b_slam(f, u) { const g = this.g, P = this.ppm, x = this.X(f.x), y = this.gy, r = f.r * P * (.5 + 1.3 * out(u)); g.globalAlpha = (1 - u) * .8; g.strokeStyle = '#ffd9c4'; g.lineWidth = 8 * (1 - u) + 1; g.beginPath(); g.ellipse(x, y, r, r * .24, 0, 0, TAU); g.stroke(); g.fillStyle = '#1b2428'; for (let i = 0; i < 11; i++) { const a = (i - 5) * .24, h = P * (1.0 + .9 * Math.abs(Math.sin(f.seed + i * 7))) * Math.sin(Math.min(1, u * 1.5) * Math.PI) , bx = x + a * P * 1.9; g.beginPath(); g.moveTo(bx - P * .10, y + 4); g.lineTo(bx + a * P * .7, y - h); g.lineTo(bx + P * .10, y + 4); g.fill(); } g.globalAlpha = 1; }
    fx_b_splash(f, u) { const g = this.g, P = this.ppm, x = this.X(f.x), y = this.gy; for (let i = 0; i < 13; i++) { const a = (i - 6) * .16, h = P * (1.5 + 1.3 * Math.abs(Math.sin(f.seed + i * 5))) * Math.sin(Math.min(1, u * 1.25) * Math.PI), bx = x + a * P * 1.7; g.globalAlpha = .75 * (1 - u); g.fillStyle = i % 3 ? '#2d8fa6' : '#c9f4ff'; g.beginPath(); g.moveTo(bx - P * .13, y + 6); g.quadraticCurveTo(bx + a * P * .3, y - h * .5, bx + a * P * 1.1, y - h); g.quadraticCurveTo(bx + a * P * .5 + P * .07, y - h * .4, bx + P * .13, y + 6); g.fill(); } g.globalAlpha = 1; }
    fx_b_bolt(f, u) { const g = this.g, P = this.ppm, x = this.X(f.x), y = this.gy; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - u; g.drawImage(this.teal, x - P * .9, y - P * .8, P * 1.8, P * 1.3); for (let p = 0; p < 2; p++) { g.strokeStyle = p ? '#ffffff' : '#43c9ff'; g.lineWidth = (p ? 3 : 10) * (1 - u); g.beginPath(); let px = x + Math.sin(f.seed) * P * .4; g.moveTo(px, -10); for (let i = 1; i <= 9; i++) { const k = i / 9; px = mix(px, x, .35) + Math.sin(f.seed * 9 + i * 13 + Math.floor(u * 6) * 5) * P * .22 * (1 - k); g.lineTo(i === 9 ? x : px, y * k); } g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    fx_b_pillar(f, u) { const g = this.g, P = this.ppm, x = this.X(f.x), w = f.r * P * Math.sin(Math.PI * Math.pow(u, .45)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .9; g.drawImage(this.warm, x - w * 1.6, -this.H * .3, w * 3.2, this.gy + this.H * .5); g.globalAlpha = 1 - u; g.fillStyle = '#fff1cf'; g.fillRect(x - w * .35, 0, w * .7, this.gy + 3); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    fx_g_web(f, u) { const g = this.g, P = this.ppm, x = this.X(f.x) + f.f * P * 2.1, y = this.gy - P * .8, R = P * 2.3 * out(u * 3), a = 1 - inn(u); g.save(); g.translate(x, y); g.scale(1, .62); g.strokeStyle = '#eef6f6'; g.globalAlpha = a; g.lineWidth = 2.2; const n = 14; g.beginPath(); for (let i = 0; i < n; i++) { const q = i / n * TAU + f.seed; g.moveTo(0, 0); g.lineTo(Math.cos(q) * R, Math.sin(q) * R); } g.stroke(); g.lineWidth = 1.3; for (let k = 1; k < 6; k++) { g.beginPath(); for (let i = 0; i <= n; i++) { const q = i / n * TAU + f.seed, r = R * k / 6 * (.94 + .08 * Math.sin(i * 7 + k)), q2 = q - TAU / n / 2, rm = r * .88; if (i) g.quadraticCurveTo(Math.cos(q2) * rm, Math.sin(q2) * rm, Math.cos(q) * r, Math.sin(q) * r); else g.moveTo(Math.cos(q) * r, Math.sin(q) * r); } g.stroke(); } g.restore(); g.globalAlpha = 1; }
    fx_g_cut(f, u) { const g = this.g, P = this.ppm, x0 = this.X(f.x - f.f * .6), x1 = this.X(f.x + f.f * 4.4), y = this.gy - P * .95, k = out(u * 3), xe = mix(x0, x1, k), th = P * .62 * Math.pow(1 - u, 1.4); for (const [c, w, a] of [['#1b6fae', 1.5, .5], ['#6cc9ff', 1, .8], ['#ffffff', .34, 1]]) { g.globalAlpha = a * (1 - inn(u)); g.fillStyle = c; g.beginPath(); g.moveTo(x0, y + P * .3); g.quadraticCurveTo((x0 + xe) / 2, y - th * w, xe, y - P * .25); g.quadraticCurveTo((x0 + xe) / 2, y + th * w * .8, x0, y + P * .3); g.fill(); } g.fillStyle = '#c9efff'; for (let i = 0; i < 22; i++) { const q = (i * 37 % 22) / 22; if (q > k) continue; const xx = mix(x0, x1, q), v = Math.max(0, u - q / 3), yy = y - P * (.9 * Math.abs(Math.sin(i * 5 + f.seed))) * Math.sin(Math.min(1, v * 2.2) * Math.PI) + P * v * .7; g.globalAlpha = .8 * (1 - u); g.beginPath(); g.ellipse(xx, yy, 2 + i % 3, 4 + i % 4, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    fx_g_light(f, u) { const g = this.g, P = this.ppm, x = this.X(f.x), y = this.gy - P * 1.2; g.globalCompositeOperation = 'lighter'; g.save(); g.translate(x, y); g.rotate(f.seed + u * .4); const gr = c => { const q = g.createRadialGradient(0, 0, 0, 0, 0, P * 4.4); q.addColorStop(0, '#fff'); q.addColorStop(.35, c); q.addColorStop(1, 'rgba(255,200,110,0)'); return q; }, G1 = gr('#ffd27a'), G2 = gr('#fff3d0'); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = P * (2.4 + 2.4 * Math.abs(Math.sin(i * 7))) * out(u * 2), w = .05 + .05 * (i % 3); g.globalAlpha = .8 * (1 - u); g.fillStyle = i % 2 ? G1 : G2; const m = r * .28; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w * 1.6) * m, Math.sin(a - w * 1.6) * m); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a + w * 1.6) * m, Math.sin(a + w * 1.6) * m); g.fill(); } g.restore(); g.globalAlpha = 1 - u; g.drawImage(this.warm, x - P * 2.4, y - P * 2.4, P * 4.8, P * 4.8); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    focusDraw() { // 웹툰 집중선
      const g = this.g, W = this.W, H = this.H, cx = this.X(this.b.h.x + this.b.h.face * .7), cy = this.gy - this.ppm, a = Math.min(1, this.focus * 5), k = Math.floor(this.t * 14); g.fillStyle = '#e9fbf9'; g.globalAlpha = .62 * a; const R = Math.hypot(W, H); g.beginPath(); for (let i = 0; i < 46; i++) { const r = Math.abs(Math.sin(i * 12.9 + k * 7.7)), an = i / 46 * TAU + r * .1, w = .006 + .017 * r, s = Math.min(W, H) * (.42 + .22 * Math.abs(Math.sin(i * 4.1 + k))); g.moveTo(cx + Math.cos(an) * s, cy + Math.sin(an) * s); g.lineTo(cx + Math.cos(an - w) * R, cy + Math.sin(an - w) * R); g.lineTo(cx + Math.cos(an + w) * R, cy + Math.sin(an + w) * R); } g.fill(); g.globalAlpha = 1; }
    comboDraw() { if (this.combo < 4) return; const g = this.g, n = this.combo, hot = n >= 30 ? '#ff5a36' : n >= 15 ? '#ff9a3c' : '#8ff7ee', s = 1 + (this.comboP || 0) * 2.2, x = this.W - 14, y = this.H * .30; g.globalAlpha = cl(this.comboT / .5); g.textAlign = 'right'; g.lineJoin = 'round'; g.save(); g.translate(x, y); g.transform(1, 0, -.14, 1, 0, 0); g.scale(s, s); g.font = `${n >= 15 ? 46 : 38}px ${DISP}`; g.lineWidth = 7; g.strokeStyle = '#080d10'; g.strokeText(n, 0, 0); g.fillStyle = hot; g.fillText(n, 0, 0); g.font = `17px ${DISP}`; g.lineWidth = 5; g.strokeText('연타', 0, 21); g.fillStyle = '#fff'; g.fillText('연타', 0, 21); g.restore(); g.globalAlpha = 1; }
    bossBar() { const m = this.b.boss; if (!m || this.cine > 0) return; const v = this.mobs.find(q => q.id === m.id), g = this.g, w = Math.min(this.W - 40, 420), x = (this.W - w) / 2, y = this.H - 26, k = cl(m.hp / m.max); g.textAlign = 'left'; g.font = `18px ${DISP}`; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#080d10'; g.strokeText(BOSS[m.k][0], x, y - 8); g.fillStyle = '#fff'; g.fillText(BOSS[m.k][0], x, y - 8); g.fillStyle = 'rgba(4,8,10,.9)'; g.fillRect(x - 2, y - 2, w + 4, 13); g.fillStyle = '#7a261b'; g.fillRect(x, y, w * (v ? v.show : k), 9); g.fillStyle = k < .5 ? '#ff7a2a' : '#f4543a'; g.fillRect(x, y, w * k, 9); g.fillStyle = '#0a1013'; g.fillRect(x + w * .5 - 1, y, 2, 9); }
    introDraw(f) { // 보스 등장 컷
      const g = this.g, W = this.W, H = this.H, u = f.t, e = out(u / .28), o = u > f.d - .3 ? inn((u - f.d + .3) / .3) : 0, k = 'mob_' + f.boss, M = this.meta[k], im = this.img[k], col = ZONES[this.zone].cut, bh = H * .09 * Math.min(e, 1 - o); g.fillStyle = '#030506'; g.fillRect(0, 0, W, bh); g.fillRect(0, H - bh, W, bh); if (!im) return;
      const hh = H * .46, y = H * .27, sl = 34; g.save(); g.translate((1 - e) * W - o * W, 0); g.fillStyle = col; g.beginPath(); g.moveTo(-40, y - 7); g.lineTo(W + 40, y - sl - 7); g.lineTo(W + 40, y + hh - sl + 7); g.lineTo(-40, y + hh + 7); g.fill(); g.beginPath(); g.moveTo(-40, y); g.lineTo(W + 40, y - sl); g.lineTo(W + 40, y + hh - sl); g.lineTo(-40, y + hh); g.closePath(); g.fillStyle = '#0b1216'; g.fill(); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5; g.drawImage(this[['teal', 'pink', 'warm'][this.zone]], W * .1, y - hh * .3, W * 1.1, hh * 1.7); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(255,255,255,.10)'; for (let i = 0; i < 18; i++) { const l = W * .6, yy = y + hh * ((i * 61 % 100) / 100), x = ((i * 173 - u * 1300) % (W + l) + W + l) % (W + l) - l; g.fillRect(x, yy, l, 1 + i % 3); }
      const z = hh * 1.32 / M.h * (1 + u * .03), fr = u < .9 ? 0 : 9, w = M.w * z; g.drawImage(im, (fr % M.cols) * M.w, Math.floor(fr / M.cols) * M.h, M.w, M.h, W * .60 - w * .5 - u * 8, y - hh * .10, w, M.h * z); g.restore();
      g.save(); g.translate((1 - e) * -W + o * W, 0); g.textAlign = 'left'; g.lineJoin = 'round'; const px = Math.min(58, W * .145), ty = y + hh + 8; g.translate(ty * .1 - 6, 0); g.transform(1, 0, -.1, 1, 0, 0); g.font = `${px}px ${DISP}`; g.lineWidth = 11; g.strokeStyle = '#05080a'; g.strokeText(BOSS[f.boss][0], 34, ty); g.fillStyle = '#fff'; g.fillText(BOSS[f.boss][0], 34, ty); g.font = `17px ${DISP}`; g.lineWidth = 6; g.strokeText(BOSS[f.boss][1], 34, ty - px - 4); g.fillStyle = col; g.fillText(BOSS[f.boss][1], 34, ty - px - 4); g.restore(); }
    zoneDraw(f) { const g = this.g, u = f.t, a = u < .3 ? u / .3 : u > 1.9 ? 1 - (u - 1.9) / .5 : 1, x = this.W / 2, y = this.H * .42, w = this.W * .42 * out(u / .7); g.globalAlpha = a; g.fillStyle = 'rgba(4,8,10,.72)'; g.fillRect(0, y - 62, this.W, 92); g.fillStyle = ZONES[this.zone].cut; g.fillRect(x - w, y - 64, w * 2, 3); g.fillRect(x - w, y + 29, w * 2, 3); g.textAlign = 'center'; g.font = `19px ${DISP}`; g.fillText(f.a, x, y - 32); g.font = `${Math.min(44, this.W * .115)}px ${DISP}`; g.fillStyle = '#fff'; g.fillText(f.b, x, y + 14); g.globalAlpha = 1; }
    fx_dust(f, u) { const g = this.g, P = this.ppm, x = this.X(f.x), y = this.gy; g.globalAlpha = .5 * (1 - u); g.strokeStyle = '#c9dcdc'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { const a = Math.PI + (i + .5) / 7 * Math.PI, r0 = P * (.15 + .3 * out(u)), r1 = r0 + P * .28 * (1 - u); g.beginPath(); g.moveTo(x + Math.cos(a) * r0 * 1.5, y + Math.sin(a) * r0 * .5); g.lineTo(x + Math.cos(a) * r1 * 1.5, y + Math.sin(a) * r1 * .5); g.stroke(); } g.globalAlpha = 1; }
    fx_ring(f, u) { const g = this.g, P = this.ppm; g.globalAlpha = 1 - u; g.strokeStyle = f.c || '#d8fffb'; g.lineWidth = 5 * (1 - u) + 1; g.beginPath(); g.arc(this.X(f.x), this.gy - P * .9, P * (.3 + 1.5 * out(u)), 0, TAU); g.stroke(); g.globalAlpha = 1; }
    fx_wave(f, u) { // 결정 파동: 바닥에서 솟는 결정
      const g = this.g, P = this.ppm; g.save(); g.translate(this.X(f.x) + f.f * P * .55, 0); g.scale(f.f, 1); const x0 = 0; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8 * (1 - u); g.drawImage(this.teal, x0 - P * .5, this.gy - P * 1.1, P * 4.2, P * 1.9); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 13; i++) { const k = cl((u - i * .028) / .16), f = 1 - cl((u - .55 - i * .012) / .3); if (k <= 0 || f <= 0) continue; const r = (i * 47 % 100) / 100, hh = P * (.42 + .62 * r) * out(k) * f, w = P * (.075 + .05 * r), x = x0 + i * P * .215, y = this.gy + P * (.10 * ((i * 31 % 7) / 7 - .4)), le = P * (.10 + .12 * r) * out(k);
        const G = (c0, c1) => { const q = g.createLinearGradient(0, y - hh, 0, y); q.addColorStop(0, c0); q.addColorStop(1, c1); return q; };
        g.globalAlpha = .55 + .45 * f; g.fillStyle = G('#1f9a9f', '#0b3a44'); g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w * .8 + le * .5, y - hh * .7); g.lineTo(x + le, y - hh); g.lineTo(x + w * .2, y + 3); g.fill();
        g.fillStyle = G('#5fe6df', '#12606a'); g.beginPath(); g.moveTo(x + w * .2, y + 3); g.lineTo(x + w * .1 + le * .6, y - hh * .62); g.lineTo(x + le, y - hh); g.lineTo(x + w * .95 + le * .5, y - hh * .6); g.lineTo(x + w, y); g.fill();
        g.fillStyle = '#d8fffb'; g.beginPath(); g.moveTo(x + w * .1 + le * .6, y - hh * .62); g.lineTo(x + le, y - hh); g.lineTo(x - w * .8 + le * .5, y - hh * .7); g.fill(); }
      g.globalAlpha = 1; g.restore();
    }

    /* 잔영 */
    webOrb(o) { const g = this.g, P = this.ppm, x = this.X(o.x), y = this.Y(1.0 + Math.sin(o.t * 5) * .04), r = P * .26; g.save(); g.translate(x, y); g.rotate(o.t * 6); g.strokeStyle = '#eef4f4'; g.fillStyle = 'rgba(214,226,228,.35)'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35); } for (const k of [.4, .7]) for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU; i ? g.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k) : g.moveTo(r * k, 0); } g.stroke(); g.restore(); g.globalAlpha = .4; g.strokeStyle = '#eef4f4'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.sign(o.vx) * P * .9, y - 5); g.moveTo(x, y); g.lineTo(x - Math.sign(o.vx) * P * .7, y + 8); g.stroke(); g.globalAlpha = 1; }
    lampOrb(o) { const g = this.g, P = this.ppm, x = this.X(o.x), y = this.Y(1.0 + Math.sin(o.t * 6) * .08), r = P * .24; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { g.globalAlpha = .85 - i * .17; const q = r * (2.6 - i * .35); g.drawImage(this.warm, x - Math.sign(o.vx) * i * P * .15 - q, y - q, q * 2, q * 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffb347'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = r * (.62 + .22 * Math.sin(i * 5 + o.t * 22)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); g.fillStyle = '#fff6da'; g.beginPath(); g.arc(x, y, r * .36, 0, TAU); g.fill(); }
    mobDraw(m) { // 원본은 왼쪽을 봐요. 오른쪽을 볼 때만 뒤집어요
      const g = this.g, r = m.ref; if (r.face > 0) { g.save(); const cx = this.X(r.x); g.translate(cx * 2, 0); g.scale(-1, 1); this.mobPut(m); g.restore(); } else this.mobPut(m); }
    mobPut(m) {
      if (!this.has(m.k)) return; if (m.ref.st === 'air' && m.die == null) return this.airPut(m);
      const g = this.g, r = m.ref, M = this.meta['mob_' + m.k], P = this.ppm, s = P * SIZE[m.k] / M.ppm, im = this.img['mob_' + m.k];
      let f, dx = 0, a = 1, sc = 1, sq = 1; const b = r.st === 'spawn' ? out(r.t / r.dur) : 1, u = r.t / r.dur;
      if (m.die == null && r.st === 'tell') { f = u < .35 ? 8 : 9; dx = .10 * out(u); if (u > .7) dx += Math.sin(this.t * 60) * .012; } else if (m.die == null && r.st === 'strike') f = r.kind === 'rush' ? 11 : u < .35 ? 10 : 11; else if (m.die == null && r.st === 'rec') f = r.t < .25 ? 11 : r.t < .5 ? 12 : Math.floor(this.t * 5 + m.ph * 8) % 8;
      else f = Math.floor((this.t * (m.k === 'spider' || m.k === 'nurse' ? 1.6 : m.k === 'moth' ? 2.2 : m.k === 'queen' ? 1.1 : .75) + m.ph) * 8) % 8;
      dx += (1 - b) * .7; if (m.hit < .16) { const k = 1 - m.hit / .16; sq = 1 - .07 * k; } if (r.st === 'stun') dx += Math.sin(this.t * 40) * .015;
      const x = this.X(r.x + dx), y = this.Y(0, m.z) + 3;
      const put = (src, al, ox, oy, k) => { g.globalAlpha = al; const w = M.w * s * sc * (2 - sq), hh = M.h * s * sc * sq; g.drawImage(src, (f % M.cols) * M.w, Math.floor(f / M.cols) * M.h, M.w, M.h, x - M.ax * s * sc * (2 - sq) + (ox || 0), y - M.ay * s * sc * sq + (oy || 0), w, hh); g.globalAlpha = 1; };
      if (m.die != null) { // 어둠이 갈라지며 흩어짐
        const u = cl(m.die / .7), n = 14, w = M.w * s, hh = M.h * s, sx = (f % M.cols) * M.w, sy = Math.floor(f / M.cols) * M.h, src = u < .14 ? this.white1('mob_' + m.k) : im;
        for (let i = 0; i < n; i++) { const k = i / n, v = cl((u * 1.5 - (1 - k) * .5)), o = ((i * 37 % 11) / 11 - .35); g.globalAlpha = 1 - v; if (v >= 1) continue; g.drawImage(src, sx, sy + M.h * k, M.w, M.h / n + .5, x - M.ax * s + o * v * P * 1.0, y - M.ay * s + hh * k - v * v * P * (.2 + .3 * Math.abs(o)), w, hh / n + .6); } g.globalAlpha = 1; return;
      }
      const wet = m.k === 'eelking'; if (wet) { g.save(); g.beginPath(); g.rect(-40, -40, this.W + 80, y + 40); g.ellipse(x + P * .74, y, P * .62, P * .115, 0, 0, TAU); g.clip(); }
      put(im, a * b); if (wet) g.restore(); if (b < 1) { g.globalAlpha = (1 - b) * .8; g.drawImage(this.puff, x - P * .9, y - P * 1.7, P * 1.8, P * 2); g.globalAlpha = 1; }
      if (r.st === 'tell') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 + .5 * u; const q = P * (.6 + .5 * u); g.drawImage(this.red, x - P * EYE[m.k][0] - q / 2, y - TOP[m.k] * SIZE[m.k] * P * EYE[m.k][1] - q / 2, q, q); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (r.st === 'stun' && r.bind) this.bound(m, x, y);
      if (m.hit < .10) put(this.white1('mob_' + m.k), .85 * (1 - m.hit / .12));
    }
    airPut(m) { const g = this.g, r = m.ref, M = this.meta['mob_' + m.k], P = this.ppm, s = P * SIZE[m.k] / M.ppm, u = r.t / r.dur, up = u < .22, w = M.w * s, h = M.h * s, f = 9; if (u > .22 && u < .86) return; const k = up ? inn(u / .22) : 1 - inn((u - .86) / .14), wx = up ? r.x : r.tx, x = this.X(wx); let y = this.Y(0, 0) + 3; g.globalAlpha = up ? 1 - k * .6 : 1; if (m.k === 'eelking') { g.save(); g.beginPath(); g.rect(-20, 0, this.W + 40, y); g.clip(); g.drawImage(this.img['mob_' + m.k], (f % M.cols) * M.w, Math.floor(f / M.cols) * M.h, M.w, M.h, x - M.ax * s, y - M.ay * s + h * k, w, h); g.restore(); } else g.drawImage(this.img['mob_' + m.k], (f % M.cols) * M.w, Math.floor(f / M.cols) * M.h, M.w, M.h, x - M.ax * s, y - M.ay * s - P * 5 * k, w, h); g.globalAlpha = 1; }
    bound(m, x, y) { const g = this.g, P = this.ppm, h = TOP[m.k] * SIZE[m.k] * P, w = (FOOT[m.k] || .5) * P; if (m.ref.bind === 'web') { g.strokeStyle = 'rgba(238,244,244,.85)'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const a = y - h * (.12 + .15 * i); g.beginPath(); g.moveTo(x - w * 1.1, a + 8 * Math.sin(i * 3)); g.quadraticCurveTo(x, a - 12, x + w * 1.1, a - 8 * Math.sin(i * 5)); g.stroke(); } for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x + (i - 2) * w * .4, y); g.lineTo(x + (i - 2) * w * .7, y - h); g.stroke(); } } else { g.fillStyle = '#ffe2a0'; for (let i = 0; i < 4; i++) { const a = this.t * 5 + i * TAU / 4; g.beginPath(); g.arc(x + Math.cos(a) * w * .8, y - h - 6 + Math.sin(a) * 5, 3, 0, TAU); g.fill(); } } }
    barDraw(m) { if (BOSS[m.k]) return; if (m.die != null || m.born < .5) return; const g = this.g, w = this.ppm * (m.k === 'brute' ? 1.1 : .56), x = this.X(m.ref.x) - w / 2, y = this.Y(TOP[m.k] * SIZE[m.k] + .06, m.z); g.fillStyle = 'rgba(4,8,10,.85)'; g.fillRect(x - 1.5, y - 1.5, w + 3, 7); g.fillStyle = '#8b2c20'; g.fillRect(x, y, w * m.show, 4); g.fillStyle = '#f4543a'; g.fillRect(x, y, w * Math.max(0, m.ref.hp / m.ref.max), 4); }

    /* 효과 */
    fx_boom(f, u) { const g = this.g, n = 9, r = f.r * this.ppm * (.55 + .6 * out(u * 1.6)), ho = u > .35 ? cl((u - .35) / .65) : 0; g.save(); g.translate(this.X(f.x), this.Y(f.y)); g.rotate(f.seed);
      const star = (R, q) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, z = (i % 2 ? q : R * (.65 + .5 * Math.abs(Math.sin(i * 7.7 + f.seed)))); g.lineTo(Math.cos(a) * z, Math.sin(a) * z); } g.closePath(); };
      g.globalAlpha = 1 - inn(u); g.fillStyle = f.c; star(r * 1.16, r * .40); g.fill(); g.fillStyle = '#fff'; star(r * .92, r * .28); if (ho) { const q = r * .7 * ho; g.moveTo(q, 0); g.arc(0, 0, q, 0, TAU, true); } g.fill('evenodd'); g.restore(); g.globalAlpha = 1; }
    fx_claw(f, u) { const g = this.g; f = { x: this.X(f.x), y: this.Y(f.y), r: f.r * this.ppm }; g.fillStyle = '#ffece6'; g.globalAlpha = 1 - inn(u); for (let i = -1; i <= 1; i++) { const l = f.r * out(u * 2.5), x = f.x + i * f.r * .30, y = f.y + i * 6; g.beginPath(); g.moveTo(x + l * .55, y - l); g.quadraticCurveTo(x + l * .12, y - l * .1, x - l * .5, y + l * .8); g.quadraticCurveTo(x - l * .02, y, x + l * .55, y - l); g.fill(); } g.globalAlpha = 1; }
    fx_sfx(f, u) { const g = this.g, s = u < .18 ? mix(1.7, 1, u / .18) : 1; g.save(); g.translate(cl(this.X(f.x), 60, this.W - 60), this.Y(f.y) - 8 * u); g.rotate(f.a); g.transform(1, 0, -.18, 1, 0, 0); g.scale(s, s); g.globalAlpha = u > .7 ? 1 - (u - .7) / .3 : 1; g.font = `${Math.round(this.ppm * .46)}px ${DISP}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#0a0f12'; g.strokeText(f.s, 0, 0); g.lineWidth = 3; g.strokeStyle = '#fff'; g.strokeText(f.s, 0, 0); g.fillStyle = '#f2702a'; g.fillText(f.s, 0, 0); g.restore(); g.globalAlpha = 1; }
    fx_word(f, u) { const g = this.g; g.globalAlpha = u < .12 ? u / .12 : u > .7 ? 1 - (u - .7) / .3 : 1; g.font = `${f.px}px ${DISP}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = 'rgba(5,9,11,.9)'; const y = f.y * this.H - 10 * out(u), x = f.x * this.W; g.strokeText(f.s, x, y); g.fillStyle = f.c; g.fillText(f.s, x, y); g.globalAlpha = 1; }
    fx_pillar(f, u) { const g = this.g, x = this.X(this.b.h.x), w = this.ppm * 1.1 * Math.sin(Math.PI * Math.pow(u, .5)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75; g.drawImage(this.teal, x - w, -this.H * .25, w * 2, this.H * 1.5); g.globalAlpha = .6; g.drawImage(this.teal, x - w * .35, -this.H * .3, w * .7, this.H * 1.6); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    cut(f) { // 레벨 업 웹툰 컷
      const g = this.g, W = this.W, H = this.H, e = f.t < .2 ? out(f.t / .2) : 1, o = f.t > f.d - .22 ? inn((f.t - f.d + .22) / .22) : 0, hh = Math.min(H * .30, 150), y = H * .30, sl = 22, off = (1 - e) * -W + o * W;
      g.save(); g.translate(off, 0); g.fillStyle = f.prime ? '#f2702a' : '#4fd8d2'; g.beginPath(); g.moveTo(-40, y + sl - 5); g.lineTo(W + 40, y - 5); g.lineTo(W + 40, y + hh - sl + 5); g.lineTo(-40, y + hh + 5); g.fill();
      g.beginPath(); g.moveTo(-40, y + sl); g.lineTo(W + 40, y); g.lineTo(W + 40, y + hh - sl); g.lineTo(-40, y + hh); g.closePath(); g.fillStyle = this.meta.cut.bg; g.fill(); g.clip();
      g.fillStyle = 'rgba(120,235,228,.16)'; for (let i = 0; i < 16; i++) { const yy = y + hh * ((i * 61 % 100) / 100), l = W * .5, x = ((i * 173 - f.t * 900) % (W + l) + W + l) % (W + l) - l; g.fillRect(x, yy, l, 1 + i % 3); }
      const c = this.img.cut, k = hh * 1.42 / c.height, cw = c.width * k; g.drawImage(c, Math.max(-cw * .10, W * .22 - cw / 2) + f.t * 6, y - hh * .16, cw, hh * 1.42);
      const tx = Math.min(W * .74, W / 2 + 150); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = this.meta.cut.bg; const T = (s, px, yy, col) => { g.font = `${px}px ${DISP}`; g.strokeText(s, tx, yy); g.fillStyle = col; g.fillText(s, tx, yy); };
      const z = Math.min(hh / 130, W / 360); T(f.prime ? '등급 재측정' : '레벨 업', 25 * z, y + hh * .40, '#cfe9e8'); T(f.prime ? 'P' + f.prime : 'Lv.' + f.lv, 50 * z, y + hh * .77, f.prime ? '#ff8a3c' : '#ffffff'); g.restore();
    }
    partsDraw() { const g = this.g, ox = this.W / 2 - this.cam * this.ppm; g.save(); g.translate(ox, 0); for (const p of this.parts) { if (p.t < 0) continue; const u = p.t / p.d;
      if (p.k === 'puff') { const r = this.ppm * (.25 + .5 * u) * p.s; g.globalAlpha = .7 * (1 - u); g.drawImage(this.puff, p.x - r, p.y - r, r * 2, r * 2); }
      else if (p.k === 'core') { const k = io((u - .35) / .65), tx = this.W - 60 - ox, ty = 24, x = mix(p.x, tx, k), y = mix(Math.min(p.y, this.gy), ty, k), s = 6 * (1 - .4 * k); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8; g.drawImage(this.teal, x - 16, y - 16, 32, 32); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#4fdcd6'; g.beginPath(); g.moveTo(x, y - s * 1.3); g.lineTo(x + s * .8, y); g.lineTo(x, y + s * 1.2); g.lineTo(x - s * .8, y); g.fill(); g.fillStyle = '#d8fffb'; g.beginPath(); g.moveTo(x, y - s * 1.3); g.lineTo(x + s * .8, y); g.lineTo(x, y); g.fill(); }
      else if (p.k === 'drip') { g.globalAlpha = .55; g.fillStyle = '#a9dcf5'; g.fillRect(p.x, Math.min(p.y, this.gy + 8), 1.6, 15); }
      else if (p.k === 'ember') { g.globalAlpha = .8 * (1 - u) * (.6 + .4 * Math.sin(p.t * 9 + p.r)); g.fillStyle = '#ffb765'; g.beginPath(); g.arc(p.x + Math.sin(p.t * 2 + p.r) * 8, p.y, 1.8 * p.s, 0, TAU); g.fill(); }
      else if (p.k === 'drop') { g.globalAlpha = .85 * (1 - u); g.fillStyle = '#bdeaff'; g.beginPath(); g.ellipse(p.x, p.y, 2.2 * p.s, 4.5 * p.s, Math.atan2(p.vy, p.vx) + 1.57, 0, TAU); g.fill(); }
      else if (p.k === 'rock') { g.globalAlpha = 1 - inn(u); g.save(); g.translate(p.x, Math.min(p.y, this.gy + 10)); g.rotate(p.r + p.t * 7); const s = 5 * p.s + 2; g.fillStyle = '#3a464b'; g.fillRect(-s, -s * .7, s * 2, s * 1.4); g.fillStyle = '#6f7f84'; g.fillRect(-s, -s * .7, s * 2, s * .4); g.restore(); }
      else if (p.k === 'dust') { const r = this.ppm * (.06 + .16 * u) * p.s; g.globalAlpha = .28 * (1 - u); g.fillStyle = '#9fb4b6'; g.beginPath(); g.ellipse(p.x, p.y, r * 1.4, r, 0, 0, TAU); g.fill(); }
      else { g.globalAlpha = 1 - inn(u); g.fillStyle = p.k === 'ink' ? '#070b10' : '#9ff6ef'; const s = p.k === 'ink' ? 2.6 * p.s + 1 : 2; g.beginPath(); g.ellipse(p.x, p.y, s * (1 + Math.min(1.6, Math.hypot(p.vx, p.vy) / 260)), s, Math.atan2(p.vy, p.vx), 0, TAU); g.fill(); } } g.restore(); g.globalAlpha = 1; }
    numsDraw() { const g = this.g, ox = this.W / 2 - this.cam * this.ppm; g.textAlign = 'center'; g.lineJoin = 'round'; for (const n of this.nums) { const u = n.t / n.d, s = u < .14 ? mix(n.big ? 1.9 : 1.4, 1, u / .14) : 1, y = n.y - 34 * out(u * 1.3); g.globalAlpha = u > .65 ? 1 - (u - .65) / .35 : 1; g.font = `${Math.round(n.px * s)}px ${DISP}`; g.lineWidth = n.big ? 7 : 5; g.strokeStyle = '#080d10'; const x = cl(n.x + n.vx * u + ox, 20, this.W - 20); g.strokeText(n.s, x, y); g.fillStyle = n.c; g.fillText(n.s, x, y); } g.globalAlpha = 1; }
  }
  Scene.ZONES = ZONES; Scene.BOSS = BOSS;
  if (typeof module !== 'undefined' && module.exports) module.exports = Scene; else root.Scene = Scene;
})(typeof window !== 'undefined' ? window : globalThis);
