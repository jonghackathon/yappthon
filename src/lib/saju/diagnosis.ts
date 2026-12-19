import { MANY, WITHOUT } from "@/lib/report";
import { ELEMENTS, OHAENG, josa } from "@/lib/report/manse";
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

const HANJA: Record<Element, string> = { tree: "木", fire: "火", cookie: "土", bell: "金", snow: "水" };

/** 진단서는 크리스마스 사물 대신 실제 오행 이름으로 설명한다. 예: "수(水)" */
export const ohaeng = (e: Element) => `${OHAENG[e]}(${HANJA[e]})`;

/** 오행 이름 뒤에 조사를 붙인다. 받침은 한글 글자로 본다. withJosa("tree", "이", "가") → "목(木)이" */
const withJosa = (e: Element, withBatchim: string, without: string) =>
  ohaeng(e) + josa(OHAENG[e], withBatchim, without).slice(OHAENG[e].length);

/** 오행마다 쉬운 뜻 한 줄 */
export const MEANING: Record<Element, string> = {
  tree: "시작하고 자라는 기운",
  fire: "드러내고 뜨거워지는 기운",
  cookie: "버티고 품어주는 기운",
  bell: "끊고 정하는 기운",
  snow: "스며들고 헤아리는 기운",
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
 * 문장은 목·화·토·금·수로 쓴다. 사물 이름은 캐릭터를 부를 때만 쓴다.
 */
export function diagnose({ element, counts }: SajuResult): Diagnosis {
  // 개수가 같으면 내 기운을 먼저 친다.
  const top = ELEMENTS.reduce((best, e) => (counts[e] > counts[best] ? e : best), element);
  const total = ELEMENTS.reduce((sum, e) => sum + counts[e], 0);
  const mine = withJosa(element, "이", "가");

  const shape =
    top !== element
      ? `타고난 기운은 ${ohaeng(element)}인데, 사주 ${total}글자 중에는 ${withJosa(top, "이", "가")} ${counts[top]}개로 제일 많아요. ${MEANING[top]}이 세서 ${MANY[top]}.`
      : counts[element] >= 3
        ? `타고난 기운 ${mine} 사주 ${total}글자 중 ${counts[element]}개나 돼요. ${MEANING[element]}이 세서 ${MANY[element]}. 그만큼 한쪽으로 쏠려 있어서 고집도 세요.`
        : `타고난 기운 ${mine} 사주 ${total}글자 중 ${counts[element]}개예요. 한쪽으로 크게 쏠리지 않아서, 상대가 누구냐에 따라 다른 모습이 나와요.`;

  const missing = ELEMENTS.filter((e) => counts[e] === 0).map((e) => ({
    element: e,
    text: `${withJosa(e, "이", "가")} 없어요. ${MEANING[e]}이 비어 있어서 ${WITHOUT[e]}.`,
  }));

  // 상생 순서에서 이웃한 기운은 서로 돕는 사이라 점수를 더 받는다.
  const i = ELEMENTS.indexOf(element);
  const [prev, next] = [ELEMENTS[(i + 4) % 5], ELEMENTS[(i + 1) % 5]];
  const match =
    `${withJosa(prev, "은", "는")} ${withJosa(element, "을", "를")} 살리고, ${withJosa(element, "은", "는")} ${withJosa(next, "을", "를")} 살려요. ` +
    `그래서 ${withJosa(prev, "이나", "나")} ${ohaeng(next)} 기운이 강한 사람과 서로 돕는 사이예요.` +
    (missing.length ? ` ${ohaeng(missing[0].element)} 기운이 많은 사람이면 내 빈자리까지 채워줘요.` : "");

  const why =
    top !== element
      ? WHY_MANY[top]
      : missing.length
        ? WHY_NONE[missing[0].element]
        : "모자란 기운이 없어서 아쉬운 게 없어 보여요.";

  return { why, shape, missing, match };
}
