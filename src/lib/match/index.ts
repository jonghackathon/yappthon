import type { Element, MatchResult, SajuResult } from "@/shared/types";

// 점수 규칙은 docs/MANSE.md에 있다. 재미로 정한 규칙이다.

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

/** 순서를 바꿔도 같은 결과가 나온다. */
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
