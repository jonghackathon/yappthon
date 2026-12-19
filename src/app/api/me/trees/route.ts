import { ApiError, getCurrentUserRow, getMyTrees, respond } from "@/lib/db";

export const dynamic = "force-dynamic";

// 내 트리 모아보기. 응답 MyTrees. 로그인한 회원만 볼 수 있다.
export async function GET() {
  return respond(async () => {
    const user = await getCurrentUserRow();
    if (!user) throw new ApiError(401, "로그인이 필요해요.");
    return getMyTrees(user);
  });
}
