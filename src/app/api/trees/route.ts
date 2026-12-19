import { createSpace, getCurrentUserRow, linkTree, parseJoinInput, readJson, respond } from "@/lib/db";

// 내 트리 만들기. 요청 JoinInput, 응답 { code }. 만든 사람이 트리 주인이 된다.
export async function POST(request: Request) {
  return respond(async () => {
    const input = parseJoinInput(await readJson(request));
    const { code } = await createSpace("tree", `${input.nickname}님의 트리`, input);
    // 로그인한 회원이면 내 트리 모아보기에 남긴다.
    const user = await getCurrentUserRow();
    if (user) await linkTree(user.id, code, "owner");
    return { code };
  });
}
