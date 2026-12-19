import type { DateLine, DateScene, Mission } from "@/shared/types";

// AI가 돌려준 글을 검사한다. 모양이 틀리면 null을 돌려주고, 부르는 쪽이 준비된 문장을 쓴다.
// 런타임 import를 두지 않는다. check.test.mjs가 node로 바로 실행한다.

/** AI가 쓰는 부분. pair는 서버가 붙인다 */
export type DateText = Omit<DateScene, "pair">;
export type MissionText = Omit<Mission, "pair">;
export type Plans = { a: string; b: string };

const short = (v: unknown, max: number): v is string =>
  typeof v === "string" && v.trim().length > 0 && [...v].length <= max;

/** 앞뒤에 설명이나 코드 블록 표시가 붙어도 첫 {부터 마지막 }까지를 읽는다. */
function readObject(raw: string): Record<string, unknown> | null {
  // 계획에 적힌 말로 AI가 링크를 쓰게 만들 수 있다. 링크가 보이면 통째로 버린다.
  if (/https?:|www\./i.test(raw)) return null;
  try {
    const value: unknown = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
    return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function readLines(value: unknown, plans: Plans): DateLine[] | null {
  if (!Array.isArray(value) || value.length < 2 || value.length > 4) return null;
  const lines: DateLine[] = [];
  for (const l of value as (Record<string, unknown> | null)[]) {
    const speaker = l?.speaker;
    if (!l || (speaker !== "a" && speaker !== "b") || !short(l.text, 60) || typeof l.fromPlan !== "boolean") {
      return null;
    }
    // 계획을 적지 않은 사람의 말은 계획에서 나올 수 없다.
    lines.push({ speaker, text: l.text, fromPlan: l.fromPlan && plans[speaker] !== "" });
  }
  return lines;
}

export function parseDate(raw: string, plans: Plans): DateText | null {
  const v = readObject(raw);
  if (!v || !short(v.santaComment, 80)) return null;
  const good = readLines(v.good, plans);
  const fight = readLines(v.fight, plans);
  return good && fight ? { good, fight, santaComment: v.santaComment } : null;
}

export function parseMission(raw: string): MissionText | null {
  const v = readObject(raw);
  if (!v || !short(v.title, 30) || !short(v.reason, 120) || !short(v.shareText, 60)) return null;
  return { title: v.title, reason: v.reason, shareText: v.shareText };
}
