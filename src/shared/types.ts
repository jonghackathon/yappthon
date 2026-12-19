// 네 명이 함께 쓰는 약속. D만 고치고, 바꾸면 모두에게 알린다.

export type Element = "tree" | "fire" | "cookie" | "bell" | "snow";

/** C가 만드는 사주 결과. 생일은 들어 있지 않다. */
export type SajuResult = {
  /** 내 사물 (일간의 오행) */
  element: Element;
  /** 사주에 들어 있는 기운의 개수 */
  counts: Record<Element, number>;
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
  /** 처량한 크리스마스 계획, 40자 이하. 건너뛰면 빈 문자열 */
  plan: string;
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

export type RankedPair = MatchResult & { a: Member; b: Member };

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

export type DateLine = {
  speaker: "a" | "b";
  text: string;
  /** 본인이 적은 계획에서 나온 말이면 true */
  fromPlan: boolean;
};

/** C의 POST /api/ai/date 응답 */
export type DateScene = {
  pair: RankedPair;
  good: DateLine[];
  fight: DateLine[];
  santaComment: string;
};

/** C의 POST /api/ai/mission 응답 */
export type Mission = {
  pair: RankedPair;
  title: string;
  reason: string;
  /** 단톡방에 붙여넣을 말 */
  shareText: string;
};
