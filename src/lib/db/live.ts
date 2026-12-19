import "server-only";
import { matchPair } from "@/lib/match";
import type { Element, LiveGuest, LiveMe, RankedPair, TreeLive } from "@/shared/types";
import { ApiError } from "./http";
import { tick } from "./queue";
import { CAPACITY, db, dbError, findRoom, toRanked, topPairs, type MemberRow, type RoomRow } from "./store";

// 트리 실시간 중계. 서버 인스턴스마다 트리 하나에 타이머 하나만 돌며 DB를 보고,
// 붙어 있는 모든 화면(SSE)에 바뀐 것만 보낸다. 보는 사람이 300명이어도 DB 조회는 같다.

/** DB를 보는 간격 */
const LOOP_MS = 700;
/** SSE 하나를 이 시간 뒤에 닫는다. 브라우저가 알아서 다시 붙는다 (서버 실행 시간 제한 대비) */
export const STREAM_MS = 240_000;
const PING_MS = 15_000;

type LiveMember = Pick<MemberRow, "id" | "nickname" | "element"> & {
  team: number | null;
  seat: number | null;
  token_hash: string;
};
type LiveQueueRow = {
  turn: number;
  status: "waiting" | "in" | "full";
  nickname: string;
  token_hash: string;
  member_id: string | null;
  seat_lost: boolean;
};

/** 화면에 보내는 모습과, 보는 사람마다 me를 계산할 재료 */
type Snapshot = { tree: TreeLive; members: LiveMember[]; queue: LiveQueueRow[] };

const seatOf = (m: { team: number | null; seat: number | null }) =>
  m.team && m.seat ? { team: m.team, seat: m.seat } : null;

async function loadSnapshot(room: RoomRow): Promise<Snapshot> {
  const [members, queue, pairs] = await Promise.all([
    db().from("members").select("id, nickname, element, team, seat, token_hash").eq("room_id", room.id).order("seq"),
    db()
      .from("tree_queue")
      .select("turn, status, nickname, token_hash, member_id, seat_lost")
      .eq("room_id", room.id)
      .order("turn"),
    topPairs(room.id, CAPACITY.tree),
  ]);
  if (members.error) throw dbError(members.error);
  if (queue.error) throw dbError(queue.error);
  const rows = members.data as LiveMember[];
  const owner = rows.find((m) => m.id === room.owner_id);
  if (!owner) throw new ApiError(404, "없는 트리예요.");

  const byId = new Map(rows.map((m) => [m.id, m]));
  const queueRows = queue.data as LiveQueueRow[];
  return {
    members: rows,
    queue: queueRows,
    tree: {
      code: room.code,
      name: room.name,
      owner: { id: owner.id, nickname: owner.nickname, element: owner.element },
      guests: rows
        .filter((m) => m.id !== owner.id)
        .map((m) => ({ id: m.id, nickname: m.nickname, element: m.element, seat: seatOf(m) })),
      ranking: pairs.map((p) => toRanked(p, byId)),
      queue: queueRows.filter((q) => q.status === "waiting").map((q) => ({ turn: q.turn, nickname: q.nickname })),
      capacity: CAPACITY.tree,
      demo: false,
    },
  };
}

function meOf(snap: Snapshot, tokenHash: string | null): LiveMe {
  if (!tokenHash) return { status: "visitor" };
  const member = snap.members.find((m) => m.token_hash === tokenHash);
  if (member) {
    if (member.id === snap.tree.owner.id) return { status: "owner" };
    const index = snap.tree.ranking.findIndex((p) => p.b.id === member.id);
    if (index < 0) return { status: "visitor" };
    const row = snap.queue.find((q) => q.token_hash === tokenHash);
    return {
      status: "in",
      pair: snap.tree.ranking[index],
      rank: index + 1,
      seat: seatOf(member),
      seatLost: row?.seat_lost ?? false,
    };
  }
  const row = snap.queue.find((q) => q.token_hash === tokenHash);
  if (row?.status === "full") return { status: "full" };
  if (row?.status === "waiting") {
    return { status: "waiting", turn: row.turn, ahead: snap.tree.queue.findIndex((q) => q.turn === row.turn) };
  }
  return { status: "visitor" };
}

// ───────────── demo: DB 없이 사람이 계속 들어오는 리허설 ─────────────

const DEMO_NAMES = ["지수", "도윤", "서연", "민준", "하은", "유진", "시우", "예린", "준호", "다은", "현우", "소윤"];
const ELEMENTS: Element[] = ["tree", "fire", "cookie", "bell", "snow"];
/** 이만큼 주기로 처음부터 다시 들어온다 */
const DEMO_CYCLE_S = 110;

function demoPerson(i: number) {
  const element = ELEMENTS[(i * 7 + 3) % 5];
  const counts = Object.fromEntries(ELEMENTS.map((e, k) => [e, e === element ? 3 : (i + k * 3) % 3])) as Record<
    Element,
    number
  >;
  const slot = (i * 37) % 120; // 37과 120은 서로소라 자리가 겹치지 않는다
  const seat = i % 9 === 8 ? null : { team: (slot % 30) + 1, seat: Math.floor(slot / 30) + 1 };
  return {
    id: `d${i}`,
    nickname: `${DEMO_NAMES[i % DEMO_NAMES.length]}${i >= DEMO_NAMES.length ? Math.floor(i / DEMO_NAMES.length) + 1 : ""}`,
    element,
    counts,
    seat,
  };
}

function demoSnapshot(): Snapshot {
  const t = (Date.now() / 1000) % DEMO_CYCLE_S;
  // 처음 몇 초는 몰려서 대기 줄이 길어지고, 차츰 빠진다.
  const arrived = Math.min(CAPACITY.tree - 1 + 8, Math.floor(t * 2.2));
  const admitted = Math.min(CAPACITY.tree - 1, Math.floor(t * 1.4));
  const owner = { id: "owner", nickname: "산타", element: "snow" as Element };
  const ownerSaju = { element: owner.element, counts: { tree: 1, fire: 0, cookie: 1, bell: 1, snow: 3 } };

  const guests: LiveGuest[] = [];
  const ranking: RankedPair[] = [];
  for (let i = 0; i < admitted; i += 1) {
    const p = demoPerson(i);
    guests.push({ id: p.id, nickname: p.nickname, element: p.element, seat: p.seat });
    const match = matchPair(ownerSaju, { element: p.element, counts: p.counts });
    ranking.push({ ...match, pairId: `dp${i}`, a: owner, b: { id: p.id, nickname: p.nickname, element: p.element } });
  }
  ranking.sort((x, y) => y.score - x.score);
  const queue = [];
  for (let i = admitted; i < Math.min(arrived, CAPACITY.tree - 1); i += 1) {
    queue.push({ turn: i + 1, nickname: demoPerson(i).nickname });
  }
  return {
    members: [],
    queue: [],
    tree: { code: "demo", name: "산타님의 트리", owner, guests, ranking, queue, capacity: CAPACITY.tree, demo: true },
  };
}

// ───────────── 허브 ─────────────

type Subscriber = { tokenHash: string | null; send: (chunk: string) => void; lastMe: string };
type Hub = {
  code: string;
  room: RoomRow | null;
  subs: Set<Subscriber>;
  timer: ReturnType<typeof setInterval>;
  busy: boolean;
  last: Snapshot | null;
  lastTree: string;
  lastPing: number;
};

const hubs = new Map<string, Hub>();

const event = (name: string, data: unknown) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`;

function push(hub: Hub, sub: Subscriber, snap: Snapshot, force: boolean) {
  if (force) sub.send(event("tree", snap.tree));
  const me = hub.room ? meOf(snap, sub.tokenHash) : ({ status: "visitor" } as LiveMe);
  const text = JSON.stringify(me);
  if (force || text !== sub.lastMe) {
    sub.lastMe = text;
    sub.send(`event: me\ndata: ${text}\n\n`);
  }
}

async function step(hub: Hub) {
  if (hub.busy) return;
  hub.busy = true;
  try {
    let snap: Snapshot;
    if (hub.room) {
      await tick(hub.room.id);
      snap = await loadSnapshot(hub.room);
    } else {
      snap = demoSnapshot();
    }
    hub.last = snap;
    const tree = JSON.stringify(snap.tree);
    const changed = tree !== hub.lastTree;
    hub.lastTree = tree;
    const chunk = `event: tree\ndata: ${tree}\n\n`;
    for (const sub of hub.subs) {
      if (changed) sub.send(chunk);
      push(hub, sub, snap, false);
    }
    if (Date.now() - hub.lastPing > PING_MS) {
      hub.lastPing = Date.now();
      for (const sub of hub.subs) sub.send(": ping\n\n");
    }
  } catch (error) {
    console.error("트리 중계 오류:", error instanceof Error ? error.message : "알 수 없음");
  } finally {
    hub.busy = false;
  }
}

/** 트리 실시간 구독. 돌려준 함수를 부르면 끊는다. */
export function subscribe(
  code: string,
  room: RoomRow | null,
  tokenHash: string | null,
  send: (chunk: string) => void,
): () => void {
  let hub = hubs.get(code);
  if (!hub) {
    const created: Hub = {
      code,
      room,
      subs: new Set(),
      timer: setInterval(() => void step(created), LOOP_MS),
      busy: false,
      last: null,
      lastTree: "",
      lastPing: Date.now(),
    };
    hub = created;
    hubs.set(code, hub);
    void step(hub);
  }
  const sub: Subscriber = { tokenHash, send, lastMe: "" };
  hub.subs.add(sub);
  if (hub.last) {
    // 방금 걸린 사람에게 예전 모습으로 "처음 온 사람"을 보내면 화면이 깜빡인다. 그럴 땐 다음 조회를 기다린다.
    const stale = tokenHash && hub.room && meOf(hub.last, tokenHash).status === "visitor";
    if (stale) sub.send(`event: tree\ndata: ${hub.lastTree}\n\n`);
    else push(hub, sub, hub.last, true);
  }

  const current = hub;
  return () => {
    current.subs.delete(sub);
    if (current.subs.size === 0) {
      clearInterval(current.timer);
      hubs.delete(current.code);
    }
  };
}

/** SSE가 막힌 곳을 위한 한 번 조회. 폴링으로 쓴다. */
export async function liveOnce(code: string, tokenHash: string | null): Promise<{ tree: TreeLive; me: LiveMe }> {
  if (code === "demo") return { tree: demoSnapshot().tree, me: { status: "visitor" } };
  const room = await findRoom(code, "tree");
  await tick(room.id);
  const snap = await loadSnapshot(room);
  return { tree: snap.tree, me: meOf(snap, tokenHash) };
}
