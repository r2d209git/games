/* 보스전 규칙: 보스의 예고를 읽고 하진과 동료의 기술을 하나씩 골라요 */
(function (root) {
  const N = typeof module !== 'undefined' && module.exports, D = N ? require('./data.js') : root.DATA, R = N ? require('./rules.js') : root.Rules;
  const T = {
    claw: { name: '할퀴기', mul: 1.35, tip: '하진을 세게 쳐요. 간파나 막기로 넘기세요', good: ['read', 'guard'], who: 'hajin' },
    web: { name: '거미줄 뱉기', mul: .8, tip: '맞으면 묶여요. 간파로 피하거나 끊으세요', good: ['read', 'cut'], who: 'hajin', bind: 1 },
    fan: { name: '독니 부채', mul: 1.0, tip: '모두 맞아요. 막거나 {F}', good: ['guard', 'flare'], all: 1, poison: 1 },
    leap: { name: '천장 덮치기', mul: 1.7, tip: '천장에서 내리꽂아요. {T} 간파하세요', good: ['trap', 'read'], who: 'hajin', air: 1 },
    call: { name: '알 깨우기', mul: 0, tip: '새끼 둘을 불러요. 끊기로 막으세요', good: ['cut'], cast: 1 },
    grab: { name: '실 감기', mul: .9, tip: '{N} 노려요. {T} 끊으세요', good: ['cut', 'trap'], who: 'maru', bind: 1 },
    feast: { name: '포식', mul: 2.1, tip: '온 힘으로 삼키려 해요. 끊거나 막으세요', good: ['cut', 'guard'], who: 'hajin', cast: 1 }
  };
  const H = {
    combo: { name: '연타', cost: 0, mul: 1, hits: 3, gain: 1, desc: '세 번 때리고 기세를 1 모아요', role: '기본' },
    smash: { name: '부수기', cost: 2, mul: 2.3, crack: 1, desc: '온 힘으로 내려쳐요. 균열 1', role: '큰 피해' },
    wave: { name: '결정 파동', cost: 2, mul: 1.5, all: 1, desc: '여왕과 새끼를 모두 때려요', role: '전체' },
    cut: { name: '끊기', cost: 1, mul: .7, desc: '모으는 기술과 거미줄을 끊어요', role: '방해' },
    read: { name: '간파', cost: 0, mul: 0, desc: '하나를 노린 공격을 피하고 반격해요. 넓은 공격은 못 피해요', role: '회피' },
    guard: { name: '막기', cost: 0, mul: 0, gain: 1, desc: '받는 피해를 70% 줄이고 기세를 1 모아요', role: '방어' },
    snare: { name: '실 덫', cost: 2, mul: .6, desc: '여왕의 이번 행동을 묶어요', role: '봉쇄', gift: 1, cd: 4 },
    awake: { name: '각성 일격', cost: 0, mul: 5.2, crack: 2, desc: '더 올라가겠다고 답한 자의 한 방. 한 번만 쓸 수 있어요', role: '필살', once: 1 }
  };
  /* 동료마다 다른 다섯 가지. as는 여왕의 예고를 받아치는 종류: trap 걸어 넘어뜨리기, flare 흐리기, guard 막기 */
  const M = {
    maru: {
      wrench: { name: '약점 던지기', short: '약점', cd: 0, mul: 1, up: 1.25, desc: '금 간 곳을 맞혀 이번 하진의 피해를 25% 올려요', role: '지원' },
      flare: { name: '조명탄', cd: 3, mul: .5, dim: .5, as: 'flare', desc: '눈을 멀게 해 이번 공격을 절반으로 줄여요', role: '방해' },
      trap: { name: '덫 설치', short: '덫', cd: 3, mul: 0, as: 'trap', desc: '덮치기와 실 감기를 걸어 넘어뜨려요', role: '함정' },
      spray: { name: '응급 스프레이', short: '스프레이', cd: 3, heal: .45, desc: '더 다친 쪽의 체력을 채우고 독을 씻어요', role: '회복' },
      wait: { name: '숨 고르기', short: '웅크리기', cd: 0, desc: '몸을 낮춰 피해를 절반으로 줄여요', role: '방어' }
    },
    yeonu: {
      bolt: { name: '틈새 저격', short: '저격', cd: 0, mul: 1.7, up: 1.15, desc: '금 간 곳을 쏴요. 이번 하진의 피해도 15% 올라요', role: '피해' },
      glare: { name: '눈 겨누기', short: '눈부심', cd: 3, mul: .9, dim: .5, as: 'flare', desc: '눈을 쏴 이번 공격을 절반으로 줄여요', role: '방해' },
      pin: { name: '결정 말뚝', short: '말뚝', cd: 3, mul: 0, as: 'trap', desc: '덮치기와 실 감기를 바닥에 박아 멈춰요', role: '함정' },
      note: { name: '관측 기록', short: '관측', cd: 3, vim: 2, mark: 1, desc: '하진의 기세 +2. 다음 차례까지 여왕이 20% 더 아프게 맞아요', role: '지원' },
      wait: { name: '숨 죽이기', short: '숨기', cd: 0, desc: '몸을 숨겨 피해를 절반으로 줄여요', role: '방어' }
    },
    mujin: {
      ram: { name: '방패 돌진', short: '돌진', cd: 0, mul: 1.1, up: 1.2, desc: '들이받아 균형을 무너뜨려요. 이번 하진의 피해 20% 증가', role: '지원' },
      cover: { name: '막아서기', cd: 2, shield: 1, as: 'guard', desc: '하진이 맞을 공격을 대신 받아요. 피해는 3분의 1', role: '방어' },
      halt: { name: '정지!', cd: 3, mul: 0, as: 'trap', desc: '덮치기와 실 감기를 방패로 받아 멈춰 세워요', role: '봉쇄' },
      rice: { name: '주먹밥', cd: 4, heal: .38, desc: '더 다친 쪽의 체력을 채우고 독을 씻어요', role: '회복' },
      wait: { name: '버티기', cd: 0, desc: '방패 뒤에서 피해를 절반으로 줄여요', role: '방어' }
    }
  };
  const WORD = { maru: ['마루를', '조명탄으로 흐리세요', '덫을 놓거나'], yeonu: ['연우를', '눈 겨누기로 흐리세요', '말뚝을 박거나'], mujin: ['무진을', '막아서기로 버티세요', '정지로 막거나'] };
  /* 돌발 발동: 반격 기회(원을 누름), 마루 협동, 대신 막기, 졸개가 떨군 독샘 조각 */
  const LUCK = { chance: { p: .42, up: .12, cap: .75, name: '반격 기회' }, team: { p: .15, up: .06, cap: .45, name: '동료 협동' }, cover: { p: .40, up: .10, cap: .70, name: '대신 막기' }, gem: { p: .25, up: .15, cap: .70, name: '독샘 조각' } };
  class Duel {
    constructor(save, o = {}) {
      this.s = save; this.rnd = o.rnd || R.rng((Math.random() * 1e9) | 0); const J = R.joined(save), mate = this.mate = J.includes(save.duo) ? save.duo : J[0] || 'maru', h = R.heroStat(save), m = R.mateStat(save, mate), meal = save.meal || '', big = meal === 'soup' ? 1.15 : 1, k = 1 + .085 * (save.lv - 8) + .1 * (o.hard || 0);
      h.hp = Math.round(h.hp * big); m.hp = Math.round(m.hp * big); this.kit = M[mate]; this.punch = meal === 'punch' ? 1 : 0; this.extra = meal === 'rice' ? .08 : 0; this.clean = save.tonic === 'anti'; this.balm = save.tonic === 'mend' ? 1.5 : 1; this.mark = 0; this.h = { k: 'hajin', hp: h.hp, max: h.hp, atk: h.atk, def: h.def, st: {}, poison0: h.poison }; this.m = { k: mate, hp: m.hp, max: m.hp, atk: m.atk, def: m.def, st: {}, cd: {} }; this.cd = {};
      this.b = { hp: Math.round(D.boss.hp * k), atk: D.boss.atk * k, crack: 0, st: {} }; this.b.max = this.b.hp; this.adds = []; this.vim = meal === 'tteok' ? 4 : 2; this.round = 1; this.phase = 1; this.over = ''; this.awake = 0; this.asked = 0; this.last = ''; this.quiet = 0; this.fired = 0; this.lastK = ''; this.pity = {}; this.count = {}; this.gem = 0; this.wait = null; this.next();
    }
    next() { const b = this.b; if (b.down) { this.intent = null; return; } const L = this.phase === 1 ? [['claw', 3], ['web', 2], ['fan', 2], ['leap', 2]] : [['claw', 2], ['web', 1.5], ['fan', 2.5], ['leap', 2.5], ['grab', 2], ['feast', this.last === 'feast' ? 0 : 1.6], ['call', this.adds.length ? 0 : 1.4]]; if (this.round === 1) { this.intent = 'claw'; return; } if (this.round === 2) { this.intent = 'web'; return; } let P = L.filter(a => a[0] !== this.last && !(a[0] === 'grab' && this.m.hp <= 0)), t = P.reduce((n, a) => n + a[1], 0) * this.rnd(); for (const a of P) if ((t -= a[1]) <= 0) { this.intent = a[0]; break; } }
    get tell() { return this.intent ? T[this.intent] : null; }
    get tip() { const t = this.tell, w = WORD[this.mate]; return t ? t.tip.replace('{N}', w[0]).replace('{F}', w[1]).replace('{T}', w[2]) : ''; }
    good(k) { const t = this.tell, q = this.kit[k]; return !!t && (t.good.includes(k) || !!q && !!q.as && t.good.includes(q.as) || !!q && q.as === 'guard' && t.who === 'hajin'); } // 이 기술이 예고를 받아치는지
    heroSkills() { return Object.keys(H).filter(k => (k !== 'snare' || this.s.gifts.includes('queen')) && (k !== 'awake' || this.awake === 1)); }
    can(k) { const q = H[k]; return this.heroSkills().includes(k) && this.h.hp > 0 && this.vim >= q.cost && !this.cd[k] && !(this.h.st.bind && k !== 'guard' && k !== 'awake'); }
    canM(k) { return this.m.hp > 0 && !this.m.cd[k] && !(this.m.st.bind && k !== 'wait'); }
    dmgB(n, ev, o = {}) { const b = this.b; n = Math.max(1, Math.round(n * (b.down ? 1.6 : 1) * (this.mark && !o.poison ? 1.2 : 1))); const p = b.hp; b.hp = Math.max(0, b.hp - n); ev.push(Object.assign({ t: 'bhit', n, hp: b.hp }, o)); return p - b.hp; }
    hitP(w, n, ev, o = {}) { n = Math.max(1, Math.round(n * (1 - w.def))); w.hp = Math.max(0, w.hp - n); ev.push(Object.assign({ t: 'phit', who: w.k, n, hp: w.hp }, o)); if (!w.hp) ev.push({ t: 'fall', who: w.k }); }
    crack(n, ev) { const b = this.b; if (b.down) return; b.crack = Math.min(5, b.crack + n); ev.push({ t: 'crack', n: b.crack }); if (b.crack >= 5) { b.crack = 0; b.down = 2; this.intent = null; ev.push({ t: 'break' }); } }
    roll(k, add = 0) { const q = LUCK[k]; if (this.fired === this.round || this.over || k === this.lastK && this.round - this.lastR < 2) return false; const n = this.pity[k] || 0; if (this.quiet < 2 && this.rnd() >= Math.min(q.cap, q.p + q.up * n) + add + this.extra) { this.pity[k] = n + 1; return false; } this.pity[k] = 0; this.fired = this.round; this.lastR = this.round; this.lastK = k; this.quiet = -1; this.count[k] = (this.count[k] || 0) + 1; return true; }
    /* 한 차례: 하진 → 마루 → 여왕. hk, mk는 기술 이름이나 'i:붕대' 같은 소모품 */
    act(hk, mk, auto) { const ev = this.first(hk, mk); if (this.wait && auto != null) ev.push(...this.answer(this.rnd() < auto)); return ev; } // auto를 주면 반격 기회를 그 확률로 저절로 풀어요
    answer(ok) { const w = this.wait; if (!w) return []; this.wait = null; const ev = []; if (ok) { const h = this.h; ev.push({ t: 'luck', k: 'counter' }); this.last = w.it; this.vim = Math.min(6, this.vim + 1); this.dmgB(h.atk * 1.5, ev, { counter: 1, hits: 1 }); this.crack(1, ev); w.dodge = 1; } else ev.push({ t: 'missed' }); return this.finish(w, ev); }
    first(hk, mk) {
      const ev = [], b = this.b, h = this.h, m = this.m; if (this.over) return ev; let it = this.intent, tl = it && T[it], stopped = false, dim = 1; const q = H[hk], mq = this.kit[mk]; const item = (k, w) => { const i = D.items[k]; if (!i || !this.s.items[k]) return; this.s.items[k]--; ev.push({ t: 'item', who: w.k, k }); if (i.heal) { const n = Math.min(Math.round(i.heal * this.balm), w.max - w.hp); w.hp += n; ev.push({ t: 'heal', who: w.k, n }); } if (i.cure) { delete h.st.poison; delete m.st.poison; } if (i.smoke) dim *= .5; if (i.candy) for (const c in this.cd) if (--this.cd[c] <= 0) delete this.cd[c]; };
      if (h.hp > 0) {
        if (hk && hk.startsWith('i:')) item(hk.slice(2), h);
        else if (q && this.can(hk)) {
          this.vim = Math.min(6, this.vim - q.cost + (q.gain || 0)); if (q.cd) this.cd[hk] = q.cd; if (q.once) this.awake = 2; ev.push({ t: 'hero', k: hk });
          const good = tl && tl.good.includes(hk);
          if (q.mul) { const cr = this.rnd() < .1 || hk === 'awake', up = mq && mq.up && this.canM(mk) ? mq.up : 1; this.dmgB(h.atk * q.mul * up * (cr ? 1.5 : 1), ev, { hits: q.hits || 1, crit: cr, k: hk }); if (h.poison0) b.st.poison = 3; if (q.all) { for (const a of this.adds.slice()) this.hitAdd(a, h.atk * 1.4, ev); } else if (this.adds.length && hk === 'combo') this.hitAdd(this.adds[0], h.atk * .8, ev); }
          if (q.crack) this.crack(q.crack, ev); if (q.mul && this.gem) { this.gem = 0; this.crack(1, ev); } if (q.mul && hk !== 'awake' && m.hp > 0 && !m.st.bind && b.hp > 0 && !b.down && this.roll('team', .06 * (R.bond(this.s, m.k) - 1))) { ev.push({ t: 'luck', k: 'team' }); this.dmgB(m.atk * 1.3, ev, { by: m.k, hits: 1 }); this.crack(1, ev); } if (hk === 'cut' && good) { stopped = true; ev.push({ t: 'cut' }); this.crack(2, ev); } if (hk === 'snare' && tl) { stopped = true; ev.push({ t: 'cut', web: 1 }); } if (hk === 'guard') h.guard = 1; if (hk === 'read') h.read = 1;
        } } delete h.st.bind;
      this.turnPhase(ev); if (this.over) return ev; if (this.intent !== it) { it = this.intent; tl = it && T[it]; }
      if (m.hp > 0) { if (mk && mk.startsWith('i:')) item(mk.slice(2), m); else if (mq && this.canM(mk)) { if (mq.cd) m.cd[mk] = mq.cd + 1; ev.push({ t: 'mate', k: mk }); if (mq.mul) this.dmgB(m.atk * mq.mul, ev, { by: m.k, hits: 1 }); if (mq.dim) { dim *= mq.dim; if (it === 'fan') this.crack(1, ev); } if (mq.vim) { this.vim = Math.min(6, this.vim + mq.vim); this.mark = 2; } if (mq.shield) m.wall = 1; if (mq.heal) { const w = h.hp > 0 && h.hp / h.max <= m.hp / m.max ? h : m, n = Math.min(Math.round(w.max * mq.heal * this.balm), w.max - w.hp); w.hp += n; delete w.st.poison; ev.push({ t: 'heal', who: w.k, n }); } if (mk === 'wait') m.guard = 1; if (mq.as === 'trap' && tl && tl.good.includes('trap') && !stopped) { stopped = true; ev.push({ t: 'trapped' }); this.dmgB(m.atk * 2.2, ev, { by: m.k, hits: 1 }); this.crack(2, ev); } } } delete m.st.bind;
      this.turnPhase(ev); if (this.over) return ev; if (b.down) stopped = true; if (this.intent !== it) { it = this.intent; tl = it && T[it]; }
      for (const a of this.adds.slice()) { const w = this.rnd() < .6 && h.hp > 0 || m.hp <= 0 ? h : m; ev.push({ t: 'add', id: a.id, who: w.k }); if (w === h && m.wall && m.hp > 0) { this.hitP(m, b.atk * .34 * .35, ev, { small: 1, block: 1 }); continue; } if (w === h && h.read) { ev.push({ t: 'evade', who: 'hajin' }); this.hitAdd(a, h.atk, ev); } else this.hitP(w, b.atk * .34 * (w.guard ? .4 : 1), ev, { small: 1 }); }
      const w = { it, tl, stopped, dim }; // 반격 기회: 하진 하나를 노린 공격이 닿기 직전에만
      if (tl && !stopped && !tl.cast0 && (tl.who === 'hajin' || tl.all) && h.hp > 0 && !h.read && !(m.wall && m.hp > 0) && !(h.guard && tl.good.includes('guard')) && this.roll('chance', .10 * this.s.br.read)) { this.wait = w; ev.push({ t: 'chance', k: it }); return ev; } return this.finish(w, ev); }
    finish({ it, tl, stopped, dim, dodge }, ev) { const h = this.h, m = this.m, b = this.b;
      if (tl && !stopped) { ev.push({ t: 'boss', k: it }); this.last = it; if (it === 'call') { for (let i = 0; i < 2; i++) this.adds.push({ id: this.nid = (this.nid || 0) + 1, hp: Math.round(h.atk * 1.7), max: Math.round(h.atk * 1.7) }); ev.push({ t: 'spawn', ids: this.adds.map(a => a.id) }); } else { const L = tl.all ? [h, m] : [tl.who === 'maru' ? m : h]; for (const w of L) { if (w.hp <= 0 || dodge && w === h) continue; if (w === h && h.read && !tl.all) { ev.push({ t: 'evade', who: 'hajin', big: 1 }); this.vim = Math.min(6, this.vim + 2); this.dmgB(h.atk * (this.s.br.read >= 1 ? 2.2 : 1.5), ev, { counter: 1, crit: this.s.br.read >= 1, hits: 1 }); this.crack(1, ev); continue; } if (w === h && m.wall && m.hp > 0) { ev.push({ t: 'block' }); this.hitP(m, b.atk * tl.mul * dim * .35, ev, { k: it, block: 1 }); this.crack(1, ev); continue; } if (w === h && this.punch) { this.punch = 0; ev.push({ t: 'evade', who: 'hajin', punch: 1 }); continue; } const gd = w.guard ? .3 : 1; if (w === h && !tl.all && m.hp > 0 && h.hp < h.max * .4 && !w.guard && this.roll('cover', m.k === 'mujin' ? .2 : 0)) { ev.push({ t: 'luck', k: 'cover' }); this.hitP(m, b.atk * tl.mul * dim * (m.k === 'mujin' ? .3 : .5), ev, { k: it }); continue; } this.hitP(w, b.atk * tl.mul * gd * dim * (w === m ? .8 : 1), ev, { guard: !!w.guard, k: it }); if (w === h && h.guard && tl.good.includes('guard')) this.crack(1, ev); if (w.hp > 0 && !w.guard) { if (tl.bind) { w.st.bind = 1; ev.push({ t: 'bind', who: w.k }); } if (tl.poison && !this.clean) { w.st.poison = 3; } } } } } else if (it) { this.last = it; if (!b.down) ev.push({ t: 'foiled', k: it }); }
      for (const w of [h, m]) { if (w.hp > 0 && w.st.poison) { w.st.poison--; if (!w.st.poison) delete w.st.poison; this.hitP(w, w.max * .05, ev, { poison: 1 }); } w.guard = w.read = w.wall = 0; } if (this.mark) this.mark--; if (b.st.poison && b.hp > 0) { b.st.poison--; if (!b.st.poison) delete b.st.poison; this.dmgB(b.max * .012, ev, { poison: 1, hits: 1 }); }
      if (this.phase >= 2 && !this.asked && (b.hp < b.max * .3 || h.hp < h.max * .3)) { this.asked = 1; if (h.hp <= 0) h.hp = 0; h.hp = Math.max(h.hp, Math.round(h.max * .35)); this.awake = 1; this.over = ''; ev.push({ t: 'ask' }); }
      this.turnPhase(ev); if (h.hp <= 0 && !this.over) { this.over = 'lose'; ev.push({ t: 'over', r: 'lose' }); return ev; } for (const c in this.cd) if (--this.cd[c] <= 0) delete this.cd[c]; for (const c in m.cd) if (--m.cd[c] <= 0) delete m.cd[c]; if (b.down) { b.down--; if (!b.down) ev.push({ t: 'recover' }); } this.round++; this.quiet++; this.next(); return ev; }
    hitAdd(a, n, ev) { a.hp = Math.max(0, a.hp - Math.round(n)); ev.push({ t: 'ahit', id: a.id, n: Math.round(n), hp: a.hp }); if (!a.hp) { this.adds = this.adds.filter(x => x !== a); if (!this.gem && this.roll('gem')) { this.gem = 1; ev.push({ t: 'luck', k: 'gem' }); } } }
    turnPhase(ev) { const b = this.b; if (b.hp <= 0 && !this.over) { this.over = 'win'; ev.push({ t: 'over', r: 'win' }); return; } if (this.phase === 1 && b.hp <= b.max * .5) { this.phase = 2; b.down = 0; this.adds = []; for (let i = 0; i < 2; i++) this.adds.push({ id: this.nid = (this.nid || 0) + 1, hp: Math.round(this.h.atk * 1.7), max: Math.round(this.h.atk * 1.7) }); ev.push({ t: 'half' }, { t: 'spawn', ids: this.adds.map(a => a.id) }); } }
  }
  function bot(d, skill = 1, auto = .6) { const r = d.rnd, t = d.tell, K = d.kit, by = f => Object.keys(K).find(f), h = d.heroSkills().filter(k => d.can(k)), m = Object.keys(K).filter(k => d.canM(k)); let hk = h[Math.floor(r() * h.length)] || 'guard', mk = m[Math.floor(r() * m.length)] || 'wait'; if (r() < skill) { if (h.includes('awake')) hk = 'awake'; else if (t) { const g = h.filter(k => t.good.includes(k)); hk = g.length ? g[Math.floor(r() * g.length)] : h.includes('smash') ? 'smash' : 'combo'; } else hk = h.includes('smash') ? 'smash' : 'combo'; if (d.adds.length && h.includes('wave') && !(t && t.good.includes(hk))) hk = 'wave'; const heal = by(k => K[k].heal), tr = by(k => K[k].as === 'trap'), up = by(k => K[k].up), sh = by(k => K[k].shield), no = by(k => K[k].vim); if (m.includes(heal) && (d.h.hp < d.h.max * .55 || d.m.hp < d.m.max * .4)) mk = heal; else if (t && t.good.includes('trap') && m.includes(tr) && hk !== 'read') mk = tr; else if (sh && m.includes(sh) && t && t.who === 'hajin' && !['read', 'cut', 'guard'].includes(hk) && d.m.hp > d.m.max * .4) mk = sh; else if (no && m.includes(no) && d.vim < 4) mk = no; else mk = m.includes(up) ? up : 'wait'; } return d.act(hk, mk, auto); }
  const X = { Duel, HERO: H, MATE: M, TELL: T, bot, LUCK }; if (N) module.exports = X; else root.Duels = X;
})(typeof window !== 'undefined' ? window : globalThis);
