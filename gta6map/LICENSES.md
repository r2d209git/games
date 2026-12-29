# 자료 출처와 이용 조건

한 가지 라이선스로 묶인 폴더가 아니에요. 아래 표의 조건을 파일마다 따로 따라 주세요. 조건은 2026년 12월 29일에 각 출처에서 확인했어요.

| 파일 | 내용 | 출처 | 조건 |
|---|---|---|---|
| `app/base.json` | 땅, 길, 철도 | Open GTA 6 Map | CC BY 4.0 |
| `app/areas.json` | 구역 경계 어림 | GTA VI Landmarks Data, Open GTA 6 Map, GTA6Help의 지역 이름과 위치에서 계산 | CC BY 4.0 |
| `app/points.json`, `data/ko/` | 핀 위치, 이름, 공략 글 | Open GTA 6 Map, GTA6Help, GTAVIMap | Open GTA 6 Map과 GTA6Help에서 온 부분은 CC BY 4.0, GTAVIMap에서 온 부분은 아래의 GTAVIMap 조건 |
| `app/stats.json`, `data/stats/` | 차량과 총기 성능, 세트, 가격 | The Games Wiki와 아래에 적은 곳 | CC BY-NC-SA 4.0 (`vehicles_mit.txt`는 MIT) |
| `app/pics.js`의 차와 무기 그림(v, w), `src/pics.mjs` | 종류를 알아보게 직접 그린 그림 | 이 저장소 | 아직 정하지 않음 |
| `app/pics.js`의 아이콘(i) | 종류 아이콘 | Phosphor Icons | MIT |
| `app/index.html`, `app/app.js`, `app/meta.js`, `src/` | 직접 만든 코드와 종류별 공략 글 | 이 저장소 | 아직 정하지 않음 |

`points.json`의 핀마다 `q` 값이 출처를 알려 줘요. `o`는 Open GTA 6 Map, `g`는 GTA6Help에서 받은 자료(GTAVIMap 또는 GTA6Help), `og`는 둘이 겹친 자리예요. 핀의 지역 이름(`p`)은 아래의 GTA VI Landmarks Data로 어림한 구역에 맞췄어요.

## Open GTA 6 Map
- 표기: Map data from [Open GTA 6 Map (fbritoferreira)](https://github.com/fbritoferreira/gta6), CC BY 4.0
- 라이선스: <https://creativecommons.org/licenses/by/4.0/> ([원본의 LICENSE](https://github.com/fbritoferreira/gta6/blob/HEAD/LICENSE))
- 바꾼 것: 이름과 설명을 한국어로 옮기고 다듬음, 종류를 다시 나눔, 다른 자료와 위치를 맞춤, 지형 선을 단순하게 줄임

## GTA VI Landmarks Data (GTADB)
- 표기: [GTA VI Landmarks Data](https://map.gtadb.org), CC BY 4.0. GTA6Help를 거쳐 받음
- 라이선스: <https://creativecommons.org/licenses/by/4.0/>
- 바꾼 것: 건물 위치와 구역 이름만 써서 구역 경계를 어림하고 핀의 지역 이름을 맞춤

## GTAVIMap
- 표기: Location data: [GTAVIMap by jeanropke](https://jeanropke.github.io/GTAVIMap/)
- 조건: "You may reuse the data collected by GTAVIMap, subject to the rights of the game's owners." (CC BY가 아니에요)
- GTAVIMap의 설명 글, 그림, 아이콘, 코드는 쓰지 않음
- 바꾼 것: GTA6Help 배포본에서 받아 Open GTA 6 Map의 위치와 맞추고 이름을 한국어로 옮김

## GTA6Help
- 표기: Map data: [GTA6Help](https://gta6help.com/map/data/), CC BY 4.0
- 라이선스: <https://creativecommons.org/licenses/by/4.0/> (GTA6Help가 직접 만든 자료와 덧붙인 항목에만 적용)
- 바꾼 것: 지역 이름을 한국어로 옮기고 종류를 다시 나눔

## The Games Wiki
- 표기: [The Games Wiki](https://thegameswiki.com/gta6/wiki/unique-weapons), © 2026 The Games Wiki, CC BY-NC-SA 4.0
- 라이선스: <https://creativecommons.org/licenses/by-nc-sa/4.0/>
- 바꾼 것: 차량과 무기의 수치를 표로 다시 정리하고 이름을 한글 소리로 적음
- 그래서 `data/stats/`와 `app/stats.json`은 **비영리로만, 같은 조건으로만** 다시 쓸 수 있어요. 이 앱을 돈벌이에 쓰려면 이 자료를 빼야 해요

## 사실만 확인한 곳
- 기본 총기 가격: [All Things How](https://allthings.how/gta-6-best-guns-stats)가 적은 게임 속 상점 가격
- 놓칠 수 있는 무기: [PowerPyx](https://www.powerpyx.com/gta-6-all-weapon-variants-locations/)의 안내를 확인해 우리말로 새로 씀
- 희귀 차량 세트 이름: AlcastHQ 목록으로 이름을 대조함

## gta6-vehicles
`data/stats/vehicles_mit.txt`와 `app/stats.json`에 들어간 일부 모델의 속도는 [genus-garland/gta6-vehicles](https://github.com/genus-garland/gta6-vehicles)에서 왔어요.

```
MIT License

Copyright (c) 2026 genus-garland

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Phosphor Icons
`app/pics.js`의 아이콘은 [Phosphor Icons](https://phosphoricons.com)의 채운 모양에서 왔어요. 무기 아이콘 하나는 직접 그렸어요.

```
MIT License

Copyright (c) 2023 Phosphor Icons

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
