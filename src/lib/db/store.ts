import "server-only";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { calculatePillars } from "@/lib/manse";
import { matchPair } from "@/lib/match";
import { calculateSaju } from "@/lib/saju";
import { supabaseServer } from "@/lib/supabase-server";
import type { Element, JoinInput, Member, RankedPair, SajuResult } from "@/shared/types";
import { ApiError } from "./http";

// 테이블 모양은 supabase/schema.sql에 있다.

export type Kind = "room" | "tree";

export type RoomRow = { id: string; code: string; kind: Kind; name: string; owner_id: string | null };

export type MemberRow = {
  id: string;
  seq: number;
  nickname: string;
  element: Element;
  counts: Record<Element, number>;
  day_pillar: string;
  plan: string;
};

export type PairRow = {
  id: string;
  room_id: string;
  seq: number;
  a_id: string;
  b_id: string;
  score: number;
  couple_name: string;
  good_reason: string;
  bad_reason: string;
};

const ROOM_COLUMNS = "id, code, kind, name, owner_id";
const MEMBER_COLUMNS = "id, seq, nickname, element, counts, day_pillar, plan";
const PAIR_COLUMNS = "id, room_id, seq, a_id, b_id, score, couple_name, good_reason, bad_reason";

/** 방은 30명, 트리는 주인 포함 100명까지 */
export const CAPACITY: Record<Kind, number> = { room: 30, tree: 100 };
/** 방은 3명부터 순위를 연다 */
export const ROOM_MIN = 3;

const CODE_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const db = () => supabaseServer();

export function dbError(error: { message: string }): Error {
  return new Error(`DB 오류: ${error.message}`);
}

export const isCode = (code: string) => /^[a-z0-9]{4,12}$/.test(code);

const newCode = () => Array.from({ length: 6 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join("");
export const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const cookieName = (code: string) => `yp_${code}`;

/** 이 방(트리)에 대해 이 브라우저가 가진 토큰의 sha256. 없으면 null */
export async function viewerHash(code: string): Promise<string | null> {
  const token = (await cookies()).get(cookieName(code))?.value;
  return token ? hash(token) : null;
}

/** 본인 확인 토큰을 새로 만들어 쿠키로 굽고, 저장할 sha256을 돌려준다. */
export async function issueToken(code: string): Promise<string> {
  const token = randomBytes(24).toString("base64url");
  (await cookies()).set(cookieName(code), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
  return hash(token);
}

export async function findRoom(code: string, kind?: Kind): Promise<RoomRow> {
  const missing = new ApiError(404, kind === "tree" ? "없는 트리예요." : kind === "room" ? "없는 방이에요." : "없는 링크예요.");
  if (!isCode(code)) throw missing;
  const { data, error } = await db().from("rooms").select(ROOM_COLUMNS).eq("code", code).maybeSingle();
  if (error) throw dbError(error);
  if (!data || (kind && data.kind !== kind)) throw missing;
  return data as RoomRow;
}

export async function listMembers(roomId: string): Promise<MemberRow[]> {
  const { data, error } = await db().from("members").select(MEMBER_COLUMNS).eq("room_id", roomId).order("seq");
  if (error) throw dbError(error);
  return data as MemberRow[];
}

export async function getMembers(ids: string[]): Promise<MemberRow[]> {
  const { data, error } = await db().from("members").select(MEMBER_COLUMNS).in("id", ids);
  if (error) throw dbError(error);
  return data as MemberRow[];
}

/** 쿠키로 이 방에 들어온 사람인지 확인한다. 아니면 null */
export async function viewerId(room: RoomRow): Promise<string | null> {
  const tokenHash = await viewerHash(room.code);
  if (!tokenHash) return null;
  const { data, error } = await db()
    .from("members")
    .select("id")
    .eq("room_id", room.id)
    .eq("token_hash", tokenHash)
    .maybeSingle();
  if (error) throw dbError(error);
  return (data?.id as string | undefined) ?? null;
}

export const sajuOf = (m: MemberRow): SajuResult => ({ element: m.element, counts: m.counts });

/**
 * 사람을 방이나 트리에 넣고 궁합을 계산해 저장한다. 본인 확인 쿠키도 굽는다.
 * 이미 들어온 사람이면 새로 넣지 않고 그 사람을 돌려준다.
 */
export async function addMember(room: RoomRow, input: JoinInput): Promise<MemberRow> {
  // 생일은 여기서만 쓰고 버린다. 잘못된 생일이면 RangeError가 나서 400이 된다.
  const saju = calculateSaju(input.birth);
  const dayPillar = calculatePillars(input.birth.date, input.birth.time).day;

  const already = await viewerId(room);
  const members = await listMembers(room.id);
  const found = members.find((m) => m.id === already);
  if (found) return found;
  if (members.length >= CAPACITY[room.kind]) throw new ApiError(409, "자리가 다 찼어요.");

  const tokenHash = await issueToken(room.code);
  const { data, error } = await db()
    .from("members")
    .insert({
      room_id: room.id,
      nickname: input.nickname,
      element: saju.element,
      counts: saju.counts,
      day_pillar: dayPillar,
      plan: input.plan,
      token_hash: tokenHash,
    })
    .select(MEMBER_COLUMNS)
    .single();
  if (error) throw dbError(error);
  const me = data as MemberRow;

  // 방은 먼저 들어온 모두와, 트리는 주인하고만 짝을 짓는다.
  const partners =
    room.kind === "tree" ? members.filter((m) => m.id === room.owner_id) : members;
  if (partners.length) {
    const rows = partners.map((p) => {
      const match = matchPair(sajuOf(p), saju);
      return {
        room_id: room.id,
        kind: room.kind,
        a_id: p.id,
        b_id: me.id,
        score: match.score,
        couple_name: match.coupleName,
        good_reason: match.goodReason,
        bad_reason: match.badReason,
      };
    });
    const { error: pairError } = await db().from("pairs").insert(rows);
    if (pairError) throw dbError(pairError);
  }
  return me;
}

/** 방이나 트리를 만들고 만든 사람을 첫 사람으로 넣는다. */
export async function createSpace(kind: Kind, name: string, input: JoinInput) {
  calculateSaju(input.birth); // 방부터 만들기 전에 생일을 확인한다.

  let room: RoomRow | null = null;
  for (let i = 0; i < 5 && !room; i += 1) {
    const { data, error } = await db()
      .from("rooms")
      .insert({ code: newCode(), kind, name })
      .select(ROOM_COLUMNS)
      .single();
    if (error && error.code !== "23505") throw dbError(error); // 23505: 코드가 겹침
    room = (data as RoomRow | null) ?? null;
  }
  if (!room) throw new Error("방 코드를 만들지 못했습니다.");

  const owner = await addMember(room, input);
  if (kind === "tree") {
    const { error } = await db().from("rooms").update({ owner_id: owner.id }).eq("id", room.id);
    if (error) throw dbError(error);
  }
  return { code: room.code, memberId: owner.id };
}

/** 점수가 높은 순, 동점이면 먼저 생긴 짝부터 */
export async function topPairs(roomId: string, limit = 3): Promise<PairRow[]> {
  const { data, error } = await db()
    .from("pairs")
    .select(PAIR_COLUMNS)
    .eq("room_id", roomId)
    .order("score", { ascending: false })
    .order("seq")
    .limit(limit);
  if (error) throw dbError(error);
  return data as PairRow[];
}

/** 이 사람이 들어 있는 짝 중 가장 잘 맞는 짝 */
export async function bestPairOf(roomId: string, memberId: string): Promise<PairRow | null> {
  const { data, error } = await db()
    .from("pairs")
    .select(PAIR_COLUMNS)
    .eq("room_id", roomId)
    .or(`a_id.eq.${memberId},b_id.eq.${memberId}`)
    .order("score", { ascending: false })
    .order("seq")
    .limit(1);
  if (error) throw dbError(error);
  return (data?.[0] as PairRow | undefined) ?? null;
}

export async function findPair(roomId: string, pairId: string): Promise<PairRow | null> {
  if (!UUID.test(pairId)) return null;
  const { data, error } = await db()
    .from("pairs")
    .select(PAIR_COLUMNS)
    .eq("room_id", roomId)
    .eq("id", pairId)
    .maybeSingle();
  if (error) throw dbError(error);
  return (data as PairRow | null) ?? null;
}

type MemberLike = Pick<MemberRow, "id" | "nickname" | "element">;

export function toMember(m: MemberLike): Member {
  return { id: m.id, nickname: m.nickname, element: m.element };
}

export function toRanked(p: PairRow, byId: Map<string, MemberLike>): RankedPair {
  const a = byId.get(p.a_id);
  const b = byId.get(p.b_id);
  if (!a || !b) throw new Error("짝의 사람을 찾지 못했습니다.");
  return {
    pairId: p.id,
    a: toMember(a),
    b: toMember(b),
    score: p.score,
    coupleName: p.couple_name,
    goodReason: p.good_reason,
    badReason: p.bad_reason,
  };
}
