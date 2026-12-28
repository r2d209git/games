/* 숫자와 목록은 모두 여기서 고쳐요. 1장 내용은 game-design/chapter1.md를 따라요 */
(function (root) {
  const D = {
    expNext: lv => Math.round(34 * Math.pow(1.24, lv - 1)),
    hero: { hp: lv => 34 + 5 * (lv - 1), atk: lv => 9 + 1.5 * (lv - 1), mov: 4 },
    maru: { hp: lv => 28 + 3.2 * (lv - 1), atk: lv => 6 + .8 * (lv - 1), mov: 4 }, // 마루는 레벨이 없고 하진을 따라가며 장비로만 강해져요
    /* 동료: 레벨이 없고 하진을 따라가요. 신뢰도로 강해져요 */
    mates: {
      maru: { name: '마루', role: '지원', c: '#ffd27a', hp: lv => 28 + 3.2 * (lv - 1), atk: lv => 6 + .8 * (lv - 1), mov: 4, assist: 'wrench', lv: ['조명탄, 덫, 응급 스프레이를 써요', '덫을 둘까지 놓아요', '응급 스프레이가 독도 없애요'] },
      yeonu: { name: '연우', full: '백연우', role: '저격', c: '#c9a6ff', hp: lv => 24 + 2.7 * (lv - 1), atk: lv => 7.5 + 1.0 * (lv - 1), mov: 4, assist: 'bolt', lv: ['저격, 점화탄, 관측, 물러서며 쏘기를 써요', '저격이 한 칸 더 멀리 가요', "'지금이에요'가 더 자주 터져요"] },
      mujin: { name: '무진', full: '탁무진', role: '방어', c: '#ff9d86', hp: lv => 42 + 4.6 * (lv - 1), atk: lv => 6 + .85 * (lv - 1), mov: 3, def: .12, assist: 'bash', lv: ['정지, 막아서기, 급정거를 써요. 밀리거나 끌려가지 않아요', '급정거가 적을 두 칸 밀어요', "'내 뒤로!'가 더 자주 터져요"] }
    },
    weaponUp: { max: 5, atk: .10, cost: n => [5, 8, 12, 18, 26][n] },
    skills: {
      combo: { who: 'hajin', name: '연타', ap: 2, r: 1, shape: 'one', mul: 1.35, hits: 3, desc: '붙은 적을 세 번 때려요' },
      shove: { who: 'hajin', name: '밀치기', ap: 1, r: 1, shape: 'one', mul: .45, push: 2, desc: '적을 두 칸 밀어내요. 예고한 공격 방향도 어긋나요' },
      wave: { who: 'hajin', name: '결정 파동', ap: 3, r: 0, shape: 'ring', rad: 1, mul: 1.25, cd: 3, lv: 3, desc: '둘레의 적을 모두 때려요. 젖은 적은 1.5배' },
      read: { who: 'hajin', name: '간파', ap: 1, r: 0, shape: 'self', cd: 2, desc: '이번에 오는 공격을 모두 피하고, 닿는 적에게 반격해요' },
      snare: { who: 'hajin', name: '실 덫', ap: 2, r: 4, shape: 'one', mul: .5, bind: 1, cd: 3, gift: 'queen', desc: '멀리 있는 적의 다음 행동을 막아요' },
      wrench: { who: 'maru', name: '공구 던지기', ap: 1, r: 4, shape: 'one', line: 1, mul: 1, desc: '멀리 있는 적을 맞혀요. 기둥에 막혀요' },
      flare: { who: 'maru', name: '조명탄', ap: 2, r: 4, shape: 'area', rad: 1, mul: .4, blind: 1, cd: 3, desc: '빛에 닿은 적의 다음 공격이 절반으로 약해져요' },
      trap: { who: 'maru', name: '덫 설치', ap: 1, r: 3, shape: 'tile', cd: 1, desc: '빈 칸에 놓아요. 밟거나 밀려 들어간 적이 멈춰요' },
      spray: { who: 'maru', name: '응급 스프레이', ap: 2, r: 2, shape: 'ally', heal: .42, cd: 2, desc: '가까운 동료의 체력을 채워요' },
      snipe: { who: 'yeonu', name: '저격', ap: 2, r: 5, shape: 'one', line: 1, axis: 1, mul: 1.9, desc: '곧은 한 줄로 쏴요. 묶이거나 눈부신 적은 반드시 치명타' },
      backshot: { who: 'yeonu', name: '물러서며 쏘기', short: '뒤로 쏘기', ap: 1, r: 3, shape: 'one', line: 1, mul: .9, back: 1, desc: '쏘고 나서 한 칸 물러나요' },
      ignite: { who: 'yeonu', name: '점화탄', ap: 1, r: 6, shape: 'one', line: 1, mul: .55, cd: 2, desc: '폭발 결정이나 알을 멀리서 터뜨려요. 적에게도 쏠 수 있어요' },
      watch: { who: 'yeonu', name: '관측', ap: 1, r: 0, shape: 'self', cd: 3, desc: '이번 턴 모든 적이 25% 더 아프게 맞고, 어둠 속 적도 보여요' },
      brake: { who: 'mujin', name: '급정거', ap: 2, r: 4, shape: 'one', axis: 1, dash: 1, mul: 1.5, push: 1, desc: '한 줄로 돌진해 들이받고 밀어내요' },
      halt: { who: 'mujin', name: '정지!', ap: 1, r: 0, shape: 'ring', rad: 2, cd: 3, desc: '두 칸 안의 적이 무진만 노려요. 닿지 않는 적은 공격을 멈춰요' },
      shield: { who: 'mujin', name: '막아서기', ap: 1, r: 0, shape: 'self', cd: 2, desc: '옆에 붙은 동료가 맞을 공격을 대신 받아요. 피해는 절반' }
    },
    branches: {
      smash: { name: '파쇄', stat: '근력', c: '#f2702a', lv: ['연타의 마지막 타격이 적을 한 칸 밀어내요', '부딪힌 적이 훨씬 크게 다쳐요'] },
      dash: { name: '질주', stat: '민첩', c: '#ffd27a', lv: ['이동이 한 칸 늘어요', '적을 쓰러뜨리면 행동력이 1 돌아와요'] },
      read: { name: '간파', stat: '감각', c: '#8ff7ee', lv: ['간파의 반격이 치명타로 들어가요', '매 전투를 간파 준비된 채로 시작해요'] },
      crystal: { name: '결정', stat: '의지', c: '#4fa8ff', lv: ['결정 파동이 한 칸 더 멀리 퍼져요', '파동에 맞은 적의 다음 공격이 약해져요'] }
    },
    foes: {
      spider: { name: '거미 잔영', hp: 21, atk: 8, mov: 4, exp: 15, core: 1, kind: ['bite', 'leap'] },
      wraith: { name: '가면 잔영', hp: 18, atk: 9, mov: 3, exp: 17, core: 1, kind: ['orb'] },
      brute: { name: '선로 잔영', hp: 120, atk: 17, mov: 3, exp: 80, core: 6, kind: ['slam', 'charge'], big: 1 },
      blind: { name: '눈먼 잔영', hp: 22, atk: 11, mov: 3, exp: 15, core: 1, kind: ['sound'], tip: '보지 못하고 소리로 쫓아와요. 움직이지 않으면 지나쳐요' },
      chainer: { name: '쇠사슬 잔영', hp: 30, atk: 9, mov: 3, exp: 22, core: 2, kind: ['chain', 'bite'], tip: '네 칸 안의 한 사람을 사슬로 한 칸 끌어당겨요. 무진은 끌려가지 않아요' }
    },
    foeTips: { spider: '멀리서 덮쳐요. 물리면 독에 걸려요. 벽에 부딪히게 하세요', wraith: '한 줄로 저주 구슬을 쏴요. 기둥 뒤에 숨으면 막혀요', brute: '껍질이 단단해요. 전류 선로와 폭발 결정으로 잡으세요', queen: '예고에 맞는 기술로 균열을 채우면 쓰러져요' },
    intents: { sound: '소리 사냥', chain: '사슬 당기기', bite: '물기', leap: '덮치기', orb: '저주 구슬', slam: '내려찍기', charge: '돌진' },
    items: {
      bandage: { name: '붕대', heal: 16, price: 3, desc: '체력을 16 채워요' }, ampoule: { name: '진통 앰플', heal: 40, price: 8, desc: '체력을 40 채워요' },
      antidote: { name: '해독제', cure: 1, price: 4, desc: '거미 독을 없애요' }, smoke: { name: '연막탄', smoke: 1, price: 6, desc: '이번에 오는 공격의 피해가 절반이 돼요' }, candy: { name: '각성 사탕', candy: 1, price: 10, desc: '하진의 기술 대기를 1 줄여요' }
    },
    gear: {
      bar: { name: '쇠지렛대', slot: 'weapon', atk: 0, desc: '늘 쥐던 그 지렛대' }, fang: { name: '여왕의 송곳', slot: 'weapon', atk: .30, poison: 1, desc: '공격력 30% 추가, 맞은 적은 독', make: { gland: 1, silk: 4 } },
      jacket: { name: '반사띠 작업 점퍼', slot: 'body', def: 0, desc: '형광 띠가 달린 작업복' }, guard: { name: '선로 보호대', slot: 'body', def: .22, firm: 1, desc: '받는 피해 22% 감소, 밀려나지 않아요', make: { iron: 6 } },
      charm: { name: '결정 부적', slot: 'charm', cd: 1, desc: '결정 파동의 대기가 1 줄어요' },
      bag: { name: '고물 공구 가방', slot: 'maru', desc: '마루의 전 재산' }, gun: { name: '개조 조명탄 발사기', slot: 'maru', flare: 1, desc: '조명탄이 한 칸 더 넓게 터져요', make: { iron: 4, silk: 2 } }
    },
    mats: { silk: '거미줄 실', iron: '선로 철편', gland: '여왕의 독샘', mush: '흑역 버섯' },
    /* 미숙 이모의 식사: 다음 전투 한 번. 한 번에 하나 */
    meals: { soup: { name: '국밥', price: 4, desc: '모두 최대 체력 15% 증가' }, tteok: { name: '매운 떡볶이', price: 5, desc: '첫 턴에 모두 행동력 1 추가. 보스전은 기세 2 추가' }, punch: { name: '식혜', price: 5, desc: '하진이 맞을 첫 공격을 한 번 피해요' }, rice: { name: '결정 볶음밥', price: 8, desc: '돌발 발동 확률 8% 증가', lock: 'mush' } },
    /* 봉 영감의 탕약: 다음 전투 한 번 */
    tonics: { anti: { name: '해독 탕약', price: 5, desc: '거미 독에 걸리지 않아요', lock: 'gland' }, mend: { name: '보약', price: 6, desc: '체력을 채우는 효과가 50% 커져요' } },
    needle: 10,
    quests: {
      dad: { name: '아빠를 찾아 주세요', by: '솔', main: 1, text: '폐역 안쪽에서 곽도윤을 찾아 데려오기' },
      iron: { name: '쓸 만한 쇠', by: '도철', text: '선로 철편 6개 모으기', need: s => [Math.min(6, s.mats.iron + (s.gear.owned.includes('guard') ? 6 : 0)), 6], gain: '결정핵 12개', give: s => { s.cores += 12; } },
      box: { name: '잃어버린 상자', by: '마루', text: '승강장에서 배송 상자 찾기', need: s => [s.flags.box ? 1 : 0, 1], gain: '결정 부적, 마루의 덫 하나 더', give: s => { s.gear.owned.push('charm'); s.gear.charm = 'charm'; s.trust = Math.max(s.trust, 2); } },
      tower: { name: '탑 불빛', by: '곽 할매', text: '결정핵 20개를 급수탑 연료로 내기', need: s => [Math.min(20, s.cores), 20], gain: '붕대 5개', give: s => { s.cores -= 20; s.items.bandage += 5; } },
      mush: { name: '버섯 좀 따 와', by: '미숙 이모', text: '어둠 상가에서 흑역 버섯 5개 모으기', need: s => [Math.min(5, s.mats.mush), 5], gain: "새 식사 '결정 볶음밥'", give: s => { s.mats.mush -= 5; } },
      tube: { name: '진공관 하나만', by: '강토', text: '승강장에서 방송 장비 부품 찾기', need: s => [s.flags.tube ? 1 : 0, 1], gain: "'새벽 방송' 음악과 적 도감 전체", give: s => { s.flags.book = 1; } },
      gland: { name: '독샘 조금 남겨 오게', by: '봉 영감', text: '여왕의 독샘 1개 가져오기', need: s => [Math.min(1, s.mats.gland), 1], gain: '해독 탕약을 늘 살 수 있음', give: s => { s.mats.gland--; } },
      proof: { name: '증빙 제출', by: '한 주임', text: '잔영 30마리 처치 기록', need: s => [Math.min(30, s.kills), 30], gain: '임시 사냥 허가증, 결정핵 15개', give: s => { s.cores += 15; s.flags.permit = 1; } }
    },
    /* 전장: # 기둥 c 상자 g 개찰구 칸막이 x 폭발 결정 o 고치 p 제어반 s 알 주머니 d 진열대 h 살펴볼 곳 k 시동 장치 T 객차 / 바닥: v 깨진 유리 r 전류 선로 w 물웅덩이 e 출구 . 바닥
       판마다 규칙이 달라요. fall 무너지는 천장, hold 버티기, armor 단단한 적과 굴러오는 객차, web 번지는 거미줄, dark 어둠과 소리, cars 움직이는 열차 */
    maps: {
      pro: { art: 2, name: '무너진 선로', rule: '천장이 무너져요. 피하면서 출구로', rows: ['....#....', '........e', 'rrrrrrrrr', '..w......', '.ww..c...', '.........', '#.......#'], party: [[1, 5]], exp: 14, foes: [['spider', 5, 3], ['spider', 7, 5]], solo: 1, guide: 1, exit: 1, fall: 3, log: 2, soft: .65, music: 'pro' },
      gate: { art: 3, name: '개찰구', rule: '길목은 둘뿐. 셔터가 내려올 때까지 버티기', rows: ['..p#g.#..', '.w.......', '.ww.g....', '....g....', '....g..w.', '..#...ww.', '.p..g.c..'], party: [[1, 3], [1, 5]], exp: 24, foes: [['spider', 6, 1], ['wraith', 7, 3], ['spider', 7, 6]], more: { 2: [['spider', 8, 5], ['spider', 8, 1]], 3: [['wraith', 8, 6], ['spider', 8, 3]], 4: [['spider', 8, 5], ['spider', 8, 0]], 5: [['wraith', 8, 2], ['spider', 8, 6]] }, flow: [['spider', 8, 5], ['spider', 8, 1], ['wraith', 8, 3]], cap: 6, hold: 5, jam: 2, music: 'gate' },
      mall: { art: 4, name: '어둠 상가', rule: '두 칸 앞만 보여요. 소리를 내면 쫓아와요', rows: ['..d...#..', '.v..h..v.', '...d...d.', '..v..v...', '..v.d..h.', '.d....v..', 'd...h#..d'], party: [[0, 3], [0, 4], [1, 3]], exp: 10, foes: [['blind', 5, 2], ['blind', 7, 3], ['blind', 4, 5]], dark: 2, wake: [['spider', 8, 1], ['wraith', 8, 5], ['blind', 8, 3], ['spider', 0, 0]], wake2: [['spider', 8, 2], ['wraith', 0, 6]], drop: 'mush', music: 'mall' },
      platform: { art: 1, name: '승강장', rule: '껍질이 단단해요. 선로와 결정으로 잡기', target: 'brute', armor: .6, rows: ['..#....c.', '.c...x...', '......ww.', 'rrrr.rrrr', '..w......', '#..x....#', '....c..x.'], party: [[1, 5], [1, 6], [0, 5]], exp: 28, foes: [['brute', 5, 1], ['wraith', 8, 5], ['spider', 6, 4]], more: { 2: [['spider', 8, 2]], 3: [['spider', 8, 4]], 4: [['spider', 0, 2], ['wraith', 8, 0]], 8: [['spider', 0, 0], ['spider', 8, 6]] }, plus: [['spider', 8, 1], ['wraith', 7, 6]], music: 'platform' },
      train: { art: 5, name: '멈춘 열차', rule: '시동을 걸고, 어둠이 삼키기 전에 오른쪽 끝까지', rows: ['..c...#.e', '.....c..e', '..#.....e', 'k.TTT...e', '....c...e', '.c....#.e', '...#....e'], party: [[7, 3], [7, 2], [7, 4]], exp: 20, foes: [['chainer', 2, 5], ['spider', 4, 1], ['wraith', 1, 1]], more: { 3: [['spider', 5, 6]] }, wake: [['chainer', 8, 0], ['spider', 6, 6]], after: { 2: [['wraith', 8, 6]], 3: [['spider', 0, 3], ['chainer', 7, 0]], 5: [['spider', 8, 5]] }, cars: 2, music: 'cars' },
      tunnel: { art: 2, name: '선로 터널', rule: '거미줄이 번지기 전에 셋을 구해 출구로', rows: ['..o.#..o.', '....w.sw.', 'rrrrrrrrr', '..w...#..', '.ww..x...', '..s.c....', '#..o....e'], party: [[0, 1], [0, 3], [1, 0]], exp: 45, foes: [['spider', 3, 1], ['wraith', 7, 4], ['spider', 4, 6], ['spider', 6, 3], ['wraith', 5, 1]], more: { 2: [['spider', 0, 4]], 3: [['wraith', 8, 3], ['spider', 0, 3]], 4: [['brute', 8, 4]], 5: [['spider', 8, 0], ['spider', 3, 0]], 6: [['wraith', 1, 5]], 8: [['spider', 5, 0], ['spider', 8, 5]] }, rescue: 1, limit: 11, web: 3, plus: [['spider', 7, 1], ['wraith', 4, 1], ['spider', 2, 5]], nest: [[8, 1], [0, 5], [5, 0]], swap: [6, 0, 5], music: 'tunnel' }
    },
    /* 돌발 발동: p 처음 확률, up 안 터질 때마다 오르는 폭, cap 위쪽 한계 */
    luck: { item: { p: .16, up: .08, cap: .50, name: '특수 아이템' }, assist: { p: .18, up: .07, cap: .45, name: '동료 난입' }, cover: { p: .28, up: .08, cap: .50, name: '대신 막기' }, dodge: { p: .15, up: .07, cap: .38, name: '자동 회피' }, repair: { p: .22, up: .06, cap: .45, name: '임시 수리' }, log: { name: '로그 개입' }, now: { p: .25, up: .08, cap: .55, name: '지금이에요' }, guard: { p: .35, up: .08, cap: .60, name: '내 뒤로' } },
    finds: { shard: { name: '깨진 결정 조각', c: '#4fd8d2', desc: '행동력 +1' }, lens: { name: '관측자의 파편', c: '#8ff7ee', desc: '하진의 기술 대기가 모두 풀림' }, yarn: { name: '실타래 덩어리', c: '#e8eef0', desc: '가까운 적 하나를 묶음' }, kit: { name: '응급 키트', c: '#9df07a', desc: '모두 체력 25% 회복' }, venom: { name: '독 앰플', c: '#c08cff', desc: '다음 공격에 독' } },
    drops: { spider: ['silk', .45], wraith: ['silk', .25], brute: ['iron', 1, 4], chainer: ['iron', .6], blind: ['mush', .9] },
    boss: { name: '거미여왕', hp: 445, atk: 15 }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = D; else root.DATA = D;
})(typeof window !== 'undefined' ? window : globalThis);
