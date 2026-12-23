# scenes 보고

## 만든 것
- `js/art/scenes.js`(입구), `town.js`(트리와 마을), `shop.js`(가게), `customers.js`(손님 여덟), `scene-kit.js`(공용 붓)
- `tests/scenes.test.js`, `docs/scenes-preview.html`(주소로 고르기: `?view=town&lit=12&scroll=0&t=1.2&ui=0`, `view=shop&tier=2`, `view=customers`)

## lead가 쓸 때
- 좌표는 CSS 픽셀, `t`는 **초**. `ctx`에 `scale(dpr, dpr)`을 건 채로 부른다. 배경은 dpr이 3이어도 2배까지만 그린다.
- `drawTown`: `lit`은 깬 판 수(1번부터 차례로 켜짐), `current`는 지금 할 판 번호(없으면 `null`). 화면 y = `bulbAt(n, w).y - scroll`.
- 약속에 더한 것: `scrollFor(n, w, h, total=40)`은 n번 전구가 보이는 scroll을 준다. 끌기의 끝은 `treeHeight(w, 40) - h`. 화면이 트리보다 길면 이 값이 음수이고, 그대로 넘기면 된다. `CUSTOMERS`는 손님 id 목록.
- `drawShop`의 `tier`는 0~3(갈색, 초록, 자주, 남색). `screens.js`가 이미 넘기는 `floor((id-1)/10)`에 맞췄다. 벗어난 값은 가까운 쪽으로 맞춘다.
- `drawCustomer`의 (x, y)는 그림 한가운데, `size`는 한 변. 모르는 id는 오류를 낸다.
- 움직임 줄이기 설정이면 `t`를 고정해서 넘기면 모두 멈춘다.
- 별 위로 노치와 상단 바 자리를 약 100px 비워 두었다.

## 직접 확인한 것
- 390×844, 844×390, 1440×900을 캡처해 보며 세 번 넘게 다듬었다. 320×568, 390×740도 보았다.
- 폭 320~1920 열 가지에서 전구끼리 44px 이상 떨어지고 누를 자리가 화면 안에 든다(테스트).
- 가짜 캔버스로 마을(전구 0·1·39·40개, 끝을 넘긴 scroll, 트리보다 긴 화면), 가게 네 단계, 손님 여덟×표정 셋을 그려 오류와 `save`/`restore` 짝을 검사한다. `Array.at`처럼 Safari 15 초기 버전에 없는 기능은 쓰지 않는다.
- 외부 요청 0건. 제 모듈 다섯은 합쳐서 gzip 약 18KB.
- 한 프레임(GPU 없는 headless chromium, 780×1688 픽셀): 가게 약 2ms, 손님 0.6~0.7ms, **마을 약 10~12ms**.
- 마을을 처음 그릴 때 약 180ms, 전구가 새로 켜질 때 약 60ms가 한 번 든다. 마을을 열기 전이나 화면이 바뀌는 틈에 한 번 그려 두면 끊김이 가려진다.

## 확인하지 못한 것
- 실제 휴대폰(Safari, 삼성 인터넷)에서 띄워 보지 못했다. 마을은 위 환경에서 목표 8ms를 넘었다. 시간 대부분이 화면 칠하기라 GPU가 있는 폰에서는 줄 것으로 보지만, 실제 기기에서 재야 한다.
