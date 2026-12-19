import { addMember, findRoom, parseJoinInput, readJson, respond } from "@/lib/db";

// 방에 들어오기. 요청 JoinInput, 응답 { memberId }. 이미 들어온 사람이면 같은 memberId를 돌려준다.
export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return respond(async () => {
    const input = parseJoinInput(await readJson(request));
    if (code === "demo") return { memberId: "demo" };
    const member = await addMember(await findRoom(code, "room"), input);
    return { memberId: member.id };
  });
}
