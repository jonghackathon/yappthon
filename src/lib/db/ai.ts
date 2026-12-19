import "server-only";
import { db, dbError, findRoom } from "./store";

// AI 결과지 글을 저장하고 꺼낸다.

export type AiKind = "report";

/** 방이나 트리마다 AI 결과를 저장할 수 있는 횟수. 결과지는 열어본 짝만 만든다. */
export const AI_LIMIT_PER_ROOM = 60;

/** 이 짝으로 이미 만든 AI 결과. 없으면 null */
export async function loadAiResult<T>(code: string, kind: AiKind, pairId: string): Promise<T | null> {
  if (code === "demo") return null;
  const room = await findRoom(code);
  const { data, error } = await db()
    .from("ai_results")
    .select("payload")
    .eq("room_id", room.id)
    .eq("kind", kind)
    .eq("pair_id", pairId)
    .maybeSingle();
  if (error) throw dbError(error);
  return (data?.payload as T | undefined) ?? null;
}

/** 방에서 AI를 더 부를 수 있으면 true. 부르기 전에 확인한다. */
export async function canCallAi(code: string): Promise<boolean> {
  if (code === "demo") return false;
  const room = await findRoom(code);
  const { count, error } = await db()
    .from("ai_results")
    .select("pair_id", { count: "exact", head: true })
    .eq("room_id", room.id);
  if (error) throw dbError(error);
  return (count ?? 0) < AI_LIMIT_PER_ROOM;
}

export async function saveAiResult(code: string, kind: AiKind, pairId: string, payload: unknown): Promise<void> {
  if (code === "demo") return;
  const room = await findRoom(code);
  const { error } = await db()
    .from("ai_results")
    .upsert({ room_id: room.id, kind, pair_id: pairId, payload }, { onConflict: "room_id,kind,pair_id" });
  if (error) throw dbError(error);
}
