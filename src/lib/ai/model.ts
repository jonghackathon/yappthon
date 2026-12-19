import "server-only";

// AI를 부르는 곳은 여기 하나다. Vercel AI Gateway의 Chat Completions를 fetch로 부른다.
// 환경 변수 AI_GATEWAY_API_KEY(Vercel 배포에서는 VERCEL_OIDC_TOKEN)와 AI_GATEWAY_MODEL이 있어야 켜진다.
// 모델 이름은 https://ai-gateway.vercel.sh/v1/models 에 있는 "회사/모델" 문자열이다.

const ENDPOINT = "https://ai-gateway.vercel.sh/v1/chat/completions";

/**
 * AI가 쓴 글을 돌려준다. 키나 모델이 없거나, 실패하거나, 시간이 넘으면 null.
 * 던지지 않고, 보낸 글과 받은 글을 로그에 남기지 않는다.
 */
export async function askModel(system: string, user: string, signal: AbortSignal): Promise<string | null> {
  const key = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN;
  const model = process.env.AI_GATEWAY_MODEL;
  if (!key || !model) return null;

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        stream: false,
      }),
      signal,
    });
    if (!res.ok) {
      console.error("AI 호출 실패:", res.status);
      return null;
    }
    const data = (await res.json()) as { choices?: { message?: { content?: unknown } }[] };
    const content = data.choices?.[0]?.message?.content;
    return typeof content === "string" ? content : null;
  } catch (error) {
    console.error("AI 호출 실패:", error instanceof Error ? error.name : "알 수 없음");
    return null;
  }
}
