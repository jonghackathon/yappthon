import type { Element } from "@/shared/types";

/** 다섯 사물. emoji는 그림을 넣을 수 없는 글자 자리에 쓴다. */
export const ELEMENTS: Record<Element, { name: string; emoji: string }> = {
  tree: { name: "트리", emoji: "🎄" },
  fire: { name: "벽난로", emoji: "🔥" },
  cookie: { name: "쿠키", emoji: "🍪" },
  bell: { name: "종", emoji: "🔔" },
  snow: { name: "눈", emoji: "❄️" },
};

export const ELEMENT_ORDER: Element[] = ["tree", "fire", "cookie", "bell", "snow"];

/** 표정 5개. 그림은 scripts/make-expressions.mjs가 public/assets/expr/에 만든다. */
export type Expression = "base" | "proud" | "shy" | "surprised" | "sulky";

export function ElementIcon({
  element,
  size = 64,
  expression = "base",
}: {
  element: Element;
  size?: number;
  expression?: Expression;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- 작은 정적 SVG라 next/image가 필요 없다.
    <img
      src={`/assets/expr/${element}-${expression}.svg`}
      alt={ELEMENTS[element].name}
      width={size}
      height={size}
      className="inline-block shrink-0"
    />
  );
}
