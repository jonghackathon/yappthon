import { createSpace, parseJoinInput, readJson, respond } from "@/lib/db";

// 단톡방 방 만들기. 요청 { member: JoinInput }, 응답 { code }. 방 이름은 만든 사람 닉네임으로 "지수님의 단톡방".
export async function POST(request: Request) {
  return respond(async () => {
    const body = await readJson(request);
    const member = parseJoinInput(body.member);
    const { code } = await createSpace("room", `${member.nickname}님의 단톡방`, member);
    return { code };
  });
}
