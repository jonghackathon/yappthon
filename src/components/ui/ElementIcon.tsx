import type { Element } from "@/shared/types";

/** 다섯 사물. 그림이 준비되면 이모지 자리를 바꾼다. */
export const ELEMENTS: Record<Element, { name: string; emoji: string }> = {
  tree: { name: "트리", emoji: "🎄" },
  fire: { name: "벽난로", emoji: "🔥" },
  cookie: { name: "쿠키", emoji: "🍪" },
  bell: { name: "종", emoji: "🔔" },
  snow: { name: "눈", emoji: "❄️" },
};

export const ELEMENT_ORDER: Element[] = ["tree", "fire", "cookie", "bell", "snow"];

export function ElementIcon({ element, size = 64 }: { element: Element; size?: number }) {
  return (
    <span
      role="img"
      aria-label={ELEMENTS[element].name}
      className="inline-grid place-items-center leading-none"
      style={{ width: size, height: size, fontSize: size * 0.72 }}
    >
      {ELEMENTS[element].emoji}
    </span>
  );
}
