import "server-only";
import { mockRoom } from "@/shared/mock";
import type { RankedPair } from "@/shared/types";
import { ROOM_MIN, db, dbError, findRoom, getMembers, listMembers, toRanked, topPairs } from "./store";

// AI API에서 쓰는 함수. 데이트와 미션의 대상은 항상 1위 짝이다.

export type AiKind = "date" | "mission" | "report";

export type TopPair = {
  kind: "room" | "tree";
  pair: RankedPair;
  /** pair.a, pair.b가 적은 처량한 계획. 안 적었으면 빈 문자열 */
  plans: { a: string; b: string };
};

/** 방이나 트리마다 AI 결과를 저장할 수 있는 횟수. 결과지는 열어본 짝만, 데이트와 미션은 1위가 바뀔 때만 만든다. */
export const AI_LIMIT_PER_ROOM = 60;

/** 1위 짝과 두 사람의 계획. 방이 3명 미만이거나 트리에 걸린 사람이 없으면 null */
export async function getTopPair(code: string): Promise<TopPair | null> {
  if (code === "demo") {
    return { kind: "room", pair: mockRoom.top[0], plans: { a: "귤 까면서 영화 정주행", b: "귤 한 박스 사기" } };
  }
  const room = await findRoom(code);
  if (room.kind === "room" && (await listMembers(room.id)).length < ROOM_MIN) return null;
  const [first] = await topPairs(room.id, 1);
  if (!first) return null;
  const members = await getMembers([first.a_id, first.b_id]);
  const byId = new Map(members.map((m) => [m.id, m]));
  return {
    kind: room.kind,
    pair: toRanked(first, byId),
    plans: { a: byId.get(first.a_id)?.plan ?? "", b: byId.get(first.b_id)?.plan ?? "" },
  };
}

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
