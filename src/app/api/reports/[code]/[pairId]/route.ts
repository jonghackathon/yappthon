import { getReport, respond } from "@/lib/db";

export const dynamic = "force-dynamic";

// 응답 PairReport. 두 사람 본인, 3위 안의 짝, 명예의 전당 짝만 볼 수 있고 나머지는 403이다.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string; pairId: string }> },
) {
  const { code, pairId } = await params;
  return respond(() => getReport(code, pairId));
}
