import type { Element, PairReport, RankedPair, ReportPerson, ReportPoint } from "@/shared/types";

/**
 * 두 사람의 사주로 궁합 결과지를 만든다. AI를 쓰지 않고 정해진 규칙으로만 쓴다.
 * 점수는 C의 matchPair가 낸 값을 그대로 쓰고, 여기서는 "왜 그런지"만 풀어 쓴다.
 * 규칙은 docs/REPORT.md에 있다.
 */

export type ReportInput = {
  member: RankedPair["a"];
  counts: Record<Element, number>;
  /** 태어난 날의 기둥, 예: "임신". 서버 안에서만 쓰고 응답에는 넣지 않는다 */
  dayPillar: string;
};

/** 서로 낳아주는 순서. 트리 → 벽난로 → 쿠키 → 종 → 눈 → 트리 */
const ELEMENTS: Element[] = ["tree", "fire", "cookie", "bell", "snow"];

export const LABEL: Record<Element, string> = {
  tree: "트리",
  fire: "벽난로",
  cookie: "쿠키",
  bell: "종",
  snow: "눈",
};

const OHAENG: Record<Element, string> = { tree: "목", fire: "화", cookie: "토", bell: "금", snow: "수" };

const SUMMARY: Record<Element, string> = {
  tree: "한번 마음먹으면 곧게 자라는 사람",
  fire: "옆에 있으면 금방 따뜻해지는 사람",
  cookie: "묵묵히 곁을 지켜주는 사람",
  bell: "할 말은 또렷하게 하는 사람",
  snow: "조용히 스며드는 사람",
};

const WITHOUT: Record<Element, string> = {
  tree: "먼저 시작하는 게 어려워요",
  fire: "좋아해도 티를 안 내요",
  cookie: "마음이 자주 바뀌어요",
  bell: "거절을 잘 못 해요",
  snow: "생각보다 말이 먼저 나가요",
};

/** 많을 때 드러나는 모습 */
const MANY: Record<Element, string> = {
  tree: "계획을 세우면 끝까지 밀고 가요",
  fire: "같이 있으면 분위기가 금방 달아올라요",
  cookie: "약속을 잘 지키고 오래 가요",
  bell: "솔직하게 말해서 오해가 적어요",
  snow: "말없이도 마음을 잘 읽어요",
};

const STEM_ELEMENT: Record<string, Element> = {
  갑: "tree", 을: "tree", 병: "fire", 정: "fire", 무: "cookie",
  기: "cookie", 경: "bell", 신: "bell", 임: "snow", 계: "snow",
};

const STEM_IMAGE: Record<string, string> = {
  갑: "큰 나무", 을: "덩굴꽃", 병: "한낮의 해", 정: "촛불", 무: "큰 산",
  기: "너른 밭", 경: "단단한 바위", 신: "반짝이는 보석", 임: "큰 바다", 계: "봄비",
};

/** 내가 상대를 낳아줄 때 (a가 b를 돕는다) */
const FEEDS: Record<Element, string> = {
  tree: "트리가 벽난로의 장작이 돼요",
  fire: "벽난로가 쿠키를 노릇하게 구워요",
  cookie: "쿠키 속에 종이 숨어 자라요",
  bell: "차가운 종 끝에 눈이 맺혀요",
  snow: "눈이 녹아 트리를 키워요",
};

/** 내가 상대를 누를 때 (a가 b를 이긴다) */
const PRESSES: Record<Element, string> = {
  tree: "트리 뿌리가 쿠키를 파고들어요",
  fire: "벽난로가 종을 녹여요",
  cookie: "쿠키가 눈을 막아서요",
  bell: "종이 트리 가지를 쳐요",
  snow: "눈이 벽난로 불을 꺼뜨려요",
};

// 천간합: 태어난 날의 첫 글자끼리 끌어당기는 짝
const STEM_PAIRS = ["갑기", "을경", "병신", "정임", "무계"];
// 육합과 충: 태어난 날의 아래 글자끼리의 관계
const BRANCH_HARMONY = ["자축", "인해", "묘술", "진유", "사신", "오미"];
const BRANCH_CLASH = ["자오", "축미", "인신", "묘유", "진술", "사해"];

/** 받침이 있으면 앞 조사, 없으면 뒤 조사. josa("종", "이", "가") → "종이" */
const josa = (word: string, withBatchim: string, without: string) =>
  word + ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? withBatchim : without);

const isPair = (list: string[], x: string, y: string) => list.includes(x + y) || list.includes(y + x);
const next = (e: Element, step: number) => ELEMENTS[(ELEMENTS.indexOf(e) + step) % 5];

function person(input: ReportInput): ReportPerson {
  const stem = input.dayPillar[0];
  const element = STEM_ELEMENT[stem] ?? input.member.element;
  return {
    member: input.member,
    dayMaster: `${stem}${OHAENG[element]}, ${STEM_IMAGE[stem] ?? LABEL[element]}`,
    summary: SUMMARY[input.member.element],
    counts: input.counts,
    missing: ELEMENTS.filter((e) => input.counts[e] === 0),
  };
}

function relationPoint(a: ReportInput, b: ReportInput): { relation: PairReport["relation"]; point: ReportPoint } {
  const [x, y] = [a.member.element, b.member.element];
  const [na, nb] = [a.member.nickname, b.member.nickname];
  if (x === y) {
    return {
      relation: "same",
      point: {
        tone: "info",
        title: "닮은 사이",
        body: `둘 다 ${josa(LABEL[x], "이에요", "예요")}. 말하지 않아도 통하지만, 고집도 똑같아요.`,
      },
    };
  }
  const helps = (from: Element, to: Element) => next(from, 1) === to;
  if (helps(x, y) || helps(y, x)) {
    const [giver, taker, from] = helps(x, y) ? [na, nb, x] : [nb, na, y];
    const to = next(from, 1);
    return {
      relation: "help",
      point: {
        tone: "good",
        title: `${giver}님이 ${taker}님을 키워줘요`,
        body: `${FEEDS[from]}. 오행으로는 ${OHAENG[from]}생${OHAENG[to]}, 서로 돕는 사이예요.`,
      },
    };
  }
  const presses = (from: Element, to: Element) => next(from, 2) === to;
  const [strong, soft, from] = presses(x, y) ? [na, nb, x] : [nb, na, y];
  const to = next(from, 2);
  return {
    relation: "clash",
    point: {
      tone: "care",
      title: `${strong}님이 ${soft}님을 이기는 사이`,
      body: `${PRESSES[from]}. 오행으로는 ${OHAENG[from]}극${OHAENG[to]}. 긴장감이 설렘이 되기도 해요.`,
    },
  };
}

/** 한 사람에게 없는 기운을 다른 사람이 가진 경우. 많이 가진 것부터 두 개까지 */
function fillPoints(a: ReportInput, b: ReportInput): ReportPoint[] {
  const points: { count: number; point: ReportPoint }[] = [];
  for (const [lack, have] of [
    [a, b],
    [b, a],
  ]) {
    for (const e of ELEMENTS) {
      if (lack.counts[e] > 0 || have.counts[e] === 0) continue;
      points.push({
        count: have.counts[e],
        point: {
          tone: "good",
          title: `${lack.member.nickname}님에게 없는 ${LABEL[e]}`,
          body: `${LABEL[e]} 기운이 없으면 ${WITHOUT[e]}. ${have.member.nickname}님이 ${josa(LABEL[e], "을", "를")} ${have.counts[e]}개 가져서 그 빈자리를 채워줘요.`,
        },
      });
    }
  }
  return points.sort((p, q) => q.count - p.count).slice(0, 2).map((p) => p.point);
}

function dayPoints(a: ReportInput, b: ReportInput): ReportPoint[] {
  const [sa, sb] = [a.dayPillar[0], b.dayPillar[0]];
  const [ba, bb] = [a.dayPillar[1], b.dayPillar[1]];
  const points: ReportPoint[] = [];
  if (isPair(STEM_PAIRS, sa, sb)) {
    points.push({
      tone: "good",
      title: "처음 봐도 끌리는 사이",
      body: `${josa(sa + OHAENG[STEM_ELEMENT[sa]], "과", "와")} ${sb}${OHAENG[STEM_ELEMENT[sb]]}는 서로 합을 이루는 글자예요. 사주에서 가장 대표적인 끌림이에요.`,
    });
  }
  // 아래 글자는 생일을 짐작하게 할 수 있어 글자 대신 관계만 쓴다.
  if (isPair(BRANCH_HARMONY, ba, bb)) {
    points.push({
      tone: "good",
      title: "속마음이 잘 맞아요",
      body: "태어난 날의 아래 글자끼리 합을 이뤄요(육합). 같이 있으면 마음이 편해요.",
    });
  } else if (isPair(BRANCH_CLASH, ba, bb)) {
    points.push({
      tone: "care",
      title: "하루 리듬이 달라요",
      body: "태어난 날의 아래 글자끼리 부딪혀요(충). 약속 시간부터 맞춰 보세요.",
    });
  } else if (ba === bb) {
    points.push({
      tone: "info",
      title: "하루 리듬이 닮았어요",
      body: "태어난 날의 아래 글자가 같아요. 배고픈 시간도 졸린 시간도 비슷해요.",
    });
  }
  return points;
}

function combinedPoint(combined: Record<Element, number>): ReportPoint {
  const empty = ELEMENTS.filter((e) => combined[e] === 0);
  if (empty.length) {
    const e = empty[0];
    return {
      tone: "care",
      title: `둘 다 ${josa(LABEL[e], "이", "가")} 없어요`,
      body: `합쳐도 ${LABEL[e]} 기운이 비어 있어요. 둘 다 ${WITHOUT[e]}.`,
    };
  }
  const most = ELEMENTS.reduce((m, e) => (combined[e] > combined[m] ? e : m), ELEMENTS[0]);
  return {
    tone: "good",
    title: "합치면 다섯 기운이 다 있어요",
    body: `둘이 만나면 빈 기운이 없어요. ${josa(LABEL[most], "이", "가")} ${combined[most]}개로 가장 많아서 ${MANY[most]}.`,
  };
}

function headline(score: number, relation: PairReport["relation"]): string {
  if (score >= 90) return "산타가 먼저 찜해 둔 사이예요";
  if (score >= 80) return relation === "clash" ? "티격태격하다 정드는 사이예요" : "이브에 만나면 딱 좋은 사이예요";
  if (score >= 70) return "천천히 데워지는 사이예요";
  return "알수록 재밌는 사이예요";
}

const TIP: Record<PairReport["relation"], string> = {
  help: "받은 만큼 먼저 표현해 보세요. 그러면 오래 가요.",
  same: "이번엔 먼저 양보하는 쪽이 이겨요.",
  clash: "속도만 맞추면 누구보다 단단해져요.",
};

export const HOW_SCORED =
  "점수는 두 사람을 합친 다섯 기운이 고른 정도, 서로 없는 기운을 채워주는지, 사물끼리의 관계로 계산했어요. 재미로 보는 궁합이에요.";

/** a, b는 pair.a, pair.b와 같은 사람이어야 한다. */
export function buildReport(pair: RankedPair, a: ReportInput, b: ReportInput, mine: boolean): PairReport {
  const combined = Object.fromEntries(ELEMENTS.map((e) => [e, a.counts[e] + b.counts[e]])) as Record<
    Element,
    number
  >;
  const { relation, point } = relationPoint(a, b);
  const order = { good: 0, info: 1, care: 2 };
  // 끌리는 점을 먼저, 조심할 점을 뒤에 둔다. 같은 종류는 만든 순서를 지킨다.
  const points = [point, ...fillPoints(a, b), ...dayPoints(a, b), combinedPoint(combined)]
    .slice(0, 6)
    .sort((p, q) => order[p.tone] - order[q.tone]);

  return {
    pair,
    people: [person(a), person(b)],
    combined,
    relation,
    headline: headline(pair.score, relation),
    points,
    tip: TIP[relation],
    howScored: HOW_SCORED,
    mine,
  };
}
