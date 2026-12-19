import "server-only";
import { calculatePillars } from "@/lib/manse";
import { matchPair } from "@/lib/match";
import { calculateSaju } from "@/lib/saju";
import { mockTree } from "@/shared/mock";
import type { Element, RankedPair, SeatSpot, TreeJoinInput, TreeJoinResult } from "@/shared/types";
import { ApiError, parseJoinInput } from "./http";
import {
  CAPACITY,
  db,
  dbError,
  findRoom,
  getMembers,
  issueToken,
  listMembers,
  sajuOf,
  toRanked,
  viewerHash,
  viewerId,
  type RoomRow,
} from "./store";

// 트리 입장 대기 줄. 들어오면 대기표를 받고, tree_tick(supabase/schema.sql)이 순서대로 들여보낸다.
// 몰려도 정원과 순서는 DB 안의 잠금이 지킨다.

export const TEAMS = 30;
export const SEATS = 4;

export function parseTreeJoinInput(value: unknown): TreeJoinInput {
  const join = parseJoinInput(value);
  const raw = ((value ?? {}) as Record<string, unknown>).seat;
  if (raw === null || raw === undefined) return { ...join, seat: null };
  const { team, seat } = raw as Record<string, unknown>;
  const ok = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= max;
  if (!ok(team, TEAMS) || !ok(seat, SEATS)) throw new ApiError(400, "자리를 다시 골라주세요.");
  return { ...join, seat: { team: team as number, seat: seat as number } };
}

/** 차례가 된 사람을 들여보낸다. 여러 서버가 동시에 불러도 된다. */
export async function tick(roomId: string): Promise<void> {
  const { error } = await db().rpc("tree_tick", { p_room: roomId, p_capacity: CAPACITY.tree });
  if (error) throw dbError(error);
}

type QueueRow = { turn: number; status: "waiting" | "in" | "full"; member_id: string | null };

async function myQueueRow(roomId: string, tokenHash: string): Promise<QueueRow | null> {
  const { data, error } = await db()
    .from("tree_queue")
    .select("turn, status, member_id")
    .eq("room_id", roomId)
    .eq("token_hash", tokenHash)
    .maybeSingle();
  if (error) throw dbError(error);
  return (data as QueueRow | null) ?? null;
}

async function pairOf(room: RoomRow, memberId: string): Promise<RankedPair | null> {
  const { data, error } = await db()
    .from("pairs")
    .select("id, room_id, seq, a_id, b_id, score, couple_name, good_reason, bad_reason")
    .eq("room_id", room.id)
    .eq("b_id", memberId)
    .maybeSingle();
  if (error) throw dbError(error);
  if (!data) return null;
  const members = await getMembers([data.a_id, data.b_id]);
  return toRanked(data, new Map(members.map((m) => [m.id, m])));
}

async function resultOf(room: RoomRow, row: QueueRow): Promise<TreeJoinResult> {
  if (row.status === "full") throw new ApiError(409, "자리가 다 찼어요.");
  if (row.status === "in" && row.member_id) {
    return { turn: row.turn, status: "in", pair: await pairOf(room, row.member_id) };
  }
  return { turn: row.turn, status: "waiting", pair: null };
}

async function seatTaken(roomId: string, spot: SeatSpot): Promise<boolean> {
  const [members, waiting] = await Promise.all([
    db().from("members").select("id").eq("room_id", roomId).eq("team", spot.team).eq("seat", spot.seat).limit(1),
    db()
      .from("tree_queue")
      .select("id")
      .eq("room_id", roomId)
      .eq("status", "waiting")
      .eq("team", spot.team)
      .eq("seat", spot.seat)
      .limit(1),
  ]);
  if (members.error) throw dbError(members.error);
  if (waiting.error) throw dbError(waiting.error);
  return members.data.length > 0 || waiting.data.length > 0;
}

/** 트리에 걸린다. 한가하면 바로 들어가고, 몰리면 대기 줄에 선다. */
export async function joinTree(code: string, input: TreeJoinInput): Promise<TreeJoinResult> {
  // 생일은 여기서만 쓰고 버린다. 잘못된 생일이면 RangeError가 나서 400이 된다.
  const saju = calculateSaju(input.birth);
  const dayPillar = calculatePillars(input.birth.date, input.birth.time).day;
  if (code === "demo") return { turn: 1, status: "in", pair: mockTree.ranking[0] };

  const room = await findRoom(code, "tree");

  // 같은 폰으로 다시 누르면 처음 받은 대기표를 그대로 돌려준다.
  const already = await viewerHash(code);
  if (already) {
    const row = await myQueueRow(room.id, already);
    if (row) return resultOf(room, row);
  }

  const [members, me] = await Promise.all([listMembers(room.id), already ? viewerId(room) : null]);
  const owner = members.find((m) => m.id === room.owner_id);
  if (!owner) throw new ApiError(404, "없는 트리예요.");
  // 주인은 대기표 없이 members에만 있다. 새 대기표를 주면 주인 쿠키가 덮이므로 막는다.
  if (me === owner.id) throw new ApiError(409, "내 트리에는 걸 수 없어요.");
  if (me) return { turn: 0, status: "in", pair: await pairOf(room, me) };

  const { count, error: countError } = await db()
    .from("tree_queue")
    .select("id", { count: "exact", head: true })
    .eq("room_id", room.id)
    .eq("status", "waiting");
  if (countError) throw dbError(countError);
  if (members.length + (count ?? 0) >= CAPACITY.tree) throw new ApiError(409, "자리가 다 찼어요.");

  if (input.seat && (await seatTaken(room.id, input.seat))) {
    throw new ApiError(409, "이미 누가 고른 자리예요. 다른 번호를 골라주세요.");
  }

  const match = matchPair(sajuOf(owner), saju, [owner.day_pillar, dayPillar]);
  const tokenHash = await issueToken(code);
  const { data, error } = await db()
    .from("tree_queue")
    .insert({
      room_id: room.id,
      nickname: input.nickname,
      element: saju.element,
      counts: saju.counts,
      day_pillar: dayPillar,
      token_hash: tokenHash,
      team: input.seat?.team ?? null,
      seat: input.seat?.seat ?? null,
      score: match.score,
      couple_name: match.coupleName,
      good_reason: match.goodReason,
      bad_reason: match.badReason,
    })
    .select("turn")
    .single();
  if (error) throw dbError(error);

  // 줄이 없으면 이 요청에서 바로 들어간다.
  await tick(room.id);
  const row = await myQueueRow(room.id, tokenHash);
  return resultOf(room, row ?? { turn: data.turn as number, status: "waiting", member_id: null });
}

/** 로그인된 회원 사주로 생일 재입력 없이 트리에 바로 걸린다. */
export async function joinTreeWithSaju(
  code: string,
  profile: { nickname: string; element: Element; counts: Record<Element, number>; dayPillar: string },
  seat: SeatSpot | null,
): Promise<TreeJoinResult> {
  if (code === "demo") return { turn: 1, status: "in", pair: mockTree.ranking[0] };

  const room = await findRoom(code, "tree");
  const already = await viewerHash(code);
  if (already) {
    const row = await myQueueRow(room.id, already);
    if (row) return resultOf(room, row);
  }

  const [members, me] = await Promise.all([listMembers(room.id), already ? viewerId(room) : null]);
  const owner = members.find((m) => m.id === room.owner_id);
  if (!owner) throw new ApiError(404, "없는 트리예요.");
  if (me === owner.id) throw new ApiError(409, "내 트리에는 걸 수 없어요.");
  if (me) return { turn: 0, status: "in", pair: await pairOf(room, me) };

  const { count, error: countError } = await db()
    .from("tree_queue")
    .select("id", { count: "exact", head: true })
    .eq("room_id", room.id)
    .eq("status", "waiting");
  if (countError) throw dbError(countError);
  if (members.length + (count ?? 0) >= CAPACITY.tree) throw new ApiError(409, "자리가 다 찼어요.");
  if (seat && (await seatTaken(room.id, seat))) {
    throw new ApiError(409, "이미 누가 고른 자리예요. 다른 번호를 골라주세요.");
  }

  const match = matchPair(sajuOf(owner), { element: profile.element, counts: profile.counts }, [
    owner.day_pillar,
    profile.dayPillar,
  ]);
  const tokenHash = await issueToken(code);
  const { data, error } = await db()
    .from("tree_queue")
    .insert({
      room_id: room.id,
      nickname: profile.nickname,
      element: profile.element,
      counts: profile.counts,
      day_pillar: profile.dayPillar,
      token_hash: tokenHash,
      team: seat?.team ?? null,
      seat: seat?.seat ?? null,
      score: match.score,
      couple_name: match.coupleName,
      good_reason: match.goodReason,
      bad_reason: match.badReason,
    })
    .select("turn")
    .single();
  if (error) throw dbError(error);

  await tick(room.id);
  const row = await myQueueRow(room.id, tokenHash);
  return resultOf(room, row ?? { turn: data.turn as number, status: "waiting", member_id: null });
}
