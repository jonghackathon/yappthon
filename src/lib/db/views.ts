import "server-only";
import { buildReport } from "@/lib/report";
import { callReportModel } from "@/lib/report/model";
import { buildReportPrompt, fillNames, parseReportText, type ReportText } from "@/lib/report/prompt";
import { mockReport, mockRoom, mockTree } from "@/shared/mock";
import type { FameEntry, PairReport, RoomView, TreeView } from "@/shared/types";
import { canCallAi, loadAiResult, saveAiResult } from "./ai";
import { ApiError } from "./http";
import {
  ROOM_MIN,
  bestPairOf,
  db,
  dbError,
  findPair,
  findRoom,
  getMembers,
  listMembers,
  toMember,
  toRanked,
  topPairs,
  viewerId,
  type MemberRow,
  type PairRow,
} from "./store";

// 화면에 보내는 응답을 만든다. 순위는 3위까지만, 낮은 점수는 내 짝일 때만 보인다.

const byIdOf = (members: MemberRow[]) => new Map(members.map((m) => [m.id, m]));

export async function getRoomView(code: string): Promise<RoomView> {
  if (code === "demo") return mockRoom;
  const room = await findRoom(code, "room");
  const [members, me] = await Promise.all([listMembers(room.id), viewerId(room)]);
  const byId = byIdOf(members);
  const [top, best] = await Promise.all([
    members.length >= ROOM_MIN ? topPairs(room.id) : [],
    me ? bestPairOf(room.id, me) : null,
  ]);
  return {
    code: room.code,
    name: room.name,
    members: members.map((m) => toMember(m)),
    joined: me !== null,
    top: top.map((p) => toRanked(p, byId)),
    myBest: best ? toRanked(best, byId) : null,
  };
}

/** @param as 방금 걸린 사람. 같은 요청에서 구운 쿠키는 아직 읽히지 않아서 직접 넘긴다 */
export async function getTreeView(code: string, as?: string): Promise<TreeView> {
  if (code === "demo") return mockTree;
  const room = await findRoom(code, "tree");
  const [members, me] = await Promise.all([listMembers(room.id), as ?? viewerId(room)]);
  const owner = members.find((m) => m.id === room.owner_id);
  if (!owner) throw new ApiError(404, "없는 트리예요.");

  const viewer = me === owner.id ? "owner" : me ? "guest" : "visitor";
  // 걸린 사람의 이름은 주인과 본인에게만 보인다.
  const mask = (m: MemberRow) => viewer !== "owner" && m.id !== owner.id && m.id !== me;
  const byId = byIdOf(members);
  const [top, mine] = await Promise.all([
    topPairs(room.id),
    viewer === "guest" && me ? bestPairOf(room.id, me) : null,
  ]);

  return {
    code: room.code,
    name: room.name,
    owner: toMember(owner),
    viewer,
    guests: members.filter((m) => m.id !== owner.id).map((m) => toMember(m, mask(m))),
    top: top.map((p) => toRanked(p, byId, mask)),
    myPair: mine ? toRanked(mine, byId, mask) : null,
  };
}

/** 트리마다 가장 높은 짝 하나씩, 전체에서 10위까지 */
const FAME_SIZE = 10;

async function fameRows(): Promise<PairRow[]> {
  const { data, error } = await db()
    .from("pairs")
    .select("id, room_id, seq, a_id, b_id, score, couple_name, good_reason, bad_reason")
    .eq("kind", "tree")
    .order("score", { ascending: false })
    .order("seq")
    .limit(200);
  if (error) throw dbError(error);
  const seen = new Set<string>();
  return (data as PairRow[])
    .filter((p) => !seen.has(p.room_id) && seen.add(p.room_id))
    .slice(0, FAME_SIZE);
}

export async function getFame(): Promise<FameEntry[]> {
  const rows = await fameRows();
  if (!rows.length) return [];
  const [members, rooms] = await Promise.all([
    getMembers(rows.flatMap((p) => [p.a_id, p.b_id])),
    db().from("rooms").select("id, code").in("id", [...new Set(rows.map((p) => p.room_id))]),
  ]);
  if (rooms.error) throw dbError(rooms.error);
  const byId = byIdOf(members);
  const codeOf = new Map((rooms.data as { id: string; code: string }[]).map((r) => [r.id, r.code]));
  return rows.map((p, i) => ({
    rank: i + 1,
    code: codeOf.get(p.room_id) ?? "",
    pairId: p.id,
    coupleName: p.couple_name,
    score: p.score,
    elements: [byId.get(p.a_id)?.element ?? "tree", byId.get(p.b_id)?.element ?? "tree"],
  }));
}

/**
 * 결과지는 두 사람 본인, 방이나 트리의 3위 안 짝, 전체 명예의 전당에 오른 트리 짝만 볼 수 있다.
 * 트리에서 본인이 아니면 걸린 사람의 이름을 가린다.
 */
export async function getReport(code: string, pairId: string): Promise<PairReport> {
  if (code === "demo") return mockReport;
  const room = await findRoom(code);
  const [pair, me] = await Promise.all([findPair(room.id, pairId), viewerId(room)]);
  if (!pair) throw new ApiError(404, "결과지를 찾지 못했어요.");

  const mine = me === pair.a_id || me === pair.b_id;
  let open = mine;
  if (!open) {
    const top = await topPairs(room.id);
    const enough = room.kind === "tree" || (await listMembers(room.id)).length >= 3;
    open = enough && top.some((p) => p.id === pair.id);
  }
  if (!open && room.kind === "tree") open = (await fameRows()).some((p) => p.id === pair.id);
  if (!open) throw new ApiError(403, "이 결과지는 두 사람과 3위 안의 짝만 볼 수 있어요.");

  const members = await getMembers([pair.a_id, pair.b_id]);
  const byId = byIdOf(members);
  const mask = (m: MemberRow) => room.kind === "tree" && !mine && m.id !== room.owner_id;
  const ranked = toRanked(pair, byId, mask);

  // 근거는 이름 대신 {A}, {B}로 만든다. AI에도 이 모양만 가고, 저장한 글을 누구에게나 다시 쓸 수 있다.
  const blank = { ...ranked, a: { ...ranked.a, nickname: "{A}" }, b: { ...ranked.b, nickname: "{B}" } };
  const input = (id: string, shown: typeof blank.a) => ({
    member: shown,
    counts: byId.get(id)!.counts,
    dayPillar: byId.get(id)!.day_pillar,
  });
  const facts = buildReport(blank, input(pair.a_id, blank.a), input(pair.b_id, blank.b), mine);
  const text = (await aiReportText(code, pair.id, facts)) ?? facts;

  return {
    ...facts,
    ...fillNames(text, ranked.a.nickname, ranked.b.nickname),
    pair: ranked,
    people: [
      { ...facts.people[0], member: ranked.a },
      { ...facts.people[1], member: ranked.b },
    ],
  };
}

const AI_TIMEOUT_MS = 10_000;

/** 저장한 AI 결과지 글. 없으면 한 번 만들어 저장한다. 실패하면 null(규칙 결과지를 쓴다) */
async function aiReportText(code: string, pairId: string, facts: PairReport): Promise<ReportText | null> {
  try {
    const saved = await loadAiResult<ReportText>(code, "report", pairId);
    if (saved) return saved;
    if (!(await canCallAi(code))) return null;
    const raw = await callReportModel(buildReportPrompt(facts), AbortSignal.timeout(AI_TIMEOUT_MS));
    const text = raw ? parseReportText(raw) : null;
    if (text) await saveAiResult(code, "report", pairId, text);
    return text;
  } catch (error) {
    console.error("결과지 AI 실패:", error instanceof Error ? error.message : "알 수 없음");
    return null;
  }
}
