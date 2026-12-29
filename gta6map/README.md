# 레오니다 공략 지도 (GTA 6 스토리 모드)

이벤트, 파밍 자리, 희귀 차량, 특별 총기를 한국어 공략과 함께 보여 주는 웹앱이에요.

**바로 열기: <https://r2d209git.github.io/games/gta6map/app/>**

> 팬이 만든 비공식 지도예요. Rockstar Games, Take-Two Interactive와 관계가 없고 승인이나 후원을 받지 않았어요. Grand Theft Auto와 게임 속 이름, 로고, 지도의 권리는 각 권리자에게 있어요. 게임 그림과 화면 사진은 넣지 않았어요.

## 할 수 있는 것
- 핀 8,862곳을 45가지 종류로 골라 보고 이름, 지역, 종류로 찾기
- 핀을 눌러 공략 읽기, 종류별 공략 한 장으로 보기
- 희귀 차량과 특별 총기만 따로 보고 성능 수치를 나란히 비교하기
- 찾은 것 표시하기. 표시는 지금 쓰는 브라우저에만 저장돼요

## 폴더
- `app/` 웹앱 전부: index.html, app.js, meta.js(종류와 요약), points.json(핀), base.json(지형), stats.json(성능)
- `data/ko/` 한국어 공략 글
- `data/stats/` 차량과 총기 성능, 희귀 차량 이름, 가격
- `src/` 자료를 합치고 앱 자료를 만드는 스크립트와 시험
- `LICENSES.md` 자료마다의 출처와 이용 조건

## 내 컴퓨터에서 열기
파일을 바로 두 번 누르면 자료를 읽지 못해요. 이 폴더에서 `python3 -m http.server`를 켜고 <http://localhost:8000/app/>을 여세요.

## 다시 만들기
1. `python3 -I src/merge.py <Open GTA 6 Map 폴더> <GTA6Help 자료 폴더> merged.json`
2. `python3 -I src/build.py merged.json <Open GTA 6 Map 폴더> <이 폴더>`
3. jsdom과 @napi-rs/canvas가 있는 폴더에서 `node src/test.mjs <app 폴더> <그림 폴더> 390 844` (끝에 dark를 붙이면 어두운 화면, 앞에 DB=1을 붙이면 저장 시험)

## 이용 조건
자료마다 조건이 달라요. **성능 자료(`data/stats/`, `app/stats.json`)는 비영리로만** 쓸 수 있어요. 자세한 것은 [LICENSES.md](LICENSES.md)에 있어요. 직접 만든 코드의 라이선스는 아직 정하지 않았어요.

## 한계
- 게임에서 직접 확인하지 않은 위치예요. 공개 자료 둘을 맞춰 봤고, 틀린 자리가 있을 수 있어요
- 실측 최고 속도, 연사 속도, 배와 비행기 성능은 대부분 없어요
- 온라인 모드는 다루지 않아요
- 자료 기준일은 2026년 12월 29일이에요
