import { getDateScene } from "@/lib/ai";
import { readJson, respond } from "@/lib/db";

// 요청 { code }, 응답 DateScene. 1위 짝의 AI 분신 데이트.
export async function POST(request: Request) {
  return respond(async () => getDateScene((await readJson(request)).code));
}
