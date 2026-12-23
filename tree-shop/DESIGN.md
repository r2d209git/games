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
