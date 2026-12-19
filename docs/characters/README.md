# 산타의 중매 캐릭터 (확정: v3)

와이어프레임(`public/assets/*.svg`) 캐릭터를 그대로 다듬은 그림체로 확정했다. 새 캐릭터도 이 그림체로만 만든다.

- 전체 보기: `docs/characters/index.html`을 브라우저로 연다. 캐릭터, 표정, 커플, 배경, 움직임을 볼 수 있다.
- 화면에 쓸 파일: `web/` (WebP, 가벼움)
- 원본: `original/` (PNG, 투명 배경, 크게 써야 할 때)
- 생성 지시문: `prompts/`

## 1. 있는 그림

| 파일 | 내용 | 크기 |
|---|---|---|
| `char-snow` `char-fire` `char-tree` `char-cookie` `char-bell` | 다섯 사물: 눈(물), 벽난로(불), 트리(나무), 진저쿠키(흙), 종(쇠) | 투명 정사각 |
| `char-santa` | 중매 산타 | 투명 정사각 |
| `char-deer` | 길 잃은 루돌프 (몰래 건 사람이 기다리는 화면) | 투명 정사각 |
| `char-gift` `char-secret` `char-open` | 친구 장식, 몰래 장식, 열린 상자 | 투명 정사각 |
| `char-orange` | 귤 (처량한 계획) | 투명 정사각 |
| `char-sleigh` | 썰매 탄 산타 | 투명 가로 |
| `expr-<사물>` | 표정 5칸: 기본, 뿌듯, 부끄, 놀람, 삐짐 (`expr-santa`도 있음) | 흰 배경 가로 |
| `couple-<사물>-<사물>` | 커플 15개. 이름 순서는 snow, fire, tree, cookie, bell | 투명 정사각 |
| `bg-home` `bg-tree` `bg-story` `bg-stage` | 첫 화면, 내 트리, 인스타 카드, 본선 큰 화면 배경 | 세로, 큰 화면만 가로 |

### 표정 하나씩 쓰기 (SVG)

`expr-<사물>` 시트는 5칸이 한 장이라 화면에 표정 하나만 쓰기 어렵다. 표정마다 나눈 투명 배경 SVG가 `public/assets/expr/`에 있다.

- 파일: `/assets/expr/<캐릭터>-<표정>.svg`. 캐릭터는 `snow` `fire` `tree` `cookie` `bell` `santa`, 표정은 `base`(기본) `proud`(뿌듯) `shy`(부끄) `surprised`(놀람) `sulky`(삐짐). 예: `/assets/expr/tree-sulky.svg`
- `public/assets`의 원본 SVG에서 얼굴만 바꾼 것이다. 직접 고치지 말고 `node scripts/make-expressions.mjs`로 다시 만든다.

커플 파일 이름은 `docs/MANSE.md`의 `COUPLE` 키와 같다. 예: `fire-snow` 온천 커플 → `couple-snow-fire` (위 순서대로 앞뒤를 맞춘다).

```ts
const ORDER = ["snow", "fire", "tree", "cookie", "bell"];
const coupleImage = (a: string, b: string) => {
  const [x, y] = [a, b].sort((p, q) => ORDER.indexOf(p) - ORDER.indexOf(q));
  return `/characters/couple-${x}-${y}.webp`;
};
```

## 2. 그림체 규칙

- 외곽선 없이 단색 면만 쓴다. 오른쪽에 진한 그림자 한 면을 두고, 빛은 왼쪽 위에서 온다.
- 얼굴은 모두 같다: 세로로 긴 점 눈 `#3a1420`, 작은 곡선 입, 분홍 타원 볼 `#ff8fa0`.
- 사물에 얼굴만 있다. 팔다리는 진저쿠키만 있다.
- 색: 빨강 `#d93648`, 진빨강 `#a81f35`, 분홍 `#f0798a`, 금색 `#ffc94d`, 초록 `#2e9a6b`, 하늘 `#5aa7e0`, 벽돌 `#d9654a`, 잉크 `#3a1420`.
- 그라데이션, 3D, 외곽선, 반짝이는 큰 눈, 글자는 넣지 않는다.

## 3. 필요한 캐릭터 새로 만들기

Codex CLI에 ChatGPT로 로그인되어 있으면 누구나 만들 수 있다. 저장소 맨 위에서 실행한다.

```bash
docs/characters/make.sh <파일 이름> <모양> "<무엇을 그릴지>"
```

| 모양 | 결과 |
|---|---|
| `char` | 투명 배경 정사각 1024 (캐릭터, 커플, 소품) |
| `sheet` | 흰 배경 가로 1536×1024 (표정 시트) |
| `bg` | 세로 1024×1536 배경, 캐릭터 없음 |
| `wide` | 투명 배경 가로 1536×1024 |

예:

```bash
docs/characters/make.sh char-snow-wave char "Snow character waving happily, tilted a little"
docs/characters/make.sh char-bell-ring char "Bell character ringing, small motion lines on both sides"
docs/characters/make.sh bg-room bg "Pink #ffdde3 room background with a window and snow outside"
```

- 그릴 내용은 영어가 잘 된다. 캐릭터는 Snow, Fireplace, Tree, Gingerbread, Bell, Santa, Reindeer, Gift box로 부른다.
- 스크립트가 와이어프레임 그림과 기준 그림을 함께 넣어 그림체를 맞춘다. 결과는 `original/`과 `web/`에 생긴다.
- 그림체가 다르게 나오면 그 한 장만 이름을 바꿔 다시 만든다.
- 사용 한도(ChatGPT 요금제)에 걸리면 시간이 지나야 다시 된다.

## 4. 앱 화면에 넣기

`public/`은 A(민서) 담당이다. `docs/`는 D(종태) 담당이다.

- A: 필요한 파일을 `web/`에서 `public/characters/`로 복사해 쓴다.
- B, C: 새로 만든 그림은 커밋하지 말고 파일을 A에게 보낸다. 아래 문장을 그대로 보내면 된다.

> 민서님, `<파일 이름>.webp` 캐릭터가 필요해요. `docs/characters/make.sh`로 만든 파일 보내드려요. `public/characters/`에 넣어주세요.

## 5. 움직임

그림은 한 장으로 두고 CSS로 움직인다. 코드는 `index.html`의 `@keyframes`에 있다.

| 이름 | 움직임 | 쓰는 곳 |
|---|---|---|
| `sway` | 아래를 축으로 좌우로 천천히 기울기 | 기본 대기 |
| `hop` | 짧게 뛰었다 내려앉기 | 1위 바뀜, 놀람 |
| `swing` | 위를 축으로 그네처럼 흔들림 | 종, 트리에 걸린 장식 |
| `drop` | 위에서 떨어져 툭 멈춤 | 장식이 걸릴 때 |
| `peek` | 아래로 숨었다 올라옴 | 몰래 상자 |
| `pop` | 작게 나타나 커짐 | 커플 이름 공개 |
| `fly` | 대각선으로 날아감 | 산타 썰매 |

움직임 줄이기 설정을 켠 사람에게는 모두 끈다.

```css
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
```

## 6. 만든 방법

GPT 이미지로 와이어프레임 SVG를 참고해 만들었다. 이미지 사용 한도에 걸려 일부는 아래처럼 채웠다.

| 그림 | 방법 |
|---|---|
| 불씨, 소리, 생강이 | 기준 그림에서 잘라냄 |
| 루돌프, 선물 상자, 귤, 썰매, 몰래 상자 | 와이어프레임 SVG를 렌더링 (몰래 상자는 색만 바꿈) |
| 소리 표정 | 트리 SVG에서 얼굴만 바꿈 |
| 커플 8개: 슈거파우더, 눈썰매, 눈사람, 대장간, 캠프파이어, 오너먼트, 과자집, 캐럴 | 캐릭터를 배치하고 소품을 그려 합성 |

합성한 커플 8개는 `make.sh`로 다시 만들면 더 자연스러워진다. 지시문은 `prompts/cp1.txt` ~ `cp3.txt`에 있다.
