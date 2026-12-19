import { calculatePillars } from "@/lib/manse";
import { calculateSaju } from "@/lib/saju";

const BAD_INPUT = "생년월일이나 태어난 시간을 다시 확인해 주세요.";

// 요청 BirthInput, 응답 SajuResult. 생일은 응답과 로그에 넣지 않는다.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const date = body?.date;
  const time = body?.time ?? null;
  if (typeof date !== "string" || (time !== null && typeof time !== "string")) {
    return Response.json({ error: BAD_INPUT }, { status: 400 });
  }

  try {
    const saju = calculateSaju({ date, time });
    const pillars = calculatePillars(date, time);
    return Response.json({ ...saju, dayPillar: pillars.day, pillars });
  } catch (error) {
    if (error instanceof RangeError) return Response.json({ error: BAD_INPUT }, { status: 400 });
    throw error;
  }
}
