import "server-only";
import type { ReportPrompt } from "./prompt";

/**
 * 결과지 프롬프트를 AI에 보내고 받은 글(JSON 문자열)을 돌려준다.
 * 아직 AI를 정하지 않아 null을 돌려준다. 그동안은 규칙으로 쓴 결과지가 나간다.
 *
 * AI를 정하면 여기만 채운다.
 * - 키는 서버 환경 변수로만 읽는다. NEXT_PUBLIC_을 붙이지 않는다.
 * - prompt.system은 시스템 지시, prompt.user는 사용자 메시지로 보낸다.
 * - 10초 제한은 부르는 쪽(src/lib/db/views.ts)에서 건다.
 */
export async function callReportModel(prompt: ReportPrompt, signal: AbortSignal): Promise<string | null> {
  void prompt;
  void signal;
  return null;
}
