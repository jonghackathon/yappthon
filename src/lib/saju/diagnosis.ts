import { MANY, WITHOUT } from "@/lib/report";
import { ELEMENTS, LABEL, josa } from "@/lib/report/manse";
import type { Element, SajuResult } from "@/shared/types";

// 속에 이 기운이 제일 많을 때 솔로인 이유
const WHY_MANY: Record<Element, string> = {
  tree: "속으로는 계획부터 세우느라 고백할 때를 놓쳐요.",
  fire: "마음이 붙으면 너무 빨리 달아올라서 상대가 놀라요.",
  cookie: "묵묵히 기다리기만 해서 상대는 관심 없는 줄 알아요.",
  bell: "속마음을 너무 또렷하게 말해서 설레던 분위기가 깨져요.",
  snow: "남의 마음은 다 읽으면서 정작 내 마음은 말을 안 해요.",
};

// 이 기운이 없을 때 솔로인 이유. 뜻은 lib/report의 WITHOUT과 같다.
const WHY_NONE: Record<Element, string> = {
  tree: "게다가 먼저 시작하는 게 어려워서 연락을 기다리기만 해요.",
  fire: "게다가 마음에 불이 늦게 붙어서 고백은 늘 한발 늦어요.",
  cookie: "게다가 마음이 자주 바뀌어서 썸이 오래 못 가요.",
  bell: "게다가 거절을 잘 못 해서 애매한 사람만 곁에 남아요.",
  snow: "게다가 생각보다 말이 먼저 나가서 좋은 분위기를 깨요.",
};

export type Diagnosis = {
  /** 내 사물의 솔로 사유 뒤에 붙는 둘째 문장. 기운 개수에 따라 달라진다 */
  why: string;
  /** 가장 많은 기운으로 본 풀이 한 문단 */
  shape: string;
  /** 없는 기운마다 한 줄. 다 있으면 빈 배열 */
  missing: { element: Element; text: string }[];
  /** 잘 맞는 사람. 궁합 점수 규칙(lib/match)과 같은 기준이다 */
  match: string;
};

/**
 * 내 사물만 보던 진단에 기운 개수를 더한다.
 * 같은 사물이어도 가장 많은 기운과 없는 기운에 따라 풀이가 달라진다.
 */
export function diagnose({ element, counts }: SajuResult): Diagnosis {
  // 개수가 같으면 내 사물을 먼저 친다.
  const top = ELEMENTS.reduce((best, e) => (counts[e] > counts[best] ? e : best), element);
  const me = LABEL[element];

  const shape =
    top !== element
      ? `겉은 ${me}인데 속에는 ${LABEL[top]} 기운이 ${counts[top]}개로 제일 많아요. 그래서 ${MANY[top]}.`
      : counts[element] >= 3
        ? `${me} 기운이 ${counts[element]}개나 돼요. ${MANY[element]}. 그만큼 한쪽으로 쏠려 있어서 고집도 세요.`
        : `${me} 기운이 ${counts[element]}개로, 한쪽으로 크게 쏠리지는 않았어요. 상대가 누구냐에 따라 다른 모습이 나와요.`;

  const missing = ELEMENTS.filter((e) => counts[e] === 0).map((e) => ({
    element: e,
    text: `${LABEL[e]} 기운이 없어서 ${WITHOUT[e]}.`,
  }));

  // 순서가 이웃인 사물은 돕는 사이라 점수를 더 받는다.
  const i = ELEMENTS.indexOf(element);
  const [prev, next] = [LABEL[ELEMENTS[(i + 4) % 5]], LABEL[ELEMENTS[(i + 1) % 5]]];
  const match =
    `${josa(prev, "이나", "나")} ${next} 같은 사람과는 서로 돕는 사이예요.` +
    (missing.length ? ` ${LABEL[missing[0].element]} 기운이 많은 사람이면 빈자리까지 채워줘요.` : "");

  const why =
    top !== element
      ? WHY_MANY[top]
      : missing.length
        ? WHY_NONE[missing[0].element]
        : "모자란 기운이 없어서 아쉬운 게 없어 보여요.";

  return { why, shape, missing, match };
}
