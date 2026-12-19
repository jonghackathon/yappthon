import { createSpace, parseJoinInput, parseRoomName, readJson, respond } from "@/lib/db";

// 단톡방 방 만들기. 요청 { name, member: JoinInput }, 응답 { code }
export async function POST(request: Request) {
  return respond(async () => {
    const body = await readJson(request);
    const { code } = await createSpace("room", parseRoomName(body.name), parseJoinInput(body.member));
    return { code };
  });
}
