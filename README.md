# ✦ Constellation Connect

> 밤하늘의 별들을 선으로 이어 별자리를 완성하는 힐링 퍼즐 게임

**[▶ 플레이하기](https://leepillwoo.github.io/Star-Maker/)**

---

## 게임 방법

| 동작 | 설명 |
|---|---|
| 별 드래그 | 두 별을 선으로 연결 |
| 우클릭 (선) | 연결 삭제 |
| RESET | 현재 레벨 초기화 |

- 선끼리 **교차하면 안 돼요** — 빨간색으로 경고
- 모든 연결을 완성하면 다음 레벨로

---

## 레벨

| # | 별자리 | 연결 수 |
|---|---|---|
| 1 | Big Dipper (북두칠성) | 6 |
| 2 | Cassiopeia (카시오페이아) | 4 |
| 3 | Orion (오리온) | 9 |
| 4 | Southern Cross (남십자성) | 4 |
| 5 | Leo (사자자리) | 6 |
| 6 | Scorpius (전갈자리) | 10 |

---

## 기술 스택

- Vanilla JavaScript + HTML5 Canvas API
- 교차 판별: CCW (Counter-Clockwise) 알고리즘
- 외부 라이브러리 없음

---

## 로컬 실행

```bash
# 그냥 index.html 열면 됩니다
open index.html
```
