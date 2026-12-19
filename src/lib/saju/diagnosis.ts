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

export const STEM_HANJA: Record<string, string> = {
  갑: "甲", 을: "乙", 병: "丙", 정: "丁", 무: "戊",
  기: "己", 경: "庚", 신: "辛", 임: "壬", 계: "癸",
};

export const BRANCH_HANJA: Record<string, string> = {
  자: "子", 축: "丑", 인: "寅", 묘: "卯", 진: "辰", 사: "巳",
  오: "午", 미: "未", 신: "申", 유: "酉", 술: "戌", 해: "亥",
};

export const CHAR_ELEMENT: Record<string, Element> = {
  갑: "tree", 을: "tree", 병: "fire", 정: "fire", 무: "cookie",
  기: "cookie", 경: "bell", 신: "bell", 임: "snow", 계: "snow",
  인: "tree", 묘: "tree", 사: "fire", 오: "fire",
  진: "cookie", 술: "cookie", 축: "cookie", 미: "cookie",
  신지: "bell", 유: "bell", 해: "snow", 자: "snow",
};

export function branchElement(ch: string): Element {
  if (ch === "신") return "bell";
  return CHAR_ELEMENT[ch] ?? "cookie";
}

export type PremiumDiagnosis = {
  stemTitle: string;
  stemDesc: string;
  spouseDesc: string;
  strengthTitle: string;
  strengthDesc: string;
  charmTitle: string;
  charmDesc: string;
  flirtStyle: string;
  conflictStyle: string;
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
export function diagnose({ element, counts, dayPillar, pillars }: SajuResult): Diagnosis {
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
    ? `올겨울에는 부족한 ${ohaeng(missing[0].element)} 기운을 채워줄 사람에게 먼저 가벼운 안부를 건네보세요. 예상보다 훨씬 빠르게 대화가 풀려요.`
    : `다섯 기운이 고른 편이라 내가 먼저 마음을 조금만 보여주면 인연이 자연스럽게 이어져요. 올겨울엔 먼저 약속을 잡아보는 쪽이 훨씬 유리해요.`;

  // 신강 / 신약 판정 (내 오행 + 나를 돕는 인성 오행 비율)
  const support = counts[element] + counts[prev];
  const ratio = total > 0 ? support / total : 0.5;
  const strengthTitle =
    ratio >= 0.55 ? "주도력이 강한 신강(身强) 사주" : ratio <= 0.35 ? "유연하고 섬세한 신약(身弱) 사주" : "균형 잡힌 중화(中和) 사주";
  const strengthDesc =
    ratio >= 0.55
      ? "자기 주관과 에너지가 뚜렷해서 연애에서도 중심을 잘 잡아요. 다만 상대 페이스를 조금만 기다려 주면 관계가 훨씬 부드러워져요."
      : ratio <= 0.35
        ? "주변 분위기와 상대 감정에 민감하게 공감하는 타입이에요. 나를 든든하게 지지해 주는 사람을 만나면 매력이 두 배로 살아나요."
        : "상황에 따라 리드할 수도, 맞춰줄 수도 있는 밸런스형이에요. 어떤 성향의 상대를 만나도 빠르게 리듬을 맞추는 편이에요.";

  // 4기둥 지지 기반 매력 기운 (도화: 자오묘유 / 역마: 인신사해 / 화개: 진술축미)
  const branches = [pillars?.year?.[1], pillars?.month?.[1], pillars?.day?.[1] ?? dayPillar?.[1], pillars?.hour?.[1]].filter(
    (b): b is string => Boolean(b),
  );
  const dohwa = branches.filter((b) => "자오묘유".includes(b)).length;
  const yeokma = branches.filter((b) => "인신사해".includes(b)).length;
  const hwagae = branches.filter((b) => "진술축미".includes(b)).length;
  const [charmTitle, charmDesc] =
    dohwa >= yeokma && dohwa >= hwagae && dohwa > 0
      ? [
          `사람을 끄는 도화(桃花) 매력 (${dohwa}개)`,
          "가만히 있어도 시선이 가는 자연스러운 매력 기운이 있어요. 첫인상에서 호감을 얻기 쉬워, 가벼운 아이컨택과 웃음만으로도 분위기가 확 열려요.",
        ]
      : yeokma >= hwagae && yeokma > 0
        ? [
            `설렘을 몰고 오는 역마(驛馬) 에너지 (${yeokma}개)`,
            "활동적이고 새로운 곳을 함께 탐험할 때 가장 빛나는 타입이에요. 정적인 카페보다 산책·전시·여행처럼 같이 움직이는 데이트에서 호감도가 급상승해요.",
          ]
        : [
            `깊이 스며드는 화개(華蓋) 감성 (${hwagae || 1}개)`,
            "겉으로 떠들썩하기보다 깊은 대화와 취향을 나눌 때 진가가 드러나요. 영화·음악·생각을 길게 나눌수록 상대가 헤어 나오기 힘든 매력을 느껴요.",
          ];

  const FLIRT_BY_EL: Record<Element, string> = {
    tree: "썸 탈 때는 머릿속으로 시뮬레이션을 엄청 돌리느라 답장이 살짝 늦어질 수 있어요. 고민을 반만 줄이고 솔직한 호기심을 던지면 상대가 바로 반응해요.",
    fire: "호감이 생기면 눈빛과 말투에서 숨김없이 티가 나요. 초반 텐션이 높은 만큼, 상대가 숨 고를 여유만 살짝 주면 금방 연인으로 발전해요.",
    cookie: "티 안 나게 은근히 챙겨주면서 스며드는 스타일이에요. 가끔은 '너라서 챙긴 거야'라는 확실한 한마디를 얹어주면 썸이 확 진전돼요.",
    bell: "호불호가 분명해서 관심 없는 사람에겐 철벽이지만, 내 사람에겐 의외로 다정해요. 장난스러운 칭찬을 섞어주면 벽이 단번에 허물어져요.",
    snow: "상대 마음을 다 눈치채면서도 먼저 다가가는 걸 망설이는 편이에요. 작은 리액션이나 이모티콘 하나로 신호만 줘도 상대가 용기를 내요.",
  };

  const CONFLICT_BY_EL: Record<Element, string> = {
    tree: "서운하면 혼자 정리하고 마음을 닫아버리기 쉬워요. 결론부터 내리기 전에 '나 이런 부분이 살짝 서운했어'라고 먼저 꺼내면 금방 풀려요.",
    fire: "감정이 올라올 때 말이 조금 빨라질 수 있어요. 10분만 숨을 고른 뒤 따뜻한 말투로 다시 얘기하면 뒤끝 없이 가장 빨리 화해하는 타입이에요.",
    cookie: "참고 참다가 한 번에 터지는 패턴이 있어요. 작은 불편함도 그때그때 가볍게 말로 푸는 습관이 오래가는 연애의 핵심이에요.",
    bell: "논리적으로 옳고 그름을 따지다가 분위기가 차가워질 수 있어요. 해결책보다 '속상했겠다'는 공감 한마디가 최고의 화해 치트키예요.",
    snow: "말을 아끼고 거리를 두면서 상대가 알아주길 기다리기 쉬워요. 침묵 대신 짧은 문장 하나로 솔직한 기분을 전하면 오해가 눈 녹듯 사라져요.",
  };

  const premium: PremiumDiagnosis = {
    stemTitle: chosenStem.title,
    stemDesc: chosenStem.desc,
    spouseDesc: spouse ?? `서로의 리듬을 존중해 주는 ${ohaeng(next)} 기운의 사람과 만날 때 연애 운이 크게 열려요.`,
    strengthTitle,
    strengthDesc,
    charmTitle,
    charmDesc,
    flirtStyle: FLIRT_BY_EL[element],
    conflictStyle: CONFLICT_BY_EL[element],
    loveTip,
  };

  return { why, shape, missing, match, premium };
}
