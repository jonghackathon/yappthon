import {
  ApiError,
  getCurrentUserRow,
  isGuestOf,
  joinTree,
  joinTreeWithSaju,
  linkTree,
  mirrorOwnerToMyTree,
  parseTreeJoinInput,
  readJson,
  respond,
  viewerHash,
} from "@/lib/db";

// 트리에 걸리기. 요청 TreeJoinInput 또는 { useAccount: true }, 응답 TreeJoinResult (+ mirrored).
// 로그인 회원이 다른 트리에 선물을 걸면, 상대 주인의 선물도 내 트리에 자동으로 함께 걸린다.
export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return respond(async () => {
    const body = await readJson(request);
    const user = await getCurrentUserRow();
    // 다른 기기에서 로그인해 이미 걸린 트리에 또 걸리는 것을 막는다. 같은 기기면 아래에서 내 자리를 돌려준다.
    if (user && !(await viewerHash(code)) && (await isGuestOf(user.id, code))) {
      throw new ApiError(409, "이미 이 트리에 걸려 있어요. 처음 걸린 휴대폰에서 결과를 볼 수 있어요.");
    }
    let result;
    if (body.useAccount === true) {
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
    if (user && user.tree_code !== code) await linkTree(user.id, code, "guest");
    return { ...result, mirrored };
  });
}
