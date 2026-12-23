# 반짝반짝 트리 가게 — 설계서 (모든 agent의 공통 약속)

세 개 맞추기 퍼즐. 크리스마스 장식 가게 주인이 동물 손님의 주문을 채우고, 한 판을 깰 때마다 마을 큰 트리에 전구가 하나 켜진다.
빌드 없음, 바닐라 ES 모듈, 런타임 의존성 0. 모바일 세로(390×844)가 기준이고 데스크톱·가로도 된다. 모든 화면 문구는 한국어.

## 지킬 것
- **오리지널이어야 한다.** 캔디크러시를 비롯한 다른 게임의 이름, 그림, 캐릭터, 레벨 배치, 문구, 소리, 화면 구성을 옮기거나 흉내 내지 않는다. 사탕, 구불구불한 레벨 길, "Sweet!" 류의 외침 금지.
- **종교 소재 금지.** 십자가, 아기 예수, 천사, 교회, 성가(聖歌) 없음. 겨울, 선물, 트리, 가게의 정취로 만든다.
- 하트 제한, 결제, 광고, 외부 추적 없음. 외부 CDN·글꼴·이미지 요청 없음. 그림은 모두 코드로 직접 그린다.
- 저장 키는 `treeshop.v1`. 같은 주소의 다른 게임과 섞이지 않게 한다.
- 자기 파일만 고친다. 남의 파일에 문제가 있으면 자기 보고서에 적는다. 이 폴더 밖은 읽기만. git push 금지. 서버는 127.0.0.1에만 띄우고, 끝나면 자기가 띄운 것만 끈다.
- 보고는 `docs/report-<이름>.md`에 짧게: 만든 것, 직접 확인한 것, 확인하지 못한 것.

## 룩앤필: "눈 오는 밤, 불 켜진 진열장"
바깥은 짙은 남청 밤과 눈, 안쪽은 호박색 등불이 비추는 나무 선반. 장식은 손으로 깎아 칠한 나무 장난감처럼 도톰하고 둥글다. 유리 사탕 같은 광택이 아니라 **무광 물감 + 가장자리 따뜻한 반사광**.
색: 밤 #16243f, 눈빛 #f3f0e6, 등불 #ffc25c, 전나무 #2f6b4f, 열매 #c8413b, 나무 #8a5a3b, 진한 나무 #4e3023, 하늘 #7fb4d6.

## 장식 (KINDS 순서 고정) — 모양과 색이 모두 달라야 하고, 색을 못 가려도 윤곽만으로 구별돼야 한다
0 bauble 유리 방울(빨강, 원) · 1 tree 꼬마 트리(초록, 세모) · 2 bell 종(금색, 종 모양) · 3 flake 눈송이(하늘색, 육각 별) · 4 cookie 진저 쿠키(갈색, 사람 모양) · 5 sock 양말(크림+보라, ㄴ자)

## 특수 장식 (SPECIALS) — kind 색을 유지한 채 덧입힌다 (globe만 kind -1)
rowlights 가로 꼬마전구 줄(4개 가로) · collights 세로 꼬마전구 줄(4개 세로) · gift 선물 폭죽(ㄱㅗ+ 모양) · snowball 굴러가는 눈덩이(2×2, 민 쪽으로 굴러 벽에서 터짐) · globe 스노볼(5개 일렬)

## 방해물
frost 서리(1~2겹, 그 칸을 지우면 녹음) · box 포장 상자(1~2겹, 옆에서 맞추면 뜯김, 칸을 차지함) · tied 리본에 묶인 장식(못 움직임, 맞추면 풀림)

## 엔진 `js/engine.js` (작성 완료, 담당 levels)
`createGame(level, seed)`, `swap(state,a,b)`, `tap(state,i)`, `useTool(state,tool,a,b)` → `{state, steps, ok}`. 상태는 불변으로 다룬다. steps의 t: swap nope fire clear fall turn shuffle win end. 자세한 모양은 코드를 본다. 칸 번호 i = y*w + x.

## 모듈 약속 (이름과 인자를 바꾸지 않는다)
**js/art/pieces.js** (art)
- `createAtlas(cellPx)` → `{ draw(ctx, {kind, sp, tied}, x, y, {scale=1, sx=1, sy=1, rot=0, alpha=1, glow=0}={}) , drawCell(ctx, {on, frost, box}, x, y), size }`. x,y는 칸 중심, 단위는 cellPx와 같은 장치 픽셀. 모든 조각은 미리 오프스크린에 그려 두고 drawImage만 한다(64칸 60fps).
- `iconOf(what, px)` → canvas. what은 KINDS 이름, SPECIALS 이름, 'frost', 'box', 'tongs', 'hands', 'shake', 'star', 'warmth'.

**js/art/effects.js** (art)
- `createEffects({reducedMotion})` → `{ pop(x,y,kind,size), ice(x,y,size), paper(x,y,size), ribbon(x,y,size), beam(look, from:{x,y}, points:[{x,y}], size, dir), text(str,x,y,size), confetti(w,h), update(dt), draw(ctx), clear(), busy }`. look은 특수 장식 이름 또는 'cross' 'roll' 'all'. 입자는 300개를 넘지 않는다.

**js/art/scenes.js** (scenes)
- `drawShop(ctx, w, h, t, {tier})` 결투장 뒤 가게 배경(정적인 부분은 캐시). `drawTown(ctx, w, h, t, {lit, total, current, scroll})` 큰 트리가 선 마을. `bulbAt(n, w)` → `{x,y}` n번(1부터) 전구의 트리 좌표(스크롤 전, 손가락 크기로 서로 44px 이상 떨어짐), `treeHeight(w, total)`.
- `drawCustomer(ctx, id, x, y, size, {mood:'wait'|'happy'|'sad', t})` 손님 id: `rabbit bear fox owl penguin hedgehog deer mouse`. 저마다 털모자·목도리 등 옷차림이 다르다.

**js/levels.js** (levels)
- `LEVELS` 40판: `{ id(1~40), customer, kinds(4~6), moves, map(줄 문자열 배열), goals:[{what,n}], stars:[점수2별, 점수3별], talk:'손님의 주문 한마디', teach?:'규칙 한두 문장' }`. what은 KINDS 이름 | 'frost' | 'box'. map은 폭 6~8, 높이 6~9. 글자는 엔진 주석 참고.

**js/audio.js** (audio)
- `createAudio()` → `{ unlock(), music(id|null), sfx(name, {chain=1, kind=0}={}), setVolume({music, sfx}), suspend(), resume(), CREDIT }`. 곡 id: `town`, `shop1`, `shop2`, `shop3`. 소리 이름: pick swap nope pop frost box ribbon lights gift roll globe make shuffle tool star win lose button bulb.

**index.html, css/, js/main.js, js/board.js, js/screens.js, js/save.js** (lead)

## 모바일 웹이 1순위 (사용자 확인)
휴대폰의 Safari·Chrome·삼성 인터넷에서 주소로 바로 연다. 폭 320~430, 노치와 홈 막대(safe-area), 주소창이 접히는 높이(dvh)를 견딘다. 조작은 한 손가락 밀기와 톡 치기뿐이고 단추는 44px 이상. hover에 기대지 않는다. DPR은 2까지만 그리고, 중급 폰에서 한 프레임 8ms 이하. 첫 화면에 받는 양은 곡을 빼고 300KB 이하. Safari에 없는 기능(ctx.filter, OffscreenCanvas 의존, navigator.vibrate 의존)은 쓰지 않거나 없어도 되게 한다.

# 2판: 아홉 층 (사용자 요청: "층마다 배경·음악·아이템이 차이가 없어 지루하다. 새 퍼즐 요소도 단계마다 더해져야 한다")
층의 정의는 `js/floors.js`(lead)가 정본이다. **층이 바뀌면 한눈에 다른 곳이어야 한다.** 오리지널·비종교·모바일 우선 규칙은 그대로다.

## 엔진 (담당 levels)
기존 규칙, 함수, steps는 그대로 두고 더한다. 상태에 `v: 2`. 새 규칙이 없는 판은 전과 똑같이 돈다.
맵 글자: `c` 코코아 잔 · `l` 등불(3번) · `a` 오로라 장식 · `s` 눈더미 · `0`~`5` 별자리 칸(그 번호의 장식). 벨트는 레벨의 `belts: [{y, dir: 1|-1}]`.
- 칸: `{on, frost, box, lamp, drift, mark, piece}`. lamp는 남은 횟수(0이면 없음), drift는 true/false, mark는 장식 번호 또는 null(켜지면 null이 되고 `starred: true`).
- 조각: `{id, kind, sp, tied, item, shift}`. 코코아 잔은 `item:'cocoa', kind:-1`: 바꿔 옮길 수는 있으나(옮긴 결과 짝이 생길 때만) 짝이 안 되고 터지지도 않는다. 자기 줄의 가장 아래 있는 칸에 닿으면 배달된다. shift는 오로라 장식.
- 등불과 눈더미는 칸을 차지하고 상자처럼 낙하를 막는다. 옆에서 맞추거나 특수 장식이 닿으면 등불 횟수가 준다(clear 하나에 한 번). 0이 되면 등불이 가로세로 한 줄을 비추고 사라진다. 눈더미는 한 번에 치워지고, 한 수 동안 하나도 안 치웠으면 이웃한 보통 장식 한 칸으로 번진다(특수·묶인·코코아 칸 제외).
- 한 수의 끝 순서: 치우고 떨어지기 → 배달 → 벨트 → 오로라 → 눈더미 → 생긴 짝 처리 → 막힘 검사. 도구를 쓸 때는 벨트·오로라·눈더미가 움직이지 않는다. 벨트 줄은 막는 칸(상자·등불·눈더미·없는 칸·묶인 장식)이 없는 줄에만 둔다.
- 새 steps: `{t:'deliver', items:[{i,id}], view}` · `{t:'belt', moves:[{id,from,to}]}`(끝에서 반대쪽으로 도는 조각도 from,to로) · `{t:'aurora', changed:[{i,id,kind}]}` · `{t:'drift', grown:[{from,i,id}], view}` · 등불은 `{t:'fire', look:'lantern', i, cells}` 뒤에 clear.
- clear에 더하는 것: `lamps:[{i,left}]`, `drifts:[i]`, `marks:[i]`. view.cells에 `lamp, drift, mark, starred`.
- 주문 이름에 더하는 것: `cocoa`, `lamp`, `drift`, `star`.
- 코코아 잔이나 별자리 때문에 도저히 못 깨는 판이 생기지 않아야 한다.

## 그림 약속 (담당 art)
- `createAtlas(cellPx, set)`, `iconOf(what, px, set)`. set은 floors.js의 장식 이름 여섯. 안 주면 1층. what이 KINDS 이름이면 set의 같은 자리 그림을 준다. 새 장식은 48종.
- `atlas.draw(ctx, {kind, sp, tied, item, shift}, …)`: item 'cocoa'는 김 나는 머그잔 쟁반, shift는 오로라 빛 테두리. `atlas.drawCell(ctx, {on, frost, box, lamp, drift, mark, starred}, x, y)`: on은 바닥(여기에 mark·starred 그림 포함), 나머지는 위에 덮는 것. `atlas.drawBelt(ctx, x0, y, cells, dir, phase)`: x0,y는 첫 칸의 중심, phase 0~1.
- iconOf에 더하는 what: `cocoa lamp drift star_mark belt aurora`, 그리고 장식 이름 자체(`'teddy'` 등).
- effects에 더하는 것: beam의 look `'lantern'`, `snow(x,y,size)`(눈더미 치움), `spark(x,y,size)`(별자리 켜짐), `steam(x,y,size)`(코코아 배달).
- 같은 층의 여섯이 44px에서 색과 윤곽 모두로 구별돼야 한다. 자리의 색 계열(빨강 초록 금색 하늘 갈색 보라)을 지킨다. 여는 데 걸리는 시간이 늘지 않게 그 층의 여섯만 굽는다.

## 장면 약속 (담당 scenes)
- `drawShop(ctx, w, h, t, {floor})` floor 1~9: 색만이 아니라 **장소, 시간대, 빛, 가구, 움직이는 것**이 모두 달라야 한다(예: 연못은 야외 빙판과 버드나무, 공방은 톱니와 기차, 오로라 언덕은 하늘에 빛의 커튼, 전망대는 돔과 은하수). 가운데 판이 놓이는 곳은 차분하게.
- `drawTown`: 층이 바뀔 때 트리와 뒤 배경이 함께 달라진다. 아래 골목에서 위 별하늘까지 고도가 오르는 느낌. 층마다 가지의 장식·잎빛·눈의 양이 다르고, 아직 못 간 층은 옅은 안개로 가려 궁금하게. 전구 자리(bulbAt)는 바꾸지 않는다. 층 경계의 y를 주는 `floorBand(id, w)` → `{top, bottom}`을 더한다.

## 소리 약속 (담당 audio)
- 곡 id: `town`, `floor1`~`floor9`. 층마다 악기와 빠르기가 확실히 다르게. 효과음에 더하는 이름: `deliver belt aurora lamp drift star_on floor`(새 층이 열리는 소리, 1.5초 이내).

# 3판: 9층은 산타의 썰매 출발장 (사용자 요청)
별빛 전망대를 없애고, 산타와 썰매 사슴이 선물을 싣고 떠나는 눈 덮인 출발장으로 바꾼다. 9층 말고는 바꾸지 않는다. 정본은 `js/floors.js`.
- **산타**는 민담의 산타를 우리 식으로 새로 그린다: 둥근 몸, 발목까지 오는 베리색 긴 외투에 금빛 별 단추, 크림색 털, 초록 벙어리장갑, 눈썹까지 덮는 풍성한 흰 수염. 광고나 영화의 산타를 닮게 하지 않는다.
- **도담이**는 우리만의 썰매 사슴이다: 짙은 밤색 털, 이마의 흰 별무늬, 크림색 주둥이와 **까만 코**, 민트색 목도리, 한쪽 뿔에 건 작은 금방울. 빨간 코나 빛나는 코, 루돌프라는 이름과 그 이야기는 원작이 있는 캐릭터이므로 쓰지 않는다. 다른 사슴들의 이름도 기존 작품에서 가져오지 않는다. 원래 있던 손님 `deer`와도 또렷이 달라야 한다.
- 규칙(엔진의 star)은 그대로이고 보이는 이름만 '별자리' → '별길'이다. 하늘에 썰매가 날아갈 길을 켠다는 뜻이다.
- 새 손님 id: `dodam`, `santa`. 38·39판은 도담이, 40판은 산타가 주문한다.
