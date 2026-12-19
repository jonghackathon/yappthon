import type { Element, PairReport, RankedPair, ReportPerson, ReportPoint } from "@/shared/types";
import { ELEMENTS, LABEL, OHAENG, STEM_ELEMENT, dayPillarPoints, josa, type ReportInput } from "./manse";

/**
 * 두 사람의 사주로 궁합 결과지를 만든다. AI를 쓰지 않고 정해진 규칙으로만 쓴다.
 * 점수는 matchPair가 낸 값을 그대로 쓰고, 여기서는 "왜 그런지"만 풀어 쓴다.
 * 다섯 기운으로 보는 근거는 이 파일에, 만세력(일주)으로 보는 근거는 manse.ts에 있다.
 * AI가 켜져 있으면 buildEvidence의 근거로 AI가 문장을 다시 쓴다(prompt.ts).
 */

export { LABEL, type ReportInput };

const SUMMARY: Record<Element, string> = {
  tree: "한번 마음먹으면 곧게 자라는 사람",
  fire: "옆에 있으면 금방 따뜻해지는 사람",
  cookie: "묵묵히 곁을 지켜주는 사람",
  bell: "할 말은 또렷하게 하는 사람",
  snow: "조용히 스며드는 사람",
};

export const WITHOUT: Record<Element, string> = {
  tree: "먼저 시작하는 게 어려워요",
  fire: "좋아해도 티를 안 내요",
  cookie: "마음이 자주 바뀌어요",
  bell: "거절을 잘 못 해요",
  snow: "생각보다 말이 먼저 나가요",
};

/** 많을 때 드러나는 모습 */
export const MANY: Record<Element, string> = {
  tree: "계획을 세우면 끝까지 밀고 가요",
  fire: "같이 있으면 분위기가 금방 달아올라요",
  cookie: "약속을 잘 지키고 오래 가요",
  bell: "솔직하게 말해서 오해가 적어요",
  snow: "말없이도 마음을 잘 읽어요",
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
        body: `둘 다 ${josa(LABEL[x], "이에요", "예요")}. 굳이 길게 설명하지 않아도 서로의 감정과 취향을 바로 알아채서 처음 만나도 금방 편해져요. 다만 자존심과 고집도 비슷해서 사소한 의견 차이가 생기면 둘 다 먼저 굽히지 않을 수 있으니, 가끔은 웃으며 한 번씩 져주는 여유가 포인트예요.`,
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
        body: `${FEEDS[from]}. 오행으로는 ${OHAENG[from]}생${OHAENG[to]}, 자연스럽게 서로를 북돋아 주는 상생의 흐름이에요. 함께 있으면 ${taker}님이 유독 편안함과 자신감을 얻고, ${giver}님도 챙겨주는 보람을 느끼며 대화 템포가 부드럽게 이어져요.`,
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
      body: `${PRESSES[from]}. 오행으로는 ${OHAENG[from]}극${OHAENG[to]}이라 서로 다른 리듬과 관점이 부딪히며 묘한 긴장감과 강한 끌림이 동시에 생겨요. 초반엔 속도 차이로 작은 오해가 생길 수 있으니, ${strong}님이 한 박자만 속도를 낮추고 ${soft}님의 이야기를 끝까지 들어주면 훨씬 깊어져요.`,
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

const combine = (a: ReportInput, b: ReportInput) =>
  Object.fromEntries(ELEMENTS.map((e) => [e, a.counts[e] + b.counts[e]])) as Record<Element, number>;

/**
 * 두 사람 사이에서 찾은 근거를 모두 돌려준다. 앞에 있을수록 궁합에서 크게 보는 것이다.
 * 규칙 결과지는 앞의 6개를 쓰고, AI에게는 전부 보낸다.
 */
export function buildEvidence(a: ReportInput, b: ReportInput): { relation: PairReport["relation"]; evidence: ReportPoint[] } {
  const { relation, point } = relationPoint(a, b);
  const day = dayPillarPoints(a, b);
  return {
    relation,
    evidence: [point, ...day.strong, ...fillPoints(a, b), ...day.extra, combinedPoint(combine(a, b))],
  };
}

/** a, b는 pair.a, pair.b와 같은 사람이어야 한다. */
export function buildReport(pair: RankedPair, a: ReportInput, b: ReportInput, mine: boolean): PairReport {
  const { relation, evidence } = buildEvidence(a, b);
  const order = { good: 0, info: 1, care: 2 };
  // 끌리는 점을 먼저, 조심할 점을 뒤에 둔다. 같은 종류는 만든 순서를 지킨다.
  const points = evidence.slice(0, 6).sort((p, q) => order[p.tone] - order[q.tone]);

  return {
    pair,
    people: [person(a), person(b)],
    combined: combine(a, b),
    relation,
    headline: headline(pair.score, relation),
    points,
    tip: TIP[relation],
    howScored: HOW_SCORED,
    mine,
  };
}
