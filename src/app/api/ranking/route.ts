import { getFame, respond } from "@/lib/db";

export const dynamic = "force-dynamic";

// 전체 트리 명예의 전당. 응답 FameEntry[]. 트리마다 1등 짝 하나씩, 10위까지. 이름은 넣지 않는다.
export async function GET() {
  return respond(() => getFame());
}
