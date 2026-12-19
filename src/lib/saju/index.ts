import { calculatePillars } from "@/lib/manse";
import type { BirthInput, Element, SajuResult } from "@/shared/types";

// 글자마다 정해진 오행
const ELEMENT_OF: Record<string, Element> = Object.fromEntries(
  (
    [
      ["tree", "갑을인묘"],
      ["fire", "병정사오"],
      ["cookie", "무기축진미술"],
      ["bell", "경신유"],
      ["snow", "임계자해"],
    ] as const
  ).flatMap(([element, letters]) => [...letters].map((letter) => [letter, element])),
);

/** 생일이 올바르지 않으면 RangeError가 난다. */
export function calculateSaju({ date, time }: BirthInput): SajuResult {
  const { year, month, day, hour } = calculatePillars(date, time);
  const counts = { tree: 0, fire: 0, cookie: 0, bell: 0, snow: 0 };
  for (const letter of year + month + day + (hour ?? "")) counts[ELEMENT_OF[letter]] += 1;
  return { element: ELEMENT_OF[day[0]], counts };
}
