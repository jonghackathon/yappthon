import "server-only";
import { askModel } from "@/lib/ai/model";
import type { ReportPrompt } from "./prompt";

/**
 * 결과지 프롬프트를 AI에 보내고 받은 글(JSON 문자열)을 돌려준다.
 * AI 호출은 src/lib/ai/model.ts 한 곳에서 한다. 키나 모델이 없거나 실패하면 null이고, 규칙으로 쓴 결과지가 나간다.
 * 10초 제한은 부르는 쪽(src/lib/db/views.ts)에서 건다.
 */
export async function callReportModel(prompt: ReportPrompt, signal: AbortSignal): Promise<string | null> {
  return askModel(prompt.system, prompt.user, signal);
}
