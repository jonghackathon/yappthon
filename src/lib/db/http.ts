import "server-only";
import type { JoinInput } from "@/shared/types";

/** 화면에 그대로 보여줘도 되는 오류. 응답은 { error: 문구 } */
export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const BAD_BIRTH = "생년월일이나 태어난 시간을 다시 확인해 주세요.";

/** API 하나를 실행하고 JSON으로 돌려준다. 요청 본문(생일)은 로그에 남기지 않는다. */
export async function respond(run: () => Promise<unknown>): Promise<Response> {
  try {
    return Response.json(await run());
  } catch (error) {
    if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status });
    // calculateSaju와 calculatePillars는 생일이 잘못되면 RangeError를 낸다.
    if (error instanceof RangeError) return Response.json({ error: BAD_BIRTH }, { status: 400 });
    console.error("API 오류:", error instanceof Error ? error.message : "알 수 없음");
    return Response.json({ error: "잠시 후 다시 시도해 주세요." }, { status: 500 });
  }
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") throw new ApiError(400, "요청 형식이 올바르지 않아요.");
  return body as Record<string, unknown>;
}

const length = (s: string) => [...s].length;

export function parseJoinInput(value: unknown): JoinInput {
  const v = (value ?? {}) as Record<string, unknown>;
  const nickname = typeof v.nickname === "string" ? v.nickname.trim() : "";
  if (!nickname || length(nickname) > 12) throw new ApiError(400, "닉네임은 1~12자로 써주세요.");

  const birth = (v.birth ?? {}) as Record<string, unknown>;
  const time = birth.time ?? null;
  if (typeof birth.date !== "string" || (time !== null && typeof time !== "string")) {
    throw new ApiError(400, BAD_BIRTH);
  }

  const plan = typeof v.plan === "string" ? v.plan.trim() : "";
  if (length(plan) > 40) throw new ApiError(400, "계획은 40자 이하로 써주세요.");

  return { nickname, birth: { date: birth.date, time }, plan };
}

export function parseRoomName(value: unknown): string {
  const name = typeof value === "string" ? value.trim() : "";
  if (!name || length(name) > 20) throw new ApiError(400, "방 이름은 1~20자로 써주세요.");
  return name;
}
