import {
  ApiError,
  getCurrentUserRow,
  joinTree,
  joinTreeWithSaju,
  mirrorOwnerToMyTree,
  parseTreeJoinInput,
  readJson,
  respond,
} from "@/lib/db";

// 트리에 걸리기. 요청 TreeJoinInput 또는 { useAccount: true }, 응답 TreeJoinResult (+ mirrored).
// 로그인 회원이 다른 트리에 선물을 걸면, 상대 주인의 선물도 내 트리에 자동으로 함께 걸린다.
export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return respond(async () => {
    const body = await readJson(request);
    let result;
    if (body.useAccount === true) {
      const user = await getCurrentUserRow();
      if (!user) throw new ApiError(401, "로그인이 필요해요.");
      result = await joinTreeWithSaju(
        code,
        { nickname: user.nickname, element: user.element, counts: user.counts, dayPillar: user.day_pillar },
        null,
      );
    } else {
      result = await joinTree(code, parseTreeJoinInput(body));
    }
    const mirrored = await mirrorOwnerToMyTree(code);
    return { ...result, mirrored };
  });
}
