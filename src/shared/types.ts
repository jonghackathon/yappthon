// 네 명이 함께 쓰는 약속. D만 고치고, 바꾸면 모두에게 알린다.

export type Element = "tree" | "fire" | "cookie" | "bell" | "snow";

/** C가 만드는 사주 결과. 생일은 들어 있지 않다. */
export type SajuPillars = {
  year: string;
  month: string;
  day: string;
  hour: string | null;
};

export type SajuResult = {
  /** 내 사물 (일간의 오행) */
  element: Element;
  /** 사주에 들어 있는 기운의 개수 */
  counts: Record<Element, number>;
  /** 태어난 날의 기둥(일주). 10천간·배우자궁 심화 풀이에 사용 */
  dayPillar?: string;
  /** 사주 4기둥 (내 진단서 표시에만 사용, DB 미저장) */
  pillars?: SajuPillars;
};

/** 생일 입력. 서버로 보낼 때만 쓰고 다시 돌려주지 않는다. */
export type BirthInput = {
  /** 양력 YYYY-MM-DD */
  date: string;
  /** HH:mm, 모르면 null */
  time: string | null;
};

/** 방을 만들거나 들어올 때 보내는 값 */
export type JoinInput = {
  nickname: string;
  birth: BirthInput;
};

export type Member = {
  id: string;
  nickname: string;
  element: Element;
};

/** C가 계산하는 두 사람의 궁합 */
export type MatchResult = {
  /** 0~100. 순서를 바꿔도, 다시 계산해도 같은 점수 */
  score: number;
  coupleName: string;
  goodReason: string;
  badReason: string;
};

export type RankedPair = MatchResult & {
  /** 결과지 주소에 쓴다: /api/reports/[code]/[pairId] */
  pairId: string;
  a: Member;
  b: Member;
};

/** D의 GET /api/rooms/[code] 응답 */
export type RoomView = {
  code: string;
  name: string;
  members: Member[];
  /** 보고 있는 사람이 이 방에 들어왔으면 true */
  joined: boolean;
  /** 3명 미만이면 빈 배열, 이후에는 3위까지만 */
  top: RankedPair[];
  /** 나와 가장 잘 맞는 짝. 들어오지 않았거나 혼자면 null */
  myBest: RankedPair | null;
};

/** GET /api/trees/[code] 응답. 트리 주인과 걸린 사람 사이의 궁합만 센다. 누구에게나 전부 보인다. */
export type TreeView = {
  code: string;
  /** "지수님의 트리" */
  name: string;
  owner: Member;
  /** owner 트리 주인, guest 이미 걸린 사람, visitor 아직 안 걸린 사람 */
  viewer: "owner" | "guest" | "visitor";
  /** 걸린 사람, 걸린 순서 */
  guests: Member[];
  /** 걸린 사람 전원의 순위. 점수가 높은 순, 동점이면 먼저 걸린 사람이 위. a가 주인이다 */
  ranking: RankedPair[];
  /** 걸린 사람이 보는 나와 주인의 궁합. 그 밖에는 null */
  myPair: RankedPair | null;
};

/** 결과지에서 한 사람의 사주 풀이. 생일과 기둥 글자는 들어 있지 않다. */
export type ReportPerson = {
  member: Member;
  /** 태어난 날의 첫 글자 풀이. 예: "임수, 큰 바다" */
  dayMaster: string;
  /** 사물 한 줄. 예: "조용히 스며드는 사람" */
  summary: string;
  counts: Record<Element, number>;
  /** 하나도 없는 기운 */
  missing: Element[];
};

export type ReportPoint = {
  /** good 끌리는 점, care 조심할 점, info 풀이 */
  tone: "good" | "care" | "info";
  title: string;
  body: string;
};

/** GET /api/reports/[code]/[pairId] 응답. 코드가 사주 규칙으로 만든다. */
export type PairReport = {
  pair: RankedPair;
  /** pair.a, pair.b 순서 */
  people: [ReportPerson, ReportPerson];
  /** 두 사람의 기운을 합친 개수 */
  combined: Record<Element, number>;
  /** help 돕는 사이, same 닮은 사이, clash 다투는 사이 */
  relation: "help" | "same" | "clash";
  /** 결과지 맨 위 한 줄 */
  headline: string;
  /** 왜 잘 맞는지, 어디서 부딪히는지. 3~6개 */
  points: ReportPoint[];
  /** 마지막 한마디 */
  tip: string;
  /** 점수를 어떻게 냈는지 */
  howScored: string;
  /** 보고 있는 사람이 이 짝의 한 사람이면 true */
  mine: boolean;
};

/** GET /api/ranking 응답 한 줄. 이름은 넣지 않는다. */
export type FameEntry = {
  rank: number;
  /** 트리 코드. /tree/[code]로 들어가 볼 수 있다 */
  code: string;
  pairId: string;
  coupleName: string;
  score: number;
  elements: [Element, Element];
};

/** 발표장 자리. 몇 조(1~30)의 몇 번째(1~4) 자리 */
export type SeatSpot = { team: number; seat: number };

/** 트리에 걸리면서 보내는 값. 발표장 QR로 들어오면 seat가 있다 */
export type TreeJoinInput = JoinInput & { seat: SeatSpot | null };

/** POST /api/trees/[code]/members 응답. 몰리면 바로 들어가지 않고 대기 줄에 선다 */
export type TreeJoinResult = {
  /** 대기 번호 */
  turn: number;
  /** 바로 들어갔으면 "in", 기다려야 하면 "waiting" */
  status: "in" | "waiting";
  /** 들어갔을 때만 */
  pair: RankedPair | null;
};

export type LiveGuest = Member & { seat: SeatSpot | null };

/** GET /api/trees/[code]/live 의 tree 이벤트. 트리 전체 모습이라 누구에게나 같다 */
export type TreeLive = {
  code: string;
  name: string;
  owner: Member;
  /** 걸린 순서 */
  guests: LiveGuest[];
  /** 점수가 높은 순. 배열 순서가 등수 */
  ranking: RankedPair[];
  /** 입장 대기 줄. 앞사람부터 */
  queue: { turn: number; nickname: string }[];
  /** 주인 포함 정원 */
  capacity: number;
  /** demo 코드면 true. 화면에 "데모"라고 표시한다 */
  demo: boolean;
};

/** GET /api/trees/[code]/live 의 me 이벤트. 보고 있는 사람마다 다르다 */
export type LiveMe =
  | { status: "visitor" }
  | { status: "owner" }
  | { status: "waiting"; turn: number; ahead: number }
  | { status: "in"; pair: RankedPair; rank: number; seat: SeatSpot | null; seatLost: boolean }
  | { status: "full" };

/** 간단 회원 프로필 (생일·비밀번호 제외) */
export type UserProfile = {
  id: string;
  loginId: string;
  nickname: string;
  element: Element;
  counts: Record<Element, number>;
  contact: string;
  matchingOpen: boolean;
  treeCode: string | null;
};

/** 매칭 추천 후보 (연락처 비공개) */
export type MatchCandidate = {
  userId: string;
  nickname: string;
  element: Element;
  treeCode: string | null;
  score: number;
  coupleName: string;
  goodReason: string;
  badReason: string;
};

/** 매칭 신청/성사 항목 (성사된 경우에만 contact 포함) */
export type MatchRequestView = {
  id: string;
  direction: "incoming" | "outgoing";
  status: "pending" | "accepted" | "rejected";
  partner: {
    userId: string;
    nickname: string;
    element: Element;
    treeCode: string | null;
    contact: string | null;
  };
  score: number;
  coupleName: string;
  goodReason: string;
  badReason: string;
  createdAt: string;
};

export type MatchOverview = {
  me: UserProfile;
  candidates: MatchCandidate[];
  incoming: MatchRequestView[];
  outgoing: MatchRequestView[];
  matched: MatchRequestView[];
};

/** 내 트리 모아보기의 한 줄 (회원만) */
export type MyTree = {
  code: string;
  name: string;
  owner: { nickname: string; element: Element };
  /** 걸린 사람 수 */
  count: number;
  role: "owner" | "guest";
};

export type MyTrees = { made: MyTree[]; joined: MyTree[] };
