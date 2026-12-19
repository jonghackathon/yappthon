# 사주와 궁합 계산

```text
생년월일시 ─▶ 네 기둥 ─▶ 오행 개수와 내 사물 ─▶ 두 사람 비교 ─▶ 점수와 커플 이름
             src/lib/manse   src/lib/saju          src/lib/match
             (D, 완성)        (C가 넣기)             (C가 넣기)
```

## 네 기둥 계산 (완성)

`src/lib/manse`의 `calculatePillars(date, time)`을 쓴다. 이 저장소에서 새로 쓴 코드이고, 태양 위치만 공개 라이브러리 [astronomy-engine](https://github.com/cosinekitty/astronomy)(MIT)으로 구한다. 외부 API와 키는 필요 없다.

```ts
calculatePillars("1998-11-21", null);
// { year: "무인", month: "계해", day: "임신", hour: null }
```

- 양력, 한국 출생, 1912~2050년을 받는다. 없는 날짜나 시간은 `RangeError`가 난다.
- 시간을 모르면 `null`을 넣는다. 정오로 보고 시주는 뺀다.
- 옛 표준시와 서머타임을 반영하고, 시주는 서울의 해를 기준으로 나눈다.
- 일주는 자정에 바뀐다. 23시대 출생은 만세력 사이트마다 일주나 시주가 다를 수 있다.
- 시간을 모르는 사람이 절기가 바뀌는 날 태어났다면 월주가 실제와 다를 수 있다.

### 성별은 받지 않는다

성별은 10년마다 바뀌는 운(대운)의 방향에만 쓰인다. 네 기둥, 오행, 궁합 점수는 남녀가 같아서 묻지 않는다. 입력이 하나 줄고 개인정보도 덜 모은다.

## 사물과 기운

| 오행 | 글자 | 사물 | 결과지 한 줄 | 이 기운이 없을 때 |
|---|---|---|---|---|
| 목 | 갑을인묘 | 트리 `tree` | 한번 마음먹으면 곧게 자라는 사람 | 먼저 시작하는 게 어려워요 |
| 화 | 병정사오 | 벽난로 `fire` | 옆에 있으면 금방 따뜻해지는 사람 | 좋아해도 티를 안 내요 |
| 토 | 무기축진미술 | 쿠키 `cookie` | 묵묵히 곁을 지켜주는 사람 | 마음이 자주 바뀌어요 |
| 금 | 경신유 | 종 `bell` | 할 말은 또렷하게 하는 사람 | 거절을 잘 못 해요 |
| 수 | 임계자해 | 눈 `snow` | 조용히 스며드는 사람 | 생각보다 말이 먼저 나가요 |

- **내 사물**은 태어난 날 기둥의 첫 글자로 정한다.
- **기운 개수**는 시간을 알면 8글자, 모르면 6글자를 센다.
- 예: 1998-11-21(시간 모름)은 눈 같은 사람이고 트리 1, 벽난로 0, 쿠키 1, 종 1, 눈 3이다.

## 재원: `src/lib/saju/index.ts`

시험한 코드라 그대로 넣어도 된다.

```ts
import { calculatePillars } from "@/lib/manse";
import type { BirthInput, Element, SajuResult } from "@/shared/types";

// 글자마다 정해진 오행
const ELEMENT_OF: Record<string, Element> = Object.fromEntries(
  (
    [
      ["tree", "갑을인묘"],
      ["fire", "병정사오"],
      ["cookie", "무기축진미술"],
      ["bell", "경신유"],
      ["snow", "임계자해"],
    ] as const
  ).flatMap(([element, letters]) => [...letters].map((letter) => [letter, element])),
);

export function calculateSaju({ date, time }: BirthInput): SajuResult {
  const { year, month, day, hour } = calculatePillars(date, time);
  const counts = { tree: 0, fire: 0, cookie: 0, bell: 0, snow: 0 };
  for (const letter of year + month + day + (hour ?? "")) counts[ELEMENT_OF[letter]] += 1;
  return { element: ELEMENT_OF[day[0]], counts };
}
```

`src/app/api/saju/route.ts`에서는 `RangeError`면 400과 안내 문구를 돌려준다.

## 재원: `src/lib/match/index.ts`

점수 규칙은 우리가 재미로 정한 것이다.

| 항목 | 점수 |
|---|---|
| 기본 | 45 |
| 둘을 합쳤을 때 다섯 기운이 고른 정도 | 0~30 |
| 서로 없는 기운을 채워줌 | 하나에 5, 최대 15 |
| 사물 관계 | 돕는 사이 10, 닮은 사이 6, 다투는 사이 4 |

```ts
import type { Element, MatchResult, SajuResult } from "@/shared/types";

const ELEMENTS: Element[] = ["tree", "fire", "cookie", "bell", "snow"]; // 서로 낳아주는 순서
const LABEL = { tree: "트리", fire: "벽난로", cookie: "쿠키", bell: "종", snow: "눈" };

// 이름은 ELEMENTS 순서대로 짝을 지어 찾는다.
const COUPLE: Record<string, string> = {
  "tree-tree": "숲속 커플",
  "tree-fire": "모닥불 커플",
  "tree-cookie": "오너먼트 커플",
  "tree-bell": "트리 꼭대기 커플",
  "tree-snow": "화이트 크리스마스 커플",
  "fire-fire": "캠프파이어 커플",
  "fire-cookie": "갓 구운 커플",
  "fire-bell": "대장간 커플",
  "fire-snow": "온천 커플",
  "cookie-cookie": "과자집 커플",
  "cookie-bell": "간식시간 커플",
  "cookie-snow": "슈거파우더 커플",
  "bell-bell": "캐럴 커플",
  "bell-snow": "눈썰매 커플",
  "snow-snow": "눈사람 커플",
};

const share = ({ counts }: SajuResult) => {
  const total = ELEMENTS.reduce((sum, e) => sum + counts[e], 0);
  return ELEMENTS.map((e) => counts[e] / total);
};

export function matchPair(a: SajuResult, b: SajuResult): MatchResult {
  const [i, j] = [ELEMENTS.indexOf(a.element), ELEMENTS.indexOf(b.element)].sort((x, y) => x - y);
  const gap = j - i;
  // 같은 사물은 닮은 사이, 순서가 이웃이면 돕는 사이, 나머지는 다투는 사이
  const relation = gap === 0 ? "same" : gap === 1 || gap === 4 ? "help" : "clash";

  // 한 사람에게 없는 기운을 다른 사람이 가지고 있으면 채워주는 것으로 본다.
  const filled = ELEMENTS.filter((e) => (a.counts[e] === 0) !== (b.counts[e] === 0));

  // 둘을 합쳤을 때 다섯 기운이 고를수록 1에 가깝다.
  const [sa, sb] = [share(a), share(b)];
  const uneven = sa.reduce((sum, s, k) => sum + Math.abs((s + sb[k]) / 2 - 0.2), 0);
  const balance = 1 - uneven / 1.6;

  const bonus = { help: 10, same: 6, clash: 4 }[relation];
  const score = Math.min(99, Math.round(45 + balance * 30 + bonus + Math.min(filled.length, 3) * 5));

  return {
    score,
    coupleName: COUPLE[`${ELEMENTS[i]}-${ELEMENTS[j]}`],
    goodReason: filled.length
      ? `한 사람에게 없는 ${LABEL[filled[0]]} 기운을 다른 사람이 채워줘요`
      : "둘이 가진 기운이 비슷해서 말이 잘 통해요",
    badReason: {
      help: "한쪽이 계속 챙겨주다가 먼저 지칠 수 있어요",
      same: "너무 닮아서 둘 다 먼저 양보하지 않아요",
      clash: "좋아하는 속도가 달라서 가끔 부딪혀요",
    }[relation],
  };
}
```

## 결과지에 보여줄 것

진단서는 **내 사물, 한 줄 설명, 없는 기운 하나, 기운 개수**만 보여준다. 없는 기운이 없으면 “다섯 기운을 다 가졌어요”라고 쓴다. 궁합은 **커플 이름, 점수, 끌리는 이유, 부딪히는 이유**만 보여준다.

“재미로 보는 궁합”이라고 쓰고, “정확하다”거나 “전문가 감정”이라고 쓰지 않는다.

## 궁합 결과지의 근거 (`src/lib/report`)

점수는 `matchPair`가 내고, 결과지는 그 이유를 풀어 쓴다. 저장한 일주(태어난 날의 기둥)와 기운 개수만 쓴다. 중요한 순서다.

| 근거 | 보는 것 | 예 |
|---|---|---|
| 사물 관계 | 두 사물이 돕는지(상생), 다투는지(상극), 닮았는지 | 눈이 녹아 트리를 키워요 |
| 천간합 | 일간끼리 끌어당기는 짝: 갑기, 을경, 병신, 정임, 무계 | 처음 봐도 끌리는 사이 |
| 십성 | 상대의 일간이 나에게 어떤 존재인지 (정재, 정관, 식신 등 10가지) | 아끼고 지켜주고 싶은 사람 |
| 짝의 자리 | 내 일지의 기운이 상대의 일간과 같은지 | 짝 자리에 상대가 앉아 있어요 |
| 채워주는 기운 | 한 사람에게 없는 기운을 다른 사람이 가졌는지 | 없는 벽난로를 채워줘요 |
| 일지 관계 | 충, 육합, 삼합, 원진, 같은 글자 중 하나 | 속마음이 잘 맞아요 |
| 신강과 신약 | 나와 같은 기운과 나를 낳는 기운이 절반 이상이면 신강, 4분의 1 이하면 신약 | 끌어주고 받쳐주는 균형 |
| 음양 | 일간의 음양이 다른지 같은지 | 음양이 맞물려요 |
| 합친 기운 | 둘을 합쳐도 비는 기운이 있는지 | 합치면 다섯 기운이 다 있어요 |

AI가 켜져 있으면 이 근거로 AI가 문장을 쓰고, 꺼져 있거나 실패하면 앞의 6개가 규칙 문장으로 나간다. 년주, 월주, 시주는 저장하지 않아 쓰지 않는다.

## 확인한 것

- 별도의 만세력 계산기와 1912~2050년의 무작위 생년월일시 208,500건을 비교했다. 년주와 월주는 모두 같았다.
- 일주와 시주는 320건이 달랐고, 모두 서머타임을 쓰던 무렵의 0시대 출생이다. 우리는 서머타임을 빼고 날짜를 정한다. 시주는 1955년의 1건이 더 달랐다.
- 시간을 모르는 1940~2012년 생일 26,645건은 모두 같았다.
- 궁합은 두 사람의 순서를 바꿔도 같았고, 무작위 400명을 서로 비교한 점수는 59~98점이었다.
