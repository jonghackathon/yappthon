import "server-only";
import type { Element, MyTree, MyTrees } from "@/shared/types";
import { db, dbError, findRoom } from "./store";

/**
 * 회원과 트리를 잇는다. 내가 만든 트리(owner)와 내가 걸린 트리(guest)를 모아 보기 위한 기록이다.
 * 기록이 실패해도 트리 만들기와 걸리기는 그대로 성공해야 하므로 오류는 삼킨다.
 */
export async function linkTree(userId: string, code: string, role: "owner" | "guest"): Promise<void> {
  try {
    const room = await findRoom(code, "tree");
    await db()
      .from("user_trees")
      .upsert({ user_id: userId, room_id: room.id, role }, { onConflict: "user_id,room_id", ignoreDuplicates: true });
  } catch {
    // user_trees가 아직 없거나 트리가 없으면 넘어간다.
  }
}

/** 이 회원이 이 트리에 손님으로 이미 걸려 있는지. 다른 기기에서 같은 트리에 두 번 걸리는 것을 막는다. */
export async function isGuestOf(userId: string, code: string): Promise<boolean> {
  try {
    const room = await findRoom(code, "tree");
    const { data, error } = await db()
      .from("user_trees")
      .select("role")
      .eq("user_id", userId)
      .eq("room_id", room.id)
      .maybeSingle();
    if (error) return false;
    return data?.role === "guest";
  } catch {
    return false;
  }
}

type RoomLite = { id: string; code: string; name: string; owner_id: string | null };

/** 내가 만든 트리와 내가 걸린 트리. 최근 것부터 */
export async function getMyTrees(user: { id: string; tree_code: string | null }): Promise<MyTrees> {
  const { data: links, error } = await db()
    .from("user_trees")
    .select("room_id, role, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // user_trees가 아직 없으면 가입할 때 생긴 내 트리만 보여준다.
  const rows = error ? [] : ((links ?? []) as { room_id: string; role: "owner" | "guest" }[]);
  const roomIds = new Set(rows.map((r) => r.room_id));

  let rooms: RoomLite[] = [];
  if (roomIds.size || user.tree_code) {
    let query = db().from("rooms").select("id, code, name, owner_id").eq("kind", "tree");
    query = user.tree_code
      ? query.or(`id.in.(${[...roomIds].join(",") || "00000000-0000-0000-0000-000000000000"}),code.eq.${user.tree_code}`)
      : query.in("id", [...roomIds]);
    const res = await query;
    if (res.error) throw dbError(res.error);
    rooms = (res.data ?? []) as RoomLite[];
  }
  if (!rooms.length) return { made: [], joined: [] };

  const ids = rooms.map((r) => r.id);
  const ownerIds = rooms.map((r) => r.owner_id).filter((id): id is string => !!id);
  const [owners, pairs] = await Promise.all([
    db().from("members").select("id, nickname, element").in("id", ownerIds),
    db().from("pairs").select("room_id").in("room_id", ids),
  ]);
  if (owners.error) throw dbError(owners.error);
  if (pairs.error) throw dbError(pairs.error);

  const ownerOf = new Map(
    ((owners.data ?? []) as { id: string; nickname: string; element: Element }[]).map((m) => [m.id, m]),
  );
  const count = new Map<string, number>();
  for (const p of (pairs.data ?? []) as { room_id: string }[]) count.set(p.room_id, (count.get(p.room_id) ?? 0) + 1);

  const roleOf = new Map(rows.map((r) => [r.room_id, r.role]));
  const order = new Map(rows.map((r, i) => [r.room_id, i]));
  const toTree = (r: RoomLite, role: "owner" | "guest"): MyTree | null => {
    const owner = r.owner_id ? ownerOf.get(r.owner_id) : undefined;
    if (!owner) return null;
    return { code: r.code, name: r.name, owner: { nickname: owner.nickname, element: owner.element }, count: count.get(r.id) ?? 0, role };
  };

  const sorted = [...rooms].sort((a, b) => (order.get(a.id) ?? -1) - (order.get(b.id) ?? -1));
  const made: MyTree[] = [];
  const joined: MyTree[] = [];
  for (const r of sorted) {
    const role = r.code === user.tree_code ? "owner" : roleOf.get(r.id);
    const tree = role && toTree(r, role);
    if (!tree) continue;
    (role === "owner" ? made : joined).push(tree);
  }
  return { made, joined };
}
