import type {
  DateScene,
  FameEntry,
  Member,
  Mission,
  PairReport,
  RankedPair,
  RoomView,
  TreeView,
} from "./types";

// API가 완성되기 전에 화면을 만들 때 쓰는 가짜 데이터. 코드가 demo면 API도 이 값을 돌려준다.
const jisu: Member = { id: "m1", nickname: "지수", element: "snow" };
const doyun: Member = { id: "m2", nickname: "도윤", element: "fire" };
const seoyeon: Member = { id: "m3", nickname: "서연", element: "cookie" };
const minjun: Member = { id: "m4", nickname: "민준", element: "bell" };
const haeun: Member = { id: "m5", nickname: "하은", element: "snow" };

const first: RankedPair = {
  pairId: "p1",
  a: jisu,
  b: doyun,
  score: 94,
  coupleName: "온천 커플",
  goodReason: "지수에게 없는 불을 도윤이 채워줘요",
  badReason: "물과 불은 서로 다투는 사이예요",
};

export const mockRoom: RoomView = {
  code: "demo",
  name: "올해도 솔로인 우리들",
  members: [jisu, doyun, seoyeon, minjun, haeun],
  joined: true,
  top: [
    first,
    {
      pairId: "p2",
      a: seoyeon,
      b: minjun,
      score: 89,
      coupleName: "간식시간 커플",
      goodReason: "종 치면 일단 먹어요",
      badReason: "둘 다 일어날 생각이 없어요",
    },
    {
      pairId: "p3",
      a: haeun,
      b: minjun,
      score: 85,
      coupleName: "눈썰매 커플",
      goodReason: "신나면 아무도 못 말려요",
      badReason: "멈추는 법을 몰라요",
    },
  ],
  myBest: first,
};

export const mockDate: DateScene = {
  pair: first,
  good: [
    { speaker: "b", text: "이브에 뭐 해요?", fromPlan: false },
    { speaker: "a", text: "귤 까면서 영화요.", fromPlan: true },
    { speaker: "b", text: "귤 한 박스 들고 갈게요.", fromPlan: true },
  ],
  fight: [
    { speaker: "b", text: "오늘 어땠어요? 솔직하게요!", fromPlan: false },
    { speaker: "a", text: "좋았어요.", fromPlan: false },
    { speaker: "b", text: "그게 끝이에요?", fromPlan: false },
  ],
  santaComment: "벽난로는 재촉하지 말고, 눈은 조금만 더 말해줘요.",
};

export const mockMission: Mission = {
  pair: first,
  title: "이브에 귤 한 박스 나눠 까기",
  reason: "한 명은 귤 까면서 영화, 한 명은 귤 한 박스. 이미 답이 나왔네요.",
  shareText: "둘이 영화 뭐 볼 건지 여기서 정해.",
};

// 트리: 지수가 만든 트리에 네 명이 걸렸다. 보는 사람은 걸린 사람(도윤)이다. 순위는 전원이 보인다.
export const mockTree: TreeView = {
  code: "demo",
  name: "지수님의 트리",
  owner: jisu,
  viewer: "guest",
  guests: [doyun, seoyeon, minjun, haeun],
  ranking: [
    first,
    {
      pairId: "p4",
      a: jisu,
      b: minjun,
      score: 88,
      coupleName: "눈썰매 커플",
      goodReason: "한 사람에게 없는 트리 기운을 다른 사람이 채워줘요",
      badReason: "한쪽이 계속 챙겨주다가 먼저 지칠 수 있어요",
    },
    {
      pairId: "p5",
      a: jisu,
      b: seoyeon,
      score: 81,
      coupleName: "슈거파우더 커플",
      goodReason: "한 사람에게 없는 벽난로 기운을 다른 사람이 채워줘요",
      badReason: "좋아하는 속도가 달라서 가끔 부딪혀요",
    },
    {
      pairId: "p6",
      a: jisu,
      b: haeun,
      score: 72,
      coupleName: "눈사람 커플",
      goodReason: "둘이 가진 기운이 비슷해서 말이 잘 통해요",
      badReason: "너무 닮아서 둘 다 먼저 양보하지 않아요",
    },
  ],
  myPair: first,
};

export const mockReport: PairReport = {
  pair: first,
  people: [
    {
      member: jisu,
      dayMaster: "임수, 큰 바다",
      summary: "조용히 스며드는 사람",
      counts: { tree: 1, fire: 0, cookie: 1, bell: 1, snow: 3 },
      missing: ["fire"],
    },
    {
      member: doyun,
      dayMaster: "병화, 한낮의 해",
      summary: "옆에 있으면 금방 따뜻해지는 사람",
      counts: { tree: 2, fire: 3, cookie: 1, bell: 0, snow: 0 },
      missing: ["bell", "snow"],
    },
  ],
  combined: { tree: 3, fire: 3, cookie: 2, bell: 1, snow: 3 },
  relation: "clash",
  headline: "산타가 먼저 찜해 둔 사이예요",
  points: [
    {
      tone: "care",
      title: "지수님이 도윤님을 이기는 사이",
      body: "눈이 벽난로 불을 꺼뜨려요. 오행으로는 수극화. 긴장감이 설렘이 되기도 해요.",
    },
    {
      tone: "good",
      title: "지수님에게 없는 벽난로",
      body: "벽난로 기운이 없으면 좋아해도 티를 안 내요. 도윤님이 벽난로를 3개 가져서 그 빈자리를 채워줘요.",
    },
    {
      tone: "good",
      title: "도윤님에게 없는 눈",
      body: "눈 기운이 없으면 생각보다 말이 먼저 나가요. 지수님이 눈을 3개 가져서 그 빈자리를 채워줘요.",
    },
    {
      tone: "care",
      title: "하루 리듬이 달라요",
      body: "태어난 날의 아래 글자끼리 부딪혀요(충). 약속 시간부터 맞춰 보세요.",
    },
    {
      tone: "good",
      title: "합치면 다섯 기운이 다 있어요",
      body: "둘이 만나면 빈 기운이 없어요. 트리가 3개로 가장 많아서 계획을 세우면 끝까지 밀고 가요.",
    },
  ],
  tip: "속도만 맞추면 누구보다 단단해져요.",
  howScored:
    "점수는 두 사람을 합친 다섯 기운이 고른 정도, 서로 없는 기운을 채워주는지, 사물끼리의 관계로 계산했어요. 재미로 보는 궁합이에요.",
  mine: true,
};

export const mockFame: FameEntry[] = [
  { rank: 1, code: "demo", pairId: "p1", coupleName: "온천 커플", score: 94, elements: ["snow", "fire"] },
  { rank: 2, code: "demo", pairId: "p4", coupleName: "눈썰매 커플", score: 88, elements: ["snow", "bell"] },
  { rank: 3, code: "demo", pairId: "p5", coupleName: "슈거파우더 커플", score: 81, elements: ["snow", "cookie"] },
];
