import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Snow } from "@/components/ui/Snow";
import type { Element } from "@/shared/types";

// A의 공통 버튼과 카드(src/components/ui)가 develop에 합쳐지면 그것으로 바꾼다.

const tones = {
  cream: "bg-cream text-ink",
  pink: "bg-pink text-ink",
  red: "bg-red text-white",
  night: "bg-night text-white",
  sky: "bg-sky text-ink",
} as const;

export function Screen({ tone, snow, children }: { tone: keyof typeof tones; snow?: boolean; children: ReactNode }) {
  const showSnow = snow ?? tone === "night";
  return (
    <div className={`relative flex min-h-dvh flex-1 flex-col ${tones[tone]}`}>
      {showSnow && <Snow variant={tone === "night" ? "night" : "cream"} />}
      <main className="relative z-10 mx-auto flex w-full max-w-[430px] flex-1 flex-col gap-3 px-5 pt-10 pb-6">{children}</main>
    </div>
  );
}

export const Gap = () => <div className="flex-1" />;

const variants = {
  red: "bg-red text-white shadow-[0_4px_0_#a81f35,0_8px_16px_rgba(168,31,53,0.18)] active:translate-y-0.5 active:shadow-[0_2px_0_#a81f35]",
  white: "bg-white text-red shadow-[0_4px_0_#e5cfd5,0_8px_16px_rgba(58,20,32,0.08)] active:translate-y-0.5 active:shadow-[0_2px_0_#e5cfd5]",
  gold: "bg-gold text-ink shadow-[0_4px_0_#d99b1e,0_8px_16px_rgba(217,155,30,0.22)] active:translate-y-0.5 active:shadow-[0_2px_0_#d99b1e]",
  text: "min-h-9 bg-transparent font-sans text-sm underline underline-offset-4",
} as const;
const base = "block w-full min-h-12 rounded-2xl px-3 py-2.5 text-center font-jua text-lg transition-transform active:scale-95 disabled:opacity-40";

export function Btn({ v = "red", className = "", ...p }: ComponentProps<"button"> & { v?: keyof typeof variants }) {
  return <button type="button" className={`${base} ${variants[v]} ${className}`} {...p} />;
}

export function LinkBtn({ v = "red", className = "", ...p }: ComponentProps<typeof Link> & { v?: keyof typeof variants }) {
  return <Link className={`${base} ${variants[v]} ${className}`} {...p} />;
}

export function Card({ className = "", ...p }: ComponentProps<"div">) {
  return (
    <div
      className={`rounded-[20px] border border-pink/70 bg-white p-3.5 text-ink shadow-[0_6px_20px_rgba(58,20,32,0.07)] ${className}`}
      {...p}
    />
  );
}

export function Tag({ className = "", ...p }: ComponentProps<"span">) {
  return (
    <span
      className={`inline-block rounded-full bg-gold px-2.5 py-0.5 text-[13px] font-bold text-ink shadow-xs ${className}`}
      {...p}
    />
  );
}

export function DemoBadge() {
  return <Tag className="self-center bg-sky">데모</Tag>;
}

const EMOJI: Record<Element, string> = { tree: "🎄", fire: "🔥", cookie: "🍪", bell: "🔔", snow: "❄️" };
export const ELEMENT_NAME: Record<Element, string> = { tree: "트리", fire: "벽난로", cookie: "쿠키", bell: "종", snow: "눈" };

export function Obj({ element, size = 48 }: { element: Element; size?: number }) {
  return (
    <span role="img" aria-label={ELEMENT_NAME[element]} className="inline-grid place-items-center leading-none" style={{ width: size, height: size, fontSize: size * 0.72 }}>
      {EMOJI[element]}
    </span>
  );
}
