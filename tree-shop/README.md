# 반짝반짝 트리 가게

장식을 셋씩 맞춰 동물 손님의 주문을 채우고, 마을의 큰 트리에 불을 켜는 퍼즐 게임. 휴대폰 브라우저에서 바로 돈다.

바로 하기: <https://r2d209git.github.io/games/tree-shop/>

## 하는 법

- 이웃한 장식을 **밀거나**, 두 개를 차례로 **톡 치면** 자리가 바뀐다. 같은 장식이 셋 이상 이어지면 모인다.
- 정해진 움직임 안에 주문을 채우면 트리에 전구가 하나 켜진다. 모두 40판.
- 특수 장식은 옆 장식과 바꾸거나, 두 번 톡 치면 터진다.

| 모양 | 특수 장식 | 하는 일 |
|---|---|---|
| 한 줄로 넷 | 꼬마전구 줄 | 가로 또는 세로 한 줄을 치운다 |
| ㄱ, ㅗ, + | 선물 폭죽 | 둘레를 터뜨린다 |
| 네모로 넷 | 눈덩이 | 민 쪽으로 굴러간다 |
| 한 줄로 다섯 | 스노볼 | 바꾼 장식을 모두 모은다 |

- 장식을 모으면 **온기**가 찬다. 온기 하나로 집게, 바꿔 걸기, 흔들기를 한 번 쓴다.
- 키보드: 방향키로 옮기고 엔터로 고른다.
- 하트 제한, 결제, 광고, 추적이 없다. 진행은 이 브라우저에만 저장된다(`treeshop.v1`).

## 개발

빌드도 런타임 의존성도 없다. `js/engine.js`는 화면을 모르는 순수 규칙이고, `js/board.js`가 그것을 보여 준다. 약속은 `DESIGN.md`에 있다.

```bash
npm start                               # http://127.0.0.1:8080
npm test
node tools/balance.mjs --games 400      # 판마다 봇의 승률
```

## 음악

Kevin MacLeod (incompetech.com), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 마을 "Frost Waltz", 1층부터 "Divertimento K131", "Winter Chimes", "Up on a Housetop", "Suave Standpipe", "Daily Beetle", "Fairytale Waltz", "Enchanted Journey", "The Snow Queen", "Dance of the Sugar Plum Fairy". 길이와 음량을 다듬었다. **출처 표시는 라이선스 조건이므로 이 절과 설정 화면의 표시를 지우지 않는다.** 그림과 효과음은 모두 코드로 만들었다.
