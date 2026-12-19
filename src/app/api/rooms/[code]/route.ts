import { getRoomView, respond } from "@/lib/db";

export const dynamic = "force-dynamic";

// 응답 RoomView. 화면은 3초마다 다시 부른다.
export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return respond(() => getRoomView(code));
}
