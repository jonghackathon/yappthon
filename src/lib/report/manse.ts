import type { Element, Member, ReportPoint } from "@/shared/types";

/**
 * 만세력(태어난 날의 기둥과 다섯 기운의 개수)으로 두 사람 사이의 궁합 근거를 찾는다.
 * 십성, 짝의 자리(일지), 일지끼리의 합과 충, 신강과 신약, 음양, 천간합을 본다.
 * 저장하는 것은 일주(두 글자)와 기운 개수뿐이라 년주, 월주, 시주는 쓰지 않는다.
 * 일주의 아래 글자는 생일을 짐작하게 할 수 있어 글자 대신 관계만 문장에 쓴다.
 */

export type ReportInput = {
  member: Member;
  counts: Record<Element, number>;
  /** 태어난 날의 기둥, 예: "임신". 서버 안에서만 쓰고 응답과 AI 요청에는 넣지 않는다 */
  dayPillar: string;
};

/** 서로 낳아주는 순서. 트리 → 벽난로 → 쿠키 → 종 → 눈 → 트리 */
export const ELEMENTS: Element[] = ["tree", "fire", "cookie", "bell", "snow"];

export const LABEL: Record<Element, string> = {
  tree: "트리",
  fire: "벽난로",
  cookie: "쿠키",
  bell: "종",
  snow: "눈",
};

export const OHAENG: Record<Element, string> = { tree: "목", fire: "화", cookie: "토", bell: "금", snow: "수" };

export const STEM_ELEMENT: Record<string, Element> = {
  갑: "tree", 을: "tree", 병: "fire", 정: "fire", 무: "cookie",
  기: "cookie", 경: "bell", 신: "bell", 임: "snow", 계: "snow",
};

const BRANCH_ELEMENT: Record<string, Element> = {
  자: "snow", 축: "cookie", 인: "tree", 묘: "tree", 진: "cookie", 사: "fire",
  오: "fire", 미: "cookie", 신: "bell", 유: "bell", 술: "cookie", 해: "snow",
};

const YANG_STEMS = "갑병무경임";

// 천간합: 태어난 날의 첫 글자끼리 끌어당기는 짝
const STEM_PAIRS = ["갑기", "을경", "병신", "정임", "무계"];
// 태어난 날의 아래 글자끼리의 관계
const BRANCH_HARMONY = ["자축", "인해", "묘술", "진유", "사신", "오미"]; // 육합
const BRANCH_CLASH = ["자오", "축미", "인신", "묘유", "진술", "사해"]; // 충
const BRANCH_TEAMS = ["신자진", "해묘미", "인오술", "사유축"]; // 삼합
const BRANCH_SULK = ["자미", "축오", "인유", "묘신", "진해", "사술"]; // 원진

/** 받침이 있으면 앞 조사, 없으면 뒤 조사. josa("종", "이", "가") → "종이" */
export const josa = (word: string, withBatchim: string, without: string) =>
  word + ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? withBatchim : without);

/** "정재" → "예요", "정관" → "이에요" */
const copula = (word: string) => josa(word, "이에요", "예요").slice(word.length);

const isPair = (list: string[], x: string, y: string) => list.includes(x + y) || list.includes(y + x);
const dayElement = (p: ReportInput) => STEM_ELEMENT[p.dayPillar[0]] ?? p.member.element;
const isYang = (p: ReportInput) => YANG_STEMS.includes(p.dayPillar[0]);

type TenGod = { name: string; title: string; tone: ReportPoint["tone"]; body: (me: string, other: string) => string };

// 십성: 상대의 일간이 나의 일간에게 어떤 존재인지. [음양이 같을 때, 다를 때]
const TEN_GODS: [TenGod, TenGod][] = [
  [
    { name: "비견", title: "어깨를 나란히 하는 친구", tone: "good", body: () => "같은 기운이라 친구처럼 편하고, 옆에 있으면 든든해요" },
    { name: "겁재", title: "닮았지만 은근한 라이벌", tone: "info", body: () => "닮은 만큼 지기 싫어서 서로 승부욕이 생겨요" },
  ],
  [
    { name: "식신", title: "자꾸 챙겨주고 싶은 사람", tone: "good", body: (me) => `${me}님이 먼저 베풀고, 같이 있으면 잘 먹고 잘 웃어요` },
    { name: "상관", title: "끼를 끌어내는 사람", tone: "good", body: (me, other) => `${me}님의 말솜씨와 장난기가 ${other}님 앞에서 터져 나와요` },
  ],
  [
    { name: "편재", title: "궁금해서 자꾸 다가가고 싶은 사람", tone: "good", body: (me) => `설레고 궁금해서 ${me}님이 먼저 움직이게 돼요` },
    { name: "정재", title: "아끼고 지켜주고 싶은 사람", tone: "good", body: (me) => `${me}님이 꾸준히 아끼고 책임지고 싶어 해요` },
  ],
  [
    { name: "편관", title: "긴장되지만 강하게 끌리는 사람", tone: "info", body: (me, other) => `${other}님 앞에서는 ${me}님이 괜히 긴장하고 더 잘하고 싶어져요` },
    { name: "정관", title: "믿고 따르게 되는 사람", tone: "good", body: (me, other) => `${other}님이 ${me}님을 반듯하게 잡아줘서 믿음이 가요` },
  ],
  [
    { name: "편인", title: "말 안 해도 알아채는 사람", tone: "good", body: (me, other) => `${other}님이 ${me}님의 속마음을 귀신같이 알아채요` },
    { name: "정인", title: "기대어 쉴 수 있는 사람", tone: "good", body: (me, other) => `${other}님 곁에서는 ${me}님이 마음 놓고 쉴 수 있어요` },
  ],
];

/** other가 me에게 어떤 십성인지 */
export function tenGod(me: ReportInput, other: ReportInput): TenGod {
  const gap = (ELEMENTS.indexOf(dayElement(other)) - ELEMENTS.indexOf(dayElement(me)) + 5) % 5;
  return TEN_GODS[gap][isYang(me) === isYang(other) ? 0 : 1];
}

function tenGodPoints(a: ReportInput, b: ReportInput): ReportPoint[] {
  const [na, nb] = [a.member.nickname, b.member.nickname];
  const [toA, toB] = [tenGod(a, b), tenGod(b, a)];
  if (toA.name === toB.name) {
    return [
      {
        tone: toA.tone,
        title: `서로에게 ${toA.title}`,
        body: `사주로 보면 두 사람은 서로의 '${toA.name}'${copula(toA.name)}. ${toA.body(na, nb)}.`,
      },
    ];
  }
  const point = (god: TenGod, me: string, other: string): ReportPoint => ({
    tone: god.tone,
    title: `${me}님에게 ${other}님은 ${god.title}`,
    body: `사주로 보면 ${other}님은 ${me}님의 '${god.name}'${copula(god.name)}. ${god.body(me, other)}.`,
  });
  return [point(toA, na, nb), point(toB, nb, na)];
}

/** 천간합: 일간끼리 끌어당기는 짝 */
function stemPairPoint(a: ReportInput, b: ReportInput): ReportPoint[] {
  const [sa, sb] = [a.dayPillar[0], b.dayPillar[0]];
  if (!isPair(STEM_PAIRS, sa, sb)) return [];
  const name = (s: string) => s + OHAENG[STEM_ELEMENT[s]];
  return [
    {
      tone: "good",
      title: "처음 봐도 끌리는 사이",
      body: `${josa(name(sa), "과", "와")} ${josa(name(sb), "은", "는")} 서로 합을 이루는 글자예요(천간합). 사주에서 가장 대표적인 끌림이에요.`,
    },
  ];
}

/** 일지는 짝의 자리다. 그 자리에 상대의 기운이 앉아 있는지 본다 */
function spousePoints(a: ReportInput, b: ReportInput): ReportPoint[] {
  const points: ReportPoint[] = [];
  for (const [me, other] of [
    [a, b],
    [b, a],
  ]) {
    const seat = BRANCH_ELEMENT[me.dayPillar[1]];
    if (seat !== dayElement(other)) continue;
    points.push({
      tone: "good",
      title: `${me.member.nickname}님의 짝 자리에 ${other.member.nickname}님이 있어요`,
      body: `태어난 날의 아래 글자는 사주에서 짝의 자리예요. ${me.member.nickname}님의 그 자리에 ${other.member.nickname}님과 같은 ${LABEL[seat]} 기운이 앉아 있어요.`,
    });
  }
  return points;
}

/** 일지끼리의 관계. 충, 육합, 삼합, 원진, 같은 글자 순으로 하나만 고른다 */
function branchPoint(a: ReportInput, b: ReportInput): ReportPoint[] {
  const [x, y] = [a.dayPillar[1], b.dayPillar[1]];
  if (isPair(BRANCH_CLASH, x, y)) {
    return [{ tone: "care", title: "하루 리듬이 달라요", body: "태어난 날의 아래 글자끼리 부딪혀요(충). 약속 시간부터 맞춰 보세요." }];
  }
  if (isPair(BRANCH_HARMONY, x, y)) {
    return [{ tone: "good", title: "속마음이 잘 맞아요", body: "태어난 날의 아래 글자끼리 합을 이뤄요(육합). 같이 있으면 마음이 편해요." }];
  }
  if (x !== y && BRANCH_TEAMS.some((team) => team.includes(x) && team.includes(y))) {
    return [{ tone: "good", title: "같은 방향을 보는 사이", body: "태어난 날의 아래 글자끼리 한 팀이에요(삼합). 가고 싶은 곳과 하고 싶은 일이 잘 겹쳐요." }];
  }
  if (isPair(BRANCH_SULK, x, y)) {
    return [{ tone: "care", title: "좋다가도 서운해지기 쉬워요", body: "태어난 날의 아래 글자끼리 살짝 어긋나요(원진). 서운한 건 그날 바로 말해요." }];
  }
  if (x === y) {
    return [{ tone: "info", title: "하루 리듬이 닮았어요", body: "태어난 날의 아래 글자가 같아요. 배고픈 시간도 졸린 시간도 비슷해요." }];
  }
  return [];
}

/** 나와 같은 기운, 나를 낳아주는 기운이 절반 이상이면 신강, 4분의 1 이하면 신약 */
export function strength(p: ReportInput): "strong" | "weak" | "even" {
  const me = ELEMENTS.indexOf(dayElement(p));
  const total = ELEMENTS.reduce((sum, e) => sum + p.counts[e], 0);
  if (!total) return "even";
  const ratio = (p.counts[ELEMENTS[me]] + p.counts[ELEMENTS[(me + 4) % 5]]) / total;
  return ratio >= 0.5 ? "strong" : ratio <= 0.25 ? "weak" : "even";
}

function strengthPoint(a: ReportInput, b: ReportInput): ReportPoint[] {
  const [sa, sb] = [strength(a), strength(b)];
  if (sa === "even" || sb === "even") return [];
  if (sa === sb) {
    return sa === "strong"
      ? [{ tone: "care", title: "둘 다 주관이 뚜렷해요", body: "둘 다 자기 기운이 센 편(신강)이라 양보가 늦어요. 정할 일은 번갈아 정해 보세요." }]
      : [{ tone: "info", title: "둘 다 조심스러워요", body: "둘 다 상대에게 맞추는 편(신약)이라 진도가 느릴 수 있어요. 먼저 말을 꺼내는 쪽이 필요해요." }];
  }
  const [strong, weak] = sa === "strong" ? [a, b] : [b, a];
  return [
    {
      tone: "good",
      title: "끌어주고 받쳐주는 균형",
      body: `${strong.member.nickname}님은 자기 기운이 뚜렷하고(신강), ${weak.member.nickname}님은 맞춰주는 힘이 좋아요(신약). 한 사람이 끌고 한 사람이 받쳐줘요.`,
    },
  ];
}

function yinYangPoint(a: ReportInput, b: ReportInput): ReportPoint[] {
  if (isYang(a) !== isYang(b)) {
    const [yang, yin] = isYang(a) ? [a, b] : [b, a];
    return [
      {
        tone: "good",
        title: "음양이 맞물려요",
        body: `${yang.member.nickname}님은 밖으로 드러내는 양, ${yin.member.nickname}님은 안으로 담는 음의 기운이에요. 한쪽이 말하면 한쪽이 들어줘요.`,
      },
    ];
  }
  return isYang(a)
    ? [{ tone: "info", title: "둘 다 드러내는 양의 기운", body: "둘 다 표현이 빠르고 솔직해요. 신날 때도 두 배, 다툴 때도 두 배예요." }]
    : [{ tone: "info", title: "둘 다 담아두는 음의 기운", body: "둘 다 속으로 오래 생각해요. 말로 꺼내야 오해가 안 쌓여요." }];
}

/** 일주로 찾은 근거. 앞에 있을수록 궁합에서 크게 보는 것이다 */
export function dayPillarPoints(a: ReportInput, b: ReportInput): {
  strong: ReportPoint[];
  extra: ReportPoint[];
} {
  return {
    strong: [...stemPairPoint(a, b), ...tenGodPoints(a, b), ...spousePoints(a, b)],
    extra: [...branchPoint(a, b), ...strengthPoint(a, b), ...yinYangPoint(a, b)],
  };
}
