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

// 10천간(음양) 세부 연애 성격
const STEM_DETAIL: Record<string, { title: string; desc: string }> = {
  갑: { title: "곧게 뻗은 큰 소나무 (갑목)", desc: "마음이 정해지면 앞만 보고 직진해요. 자존심이 강해 먼저 굽히진 않지만 한 번 내 사람이 되면 끝까지 지켜요." },
  을: { title: "유연하게 감기는 덩굴 (을목)", desc: "눈치가 빠르고 상대 분위기에 잘 맞춰줘요. 겉으론 부드럽지만 속으로는 은근히 원하는 방향대로 이끌어 가요." },
  병: { title: "환하게 비추는 태양 벽난로 (병화)", desc: "숨김없이 솔직하고 감정 표현이 화끈해요. 좋아하면 티가 다 나고, 같이 있으면 주변까지 밝아져요." },
  정: { title: "은은하게 타오르는 촛불 벽난로 (정화)", desc: "겉으론 차분해 보여도 속정이 깊고 섬세해요. 작은 디테일을 잘 기억해서 상대를 감동시키는 타입이에요." },
  무: { title: "든든한 통밀 쿠키 (무토)", desc: "무게감 있고 쉽게 흔들리지 않아요. 말수는 적어도 묵묵히 곁을 지켜줘서 오래 만날수록 신뢰가 쌓여요." },
  기: { title: "다정한 버터 쿠키 (기토)", desc: "배려심이 깊고 누구에게나 편안함을 줘요. 상대의 사소한 기분 변화를 잘 챙겨주지만 속마음은 잘 안 꺼내요." },
  경: { title: "선명하게 울리는 큰 종 (경금)", desc: "호불호가 분명하고 의리가 넘쳐요. 밀당보다 깔끔하고 확실한 관계를 좋아해서 믿음직한 연애를 해요." },
  신: { title: "섬세하게 반짝이는 은방울 (신금)", desc: "취향과 기준이 또렷하고 센스가 넘쳐요. 마음을 열기까지 시간이 걸리지만 한 번 열면 누구보다 다정해요." },
  임: { title: "넓게 품어주는 겨울 바다 (임수)", desc: "포용력이 크고 자유로운 영혼이에요. 대화가 잘 통하고 유머 감각이 맞는 사람에게 강하게 끌려요." },
  계: { title: "조용히 내리는 밤눈 (계수)", desc: "감수성이 풍부하고 상대의 속마음을 잘 읽어요. 천천히 스며드는 깊은 연애를 선호해요." },
};

// 일지(배우자궁 12지지)가 말해주는 끌리는 인연 스타일
const SPOUSE_PALACE: Record<string, string> = {
  자: "재치 있고 말 센스가 넘치는 사람에게 마음이 확 열려요.",
  축: "성실하고 약속을 잘 지키는 듬직한 사람과 오래 가요.",
  인: "먼저 리드해 주고 에너지가 밝은 사람에게 강하게 끌려요.",
  묘: "다정하고 취향이 섬세한 감성적인 사람과 합이 잘 맞아요.",
  진: "자기만의 목표가 뚜렷하고 스케일이 큰 사람에게 반해요.",
  사: "표현이 풍부하고 같이 있으면 지루할 틈 없는 사람과 잘 맞아요.",
  오: "솔직하고 화끈하게 마음을 보여주는 사람에게 쉽게 설레요.",
  미: "따뜻하고 내 편이 되어주는 배려 깊은 사람과 편안해요.",
  신: "똑똑하고 유머 감각이 있어서 대화가 술술 풀리는 사람에게 끌려요.",
  유: "깔끔하고 센스 있으며 자기 관리가 잘된 사람에게 시선이 가요.",
  술: "한결같고 거짓 없이 솔직한 사람과 깊은 신뢰를 쌓아요.",
  해: "속이 깊고 내 이야기를 잘 들어주는 포근한 사람과 잘 맞아요.",
};

export type PremiumDiagnosis = {
  stemTitle: string;
  stemDesc: string;
  spouseDesc: string;
  loveTip: string;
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
  /** 부분 유료화(원클릭 해제) 심화 사주 풀이 */
  premium: PremiumDiagnosis;
};

/**
 * 내 사물만 보던 진단에 기운 개수를 더한다.
 * 같은 사물이어도 가장 많은 기운과 없는 기운에 따라 풀이가 달라진다.
 * 문장은 목·화·토·금·수로 쓴다. 사물 이름은 캐릭터를 부를 때만 쓴다.
 */
export function diagnose({ element, counts, dayPillar }: SajuResult): Diagnosis {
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

  const stem = dayPillar?.[0] ? STEM_DETAIL[dayPillar[0]] : undefined;
  const spouse = dayPillar?.[1] ? SPOUSE_PALACE[dayPillar[1]] : undefined;
  const fallbackStem: Record<Element, { title: string; desc: string }> = {
    tree: STEM_DETAIL["갑"],
    fire: STEM_DETAIL["병"],
    cookie: STEM_DETAIL["기"],
    bell: STEM_DETAIL["신"],
    snow: STEM_DETAIL["계"],
  };
  const chosenStem = stem ?? fallbackStem[element];
  const loveTip = missing.length
    ? `올겨울에는 부족한 ${ohaeng(missing[0].element)} 기운을 채워줄 사람에게 먼저 가벼운 안부를 건네보세요.`
    : `기운이 고른 편이라 내가 먼저 마음을 조금만 보여주면 인연이 빠르게 이어져요.`;

  const premium: PremiumDiagnosis = {
    stemTitle: chosenStem.title,
    stemDesc: chosenStem.desc,
    spouseDesc: spouse ?? `서로의 리듬을 존중해 주는 ${ohaeng(next)} 기운의 사람과 만날 때 연애 운이 크게 열려요.`,
    loveTip,
  };

  return { why, shape, missing, match, premium };
}
