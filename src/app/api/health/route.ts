export const dynamic = "force-dynamic";

// 배포와 Supabase 연결 확인용: /api/health
export async function GET() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return Response.json({ app: "ok", supabase: "환경 변수 없음" });

  try {
    const res = await fetch(`${url}/rest/v1/`, {
      headers: { apikey: key },
      signal: AbortSignal.timeout(5000),
    });
    return Response.json(
      { app: "ok", supabase: res.ok ? "ok" : `오류 ${res.status}` },
      { status: res.ok ? 200 : 503 },
    );
  } catch {
    return Response.json({ app: "ok", supabase: "연결 실패" }, { status: 503 });
  }
}
