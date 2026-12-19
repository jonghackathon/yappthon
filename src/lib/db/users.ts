import "server-only";
import { createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { calculatePillars } from "@/lib/manse";
import { matchPair } from "@/lib/match";
import { calculateSaju } from "@/lib/saju";
import type {
  BirthInput,
  Element,
  MatchCandidate,
  MatchOverview,
  MatchRequestView,
  SajuResult,
  UserProfile,
} from "@/shared/types";
import { ApiError, BAD_BIRTH } from "./http";
import { linkTree } from "./mytrees";
import { CAPACITY, db, dbError, findRoom, hash, issueToken, listMembers, sajuOf } from "./store";

type UserRow = {
  id: string;
  login_id: string;
  password_hash: string;
  nickname: string;
  element: Element;
  counts: Record<Element, number>;
  day_pillar: string;
  contact: string;
  matching_open: boolean;
  tree_code: string | null;
};

type MatchRow = {
  id: string;
  from_user_id: string;
  to_user_id: string;
  score: number;
  couple_name: string;
  good_reason: string;
  bad_reason: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
};

const USER_COLUMNS =
  "id, login_id, password_hash, nickname, element, counts, day_pillar, contact, matching_open, tree_code";
const USER_COOKIE = "yp_user";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 60;
const CODE_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";

const newCode = () => Array.from({ length: 6 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join("");
const len = (s: string) => [...s].length;

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const derived = scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return timingSafeEqual(derived, keyBuf);
}

function toProfile(row: UserRow): UserProfile {
  return {
    id: row.id,
    loginId: row.login_id,
    nickname: row.nickname,
    element: row.element,
    counts: row.counts,
    contact: row.contact,
    matchingOpen: row.matching_open,
    treeCode: row.tree_code,
  };
}

function userSaju(row: UserRow): SajuResult {
  return { element: row.element, counts: row.counts };
}

// ponytail: session_hash 한 칸에 기기별 해시를 공백으로 이어 담는다(최근 5대). 회원이 늘면 user_sessions 표로 옮긴다.
const MAX_SESSIONS = 5;

async function sessionHashes(userId: string): Promise<string[]> {
  const { data, error } = await db().from("users").select("session_hash").eq("id", userId).maybeSingle();
  if (error) throw dbError(error);
  return ((data?.session_hash as string | null) ?? "").split(" ").filter(Boolean);
}

/** 회원 트리의 주인 토큰. 어느 기기에서 로그인해도 같아서, 다른 기기로 로그인해도 먼저 쓰던 기기가 주인으로 남는다. */
function ownerToken(loginId: string, code: string): string {
  return createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "").update(`owner:${loginId}:${code}`).digest("base64url");
}

async function issueSession(userId: string): Promise<void> {
  const token = randomBytes(24).toString("base64url");
  // 다른 기기의 로그인을 지우지 않고 이 기기를 더한다.
  const sessionHash = [...(await sessionHashes(userId)), hash(token)].slice(-MAX_SESSIONS).join(" ");
  const { error } = await db().from("users").update({ session_hash: sessionHash }).eq("id", userId);
  if (error) throw dbError(error);
  (await cookies()).set(USER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

/** 현재 로그인한 회원. 없으면 null */
export async function getCurrentUserRow(): Promise<UserRow | null> {
  const token = (await cookies()).get(USER_COOKIE)?.value;
  if (!token) return null;
  const { data, error } = await db()
    .from("users")
    .select(USER_COLUMNS)
    .like("session_hash", `%${hash(token)}%`)
    .maybeSingle();
  if (error) throw dbError(error);
  return (data as UserRow | null) ?? null;
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  const row = await getCurrentUserRow();
  return row ? toProfile(row) : null;
}

async function requireUser(): Promise<UserRow> {
  const row = await getCurrentUserRow();
  if (!row) throw new ApiError(401, "로그인이 필요해요.");
  return row;
}

/** 회원용 내 트리를 새로 만들고 주인 쿠키를 굽는다. */
async function createUserTree(
  loginId: string,
  nickname: string,
  saju: SajuResult,
  dayPillar: string,
): Promise<string> {
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    const { data: room, error } = await db()
      .from("rooms")
      .insert({ code, kind: "tree", name: `${nickname}의 트리` })
      .select("id, code")
      .single();
    if (error?.code === "23505") continue;
    if (error) throw dbError(error);

    const tokenHash = await issueToken(code, ownerToken(loginId, code));
    const { data: owner, error: ownerErr } = await db()
      .from("members")
      .insert({
        room_id: room.id,
        nickname,
        element: saju.element,
        counts: saju.counts,
        day_pillar: dayPillar,
        token_hash: tokenHash,
      })
      .select("id")
      .single();
    if (ownerErr) throw dbError(ownerErr);

    const { error: updErr } = await db().from("rooms").update({ owner_id: owner.id }).eq("id", room.id);
    if (updErr) throw dbError(updErr);
    return code;
  }
  throw new Error("트리 코드를 만들지 못했어요.");
}

/** 다른 기기에서 로그인했을 때도 내 트리 주인으로 인식되도록 주인 쿠키를 동기화한다. */
async function syncOwnerCookie(loginId: string, treeCode: string | null): Promise<void> {
  if (!treeCode) return;
  try {
    const room = await findRoom(treeCode, "tree");
    if (!room.owner_id) return;
    const tokenHash = await issueToken(treeCode, ownerToken(loginId, treeCode));
    await db().from("members").update({ token_hash: tokenHash }).eq("id", room.owner_id);
  } catch {
    // 트리가 없으면 무시
  }
}

export async function signupUser(body: Record<string, unknown>): Promise<UserProfile> {
  const nickname =
    typeof body.nickname === "string"
      ? body.nickname.trim()
      : typeof body.loginId === "string"
        ? body.loginId.trim()
        : "";
  const loginId = nickname.toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  const contact = typeof body.contact === "string" ? body.contact.trim() : "";
  const matchingOpen = body.matchingOpen !== false;
  const birth = (body.birth ?? {}) as Partial<BirthInput>;

  if (!nickname || len(nickname) < 2 || len(nickname) > 12) {
    throw new ApiError(400, "닉네임은 2~12자로 써주세요.");
  }
  if (password.length < 4 || password.length > 50) {
    throw new ApiError(400, "비밀번호는 4자 이상으로 써주세요.");
  }
  if (len(contact) > 80) {
    throw new ApiError(400, "연락처는 80자 이하로 써주세요.");
  }
  if (typeof birth.date !== "string" || (birth.time !== null && birth.time !== undefined && typeof birth.time !== "string")) {
    throw new ApiError(400, BAD_BIRTH);
  }

  const saju = calculateSaju({ date: birth.date, time: birth.time ?? null });
  const dayPillar = calculatePillars(birth.date, birth.time ?? null).day;

  const { data: existing } = await db().from("users").select("id").eq("login_id", loginId).maybeSingle();
  if (existing) throw new ApiError(409, "이미 쓰고 있는 닉네임이에요.");

  const treeCode = await createUserTree(loginId, nickname, saju, dayPillar);
  const { data, error } = await db()
    .from("users")
    .insert({
      login_id: loginId,
      password_hash: hashPassword(password),
      nickname,
      element: saju.element,
      counts: saju.counts,
      day_pillar: dayPillar,
      contact,
      matching_open: matchingOpen,
      tree_code: treeCode,
    })
    .select(USER_COLUMNS)
    .single();
  if (error) {
    // 같은 닉네임으로 동시에 가입해 진 쪽이면, 방금 만든 트리가 주인 없이 남지 않게 지운다.
    await db().from("rooms").delete().eq("code", treeCode);
    if (error.code === "23505") throw new ApiError(409, "이미 쓰고 있는 닉네임이에요.");
    throw dbError(error);
  }

  const row = data as UserRow;
  await Promise.all([issueSession(row.id), linkTree(row.id, treeCode, "owner")]);
  return toProfile(row);
}

export async function loginUser(body: Record<string, unknown>): Promise<UserProfile> {
  const raw =
    typeof body.nickname === "string"
      ? body.nickname.trim()
      : typeof body.loginId === "string"
        ? body.loginId.trim()
        : "";
  const loginId = raw.toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!loginId || !password) throw new ApiError(400, "닉네임과 비밀번호를 모두 입력해 주세요.");

  const { data, error } = await db().from("users").select(USER_COLUMNS).eq("login_id", loginId).maybeSingle();
  if (error) throw dbError(error);
  const row = data as UserRow | null;
  if (!row || !verifyPassword(password, row.password_hash)) {
    throw new ApiError(401, "닉네임 또는 비밀번호가 맞지 않아요.");
  }

  await issueSession(row.id);
  await syncOwnerCookie(row.login_id, row.tree_code);
  return toProfile(row);
}

export async function logoutUser(): Promise<{ ok: true }> {
  const token = (await cookies()).get(USER_COOKIE)?.value;
  const row = await getCurrentUserRow();
  if (row && token) {
    // 이 기기만 로그아웃한다. 다른 기기의 로그인은 남긴다.
    const rest = (await sessionHashes(row.id)).filter((h) => h !== hash(token));
    await db().from("users").update({ session_hash: rest.join(" ") || null }).eq("id", row.id);
  }
  (await cookies()).delete(USER_COOKIE);
  return { ok: true };
}

export async function updateUserProfile(body: Record<string, unknown>): Promise<UserProfile> {
  const me = await requireUser();
  const patch: Record<string, unknown> = {};
  if (typeof body.contact === "string") {
    const c = body.contact.trim();
    if (len(c) > 80) throw new ApiError(400, "연락처는 80자 이하로 써주세요.");
    patch.contact = c;
  }
  if (typeof body.matchingOpen === "boolean") {
    patch.matching_open = body.matchingOpen;
  }
  if (!Object.keys(patch).length) return toProfile(me);

  const { data, error } = await db()
    .from("users")
    .update(patch)
    .eq("id", me.id)
    .select(USER_COLUMNS)
    .single();
  if (error) throw dbError(error);
  return toProfile(data as UserRow);
}

/**
 * 상호 맞걸기: 로그인한 회원(A)이 다른 트리(B)에 선물을 걸면,
 * A의 내 트리에도 B(트리의 주인)를 자동으로 걸어 준다.
 */
export async function mirrorOwnerToMyTree(targetTreeCode: string): Promise<boolean> {
  const me = await getCurrentUserRow();
  if (!me?.tree_code || me.tree_code === targetTreeCode) return false;

  try {
    const [targetRoom, myRoom] = await Promise.all([
      findRoom(targetTreeCode, "tree"),
      findRoom(me.tree_code, "tree"),
    ]);
    const [targetMembers, myMembers] = await Promise.all([
      listMembers(targetRoom.id),
      listMembers(myRoom.id),
    ]);

    const targetOwner = targetMembers.find((m) => m.id === targetRoom.owner_id);
    const myOwner = myMembers.find((m) => m.id === myRoom.owner_id);
    if (!targetOwner || !myOwner) return false;
    if (myMembers.length >= CAPACITY.tree) return false;

    // 이미 내 트리에 같은 사람(토큰 해시 기준)이 걸려 있으면 중복 추가하지 않는다.
    const mirrorTokenHash = hash(`mirror:${myRoom.id}:${targetOwner.id}`);
    const { data: dup } = await db()
      .from("members")
      .select("id")
      .eq("room_id", myRoom.id)
      .eq("token_hash", mirrorTokenHash)
      .maybeSingle();
    if (dup) return false;

    const { data: inserted, error: insErr } = await db()
      .from("members")
      .insert({
        room_id: myRoom.id,
        nickname: targetOwner.nickname,
        element: targetOwner.element,
        counts: targetOwner.counts,
        day_pillar: targetOwner.day_pillar,
        token_hash: mirrorTokenHash,
      })
      .select("id")
      .single();
    if (insErr) return false;

    const match = matchPair(sajuOf(myOwner), sajuOf(targetOwner), [myOwner.day_pillar, targetOwner.day_pillar]);
    await db().from("pairs").insert({
      room_id: myRoom.id,
      kind: "tree",
      a_id: myOwner.id,
      b_id: inserted.id,
      score: match.score,
      couple_name: match.coupleName,
      good_reason: match.goodReason,
      bad_reason: match.badReason,
    });
    return true;
  } catch {
    return false;
  }
}

export async function getMatchOverview(): Promise<MatchOverview> {
  const me = await requireUser();

  const [usersRes, reqRes] = await Promise.all([
    db().from("users").select(USER_COLUMNS).neq("id", me.id).order("created_at", { ascending: false }).limit(100),
    db()
      .from("match_requests")
      .select("id, from_user_id, to_user_id, score, couple_name, good_reason, bad_reason, status, created_at")
      .or(`from_user_id.eq.${me.id},to_user_id.eq.${me.id}`)
      .order("created_at", { ascending: false }),
  ]);
  if (usersRes.error) throw dbError(usersRes.error);
  if (reqRes.error) throw dbError(reqRes.error);

  const others = (usersRes.data as UserRow[]) ?? [];
  const userMap = new Map(others.map((u) => [u.id, u]));
  const reqs = (reqRes.data as MatchRow[]) ?? [];

  // 이미 요청이 오간 상대 ID
  const touched = new Set<string>();
  const incoming: MatchRequestView[] = [];
  const outgoing: MatchRequestView[] = [];
  const matched: MatchRequestView[] = [];

  for (const r of reqs) {
    const isIncoming = r.to_user_id === me.id;
    const partnerId = isIncoming ? r.from_user_id : r.to_user_id;
    touched.add(partnerId);
    const partner = userMap.get(partnerId);
    if (!partner) continue;

    const item: MatchRequestView = {
      id: r.id,
      direction: isIncoming ? "incoming" : "outgoing",
      status: r.status,
      partner: {
        userId: partner.id,
        nickname: partner.nickname,
        element: partner.element,
        treeCode: partner.tree_code,
        // 연락처는 양쪽 성사(accepted) 상태에서만 서버가 내려준다.
        contact: r.status === "accepted" ? partner.contact || null : null,
      },
      score: r.score,
      coupleName: r.couple_name,
      goodReason: r.good_reason,
      badReason: r.bad_reason,
      createdAt: r.created_at,
    };

    if (r.status === "accepted") matched.push(item);
    else if (r.status === "pending") {
      if (isIncoming) incoming.push(item);
      else outgoing.push(item);
    }
  }

  const mySaju = userSaju(me);
  const candidates: MatchCandidate[] = others
    .filter((u) => u.matching_open && !touched.has(u.id))
    .map((u) => {
      const m = matchPair(mySaju, userSaju(u), [me.day_pillar, u.day_pillar]);
      return {
        userId: u.id,
        nickname: u.nickname,
        element: u.element,
        treeCode: u.tree_code,
        score: m.score,
        coupleName: m.coupleName,
        goodReason: m.goodReason,
        badReason: m.badReason,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);

  return { me: toProfile(me), candidates, incoming, outgoing, matched };
}

export async function requestMatch(targetUserId: unknown): Promise<{ status: "pending" | "accepted" }> {
  const me = await requireUser();
  if (typeof targetUserId !== "string" || !targetUserId || targetUserId === me.id) {
    throw new ApiError(400, "상대를 다시 확인해 주세요.");
  }

  const { data: targetData, error: targetErr } = await db()
    .from("users")
    .select(USER_COLUMNS)
    .eq("id", targetUserId)
    .maybeSingle();
  if (targetErr) throw dbError(targetErr);
  const target = targetData as UserRow | null;
  if (!target) throw new ApiError(404, "찾을 수 없는 회원이에요.");

  // 상대가 이미 나에게 보낸 신청이 있으면 즉시 양쪽 성사!
  const { data: reverse } = await db()
    .from("match_requests")
    .select("id, status")
    .eq("from_user_id", target.id)
    .eq("to_user_id", me.id)
    .maybeSingle();

  if (reverse) {
    if (reverse.status === "accepted") return { status: "accepted" };
    const { error } = await db()
      .from("match_requests")
      .update({ status: "accepted" })
      .eq("id", reverse.id);
    if (error) throw dbError(error);
    return { status: "accepted" };
  }

  // 내가 이미 보낸 신청 확인
  const { data: mine } = await db()
    .from("match_requests")
    .select("id, status")
    .eq("from_user_id", me.id)
    .eq("to_user_id", target.id)
    .maybeSingle();
  if (mine) return { status: mine.status === "accepted" ? "accepted" : "pending" };

  const m = matchPair(userSaju(me), userSaju(target), [me.day_pillar, target.day_pillar]);
  const { error } = await db().from("match_requests").insert({
    from_user_id: me.id,
    to_user_id: target.id,
    score: m.score,
    couple_name: m.coupleName,
    good_reason: m.goodReason,
    bad_reason: m.badReason,
    status: "pending",
  });
  if (error) throw dbError(error);
  return { status: "pending" };
}

export async function respondMatch(
  requestId: unknown,
  action: unknown,
): Promise<{ status: "accepted" | "rejected" }> {
  const me = await requireUser();
  if (typeof requestId !== "string" || !requestId) throw new ApiError(400, "요청을 찾을 수 없어요.");
  if (action !== "accept" && action !== "reject") throw new ApiError(400, "올바른 응답이 아니에요.");

  const { data: row, error: fetchErr } = await db()
    .from("match_requests")
    .select("id, to_user_id, status")
    .eq("id", requestId)
    .maybeSingle();
  if (fetchErr) throw dbError(fetchErr);
  if (!row || row.to_user_id !== me.id) throw new ApiError(404, "받은 중매 요청이 아니에요.");

  const nextStatus = action === "accept" ? "accepted" : "rejected";
  const { error } = await db().from("match_requests").update({ status: nextStatus }).eq("id", row.id);
  if (error) throw dbError(error);
  return { status: nextStatus };
}
