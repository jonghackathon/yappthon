import "server-only";
import { createClient } from "@supabase/supabase-js";

// 서버(API)에서만 쓰는 연결. 비밀 키는 RLS를 건너뛰므로 화면 코드에서 부르지 않는다.
export function supabaseServer() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL 또는 SUPABASE_SECRET_KEY가 없습니다.");
  return createClient(url, key, { auth: { persistSession: false } });
}
