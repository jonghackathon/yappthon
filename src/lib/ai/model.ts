import "server-only";

// AI를 부르는 곳은 여기 하나다. OpenAI 방식의 Chat Completions를 fetch로 부른다.
// 환경 변수 AI_GATEWAY_API_KEY와 AI_GATEWAY_MODEL이 둘 다 있어야 켜진다. 없으면 준비된 문장이 나간다.
// 기본은 Vercel AI Gateway다. 모델 이름은 https://ai-gateway.vercel.sh/v1/models 의 "회사/모델" 문자열이다.
// 다른 곳(Gemini, Groq, OpenRouter 등 OpenAI 호환 주소)을 쓰려면 AI_BASE_URL에 그 주소를 넣는다.
// 예: https://generativelanguage.googleapis.com/v1beta/openai

const GATEWAY = "https://ai-gateway.vercel.sh/v1";

/**
 * AI가 쓴 글을 돌려준다. 키나 모델이 없거나, 실패하거나, 시간이 넘으면 null.
 * 던지지 않고, 보낸 글과 받은 글을 로그에 남기지 않는다.
 */
export async function askModel(system: string, user: string, signal: AbortSignal): Promise<string | null> {
  const key = process.env.AI_GATEWAY_API_KEY;
  const model = process.env.AI_GATEWAY_MODEL;
  if (!key || !model) return null;

  try {
    const base = (process.env.AI_BASE_URL || GATEWAY).replace(/\/+$/, "");
    const res = await fetch(`${base}/chat/completions`, {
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
