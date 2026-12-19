import type { DateScene, Member, Mission, RankedPair, RoomView } from "./types";

// 다른 담당의 기능이 완성되기 전에 화면을 만들 때 쓰는 가짜 데이터.
const jisu: Member = { id: "m1", nickname: "지수", element: "snow" };
const doyun: Member = { id: "m2", nickname: "도윤", element: "fire" };
const seoyeon: Member = { id: "m3", nickname: "서연", element: "cookie" };
const minjun: Member = { id: "m4", nickname: "민준", element: "bell" };
const haeun: Member = { id: "m5", nickname: "하은", element: "snow" };

const first: RankedPair = {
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
      a: seoyeon,
      b: minjun,
      score: 89,
      coupleName: "간식시간 커플",
      goodReason: "종 치면 일단 먹어요",
      badReason: "둘 다 일어날 생각이 없어요",
    },
    {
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
