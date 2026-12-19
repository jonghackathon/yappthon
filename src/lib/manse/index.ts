import "server-only";
import { SunPosition } from "astronomy-engine";

/**
 * 양력 생년월일시로 사주의 네 기둥을 구한다. 한국 출생 기준.
 * 간지는 널리 알려진 전통 규칙으로 세고, 절기는 태양의 위치로 판단한다.
 */

const STEMS = "갑을병정무기경신임계";
const BRANCHES = "자축인묘진사오미신유술해";
const SEOUL_LONGITUDE = 126.98;
const MINUTE = 60_000;

export type Pillars = {
  year: string;
  month: string;
  day: string;
  /** 태어난 시간을 모르면 null */
  hour: string | null;
};

const mod = (n: number, m: number) => ((n % m) + m) % m;
const name = (stem: number, branch: number) => STEMS[mod(stem, 10)] + BRANCHES[mod(branch, 12)];

const seoulClock = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Seoul",
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
});

/** 그 순간 한국 시계가 UTC보다 몇 분 빨랐는지. 옛 표준시와 서머타임이 들어 있다. */
function koreaOffset(utcMs: number): number {
  const p = Object.fromEntries(
    seoulClock.formatToParts(utcMs).map(({ type, value }) => [type, Number(value)]),
  );
  const clock = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  return Math.round((clock - utcMs) / MINUTE);
}

function parseBirth(date: string, time: string | null): number {
  const clockMs = Date.parse(`${date}T${time ?? "12:00"}:00Z`);
  const valid =
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    (time === null || /^([01]\d|2[0-3]):[0-5]\d$/.test(time)) &&
    !Number.isNaN(clockMs) &&
    new Date(clockMs).toISOString().startsWith(date);
  // 1912년 이전은 한국 표준시가 달라 다루지 않는다.
  if (!valid || date < "1912-01-01" || date > "2050-12-31") {
    throw new RangeError("생년월일 또는 태어난 시간이 올바르지 않습니다.");
  }
  return clockMs;
}

/** @param date 양력 YYYY-MM-DD @param time HH:mm, 모르면 null(정오로 보고 시주는 뺀다) */
export function calculatePillars(date: string, time: string | null): Pillars {
  const clockMs = parseBirth(date, time);
  let offset = koreaOffset(clockMs - 540 * MINUTE);
  offset = koreaOffset(clockMs - offset * MINUTE);
  const utcMs = clockMs - offset * MINUTE;

  // 서머타임(한 시간 빠른 시계)을 뺀 표준시로 날짜를 정한다.
  const standard = offset === 600 ? 540 : offset === 570 ? 510 : offset;
  const birthDay = new Date(utcMs + standard * MINUTE);

  // 연주와 월주: 태양의 황경 315도(입춘)에서 해가 바뀌고 30도마다 달이 바뀐다.
  const sun = SunPosition(new Date(utcMs)).elon;
  const beforeSpring = birthDay.getUTCMonth() < 2 && sun > 180 && sun < 315;
  const year = birthDay.getUTCFullYear() - (beforeSpring ? 1 : 0) - 4;
  const month = Math.floor(mod(sun - 315, 360) / 30);

  // 일주: 2000년 1월 1일이 무오일(54번째)이다.
  const day = Math.floor((birthDay.getTime() - Date.UTC(2000, 0, 1)) / 86_400_000) + 54;

  let hour: string | null = null;
  if (time !== null) {
    // 시주: 시계가 아니라 서울의 해를 기준으로 두 시간씩 나눈다. 자시는 23시에 시작한다.
    const solar = new Date(utcMs + Math.round(SEOUL_LONGITUDE * 4) * MINUTE);
    const minutes = solar.getUTCHours() * 60 + solar.getUTCMinutes();
    const branch = Math.floor(mod(minutes + 60, 1440) / 120);
    hour = name(mod(day, 5) * 2 + branch, branch);
  }

  return {
    year: name(year, year),
    month: name(mod(year, 5) * 2 + 2 + month, month + 2),
    day: name(day, day),
    hour,
  };
}
