import { createSpace, parseJoinInput, readJson, respond } from "@/lib/db";

// 내 트리 만들기. 요청 JoinInput, 응답 { code }. 만든 사람이 트리 주인이 된다.
export async function POST(request: Request) {
  return respond(async () => {
    const input = parseJoinInput(await readJson(request));
    const { code } = await createSpace("tree", `${input.nickname}님의 트리`, input);
    return { code };
  });
}
