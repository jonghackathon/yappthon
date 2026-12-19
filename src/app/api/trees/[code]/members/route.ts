import { addMember, findRoom, getTreeView, parseJoinInput, readJson, respond } from "@/lib/db";

// 트리에 걸리기. 요청 JoinInput, 응답 { memberId, pair }. pair는 주인과 나의 궁합이다.
export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return respond(async () => {
    const input = parseJoinInput(await readJson(request));
    if (code === "demo") return { memberId: "demo", pair: (await getTreeView("demo")).myPair };
    const member = await addMember(await findRoom(code, "tree"), input);
    const view = await getTreeView(code, member.id);
    return { memberId: member.id, pair: view.myPair };
  });
}
