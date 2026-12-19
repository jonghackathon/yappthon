import { joinTree, parseTreeJoinInput, readJson, respond } from "@/lib/db";

// 트리에 걸리기. 요청 TreeJoinInput, 응답 TreeJoinResult.
// 한가하면 바로 들어가고(status "in", pair 있음), 몰리면 대기 줄에 선다(status "waiting").
// 대기 순서와 들어간 결과는 GET /api/trees/[code]/live 로 실시간으로 온다.
export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return respond(async () => joinTree(code, parseTreeJoinInput(await readJson(request))));
}
