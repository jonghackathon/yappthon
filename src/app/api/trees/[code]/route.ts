import { getTreeView, respond } from "@/lib/db";

export const dynamic = "force-dynamic";

// 응답 TreeView. 누가 보느냐(주인, 걸린 사람, 처음 온 사람)에 따라 보이는 이름이 다르다.
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return respond(() => getTreeView(code));
}
