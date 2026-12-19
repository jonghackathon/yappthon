import { getMission } from "@/lib/ai";
import { readJson, respond } from "@/lib/db";

// 요청 { code }, 응답 Mission. 1위 짝에게 주는 산타의 미션.
export async function POST(request: Request) {
  return respond(async () => getMission((await readJson(request)).code));
}
