import type { ComponentProps, ReactNode } from "react";
import { Snow } from "./Snow";

const tones = {
  cream: "bg-cream text-ink",
  white: "bg-white text-ink",
  pink: "bg-pink text-ink",
  red: "bg-red text-white",
  night: "bg-night text-white",
  sky: "bg-sky text-ink",
} as const;

export type Tone = keyof typeof tones;

/** 한 화면. 375px 기준, 큰 화면에서는 가운데 430px로 보인다. */
export function Screen({ tone = "cream", snow, children }: { tone?: Tone; snow?: boolean; children: ReactNode }) {
  const showSnow = snow ?? tone === "night";
  return (
    <div className={`relative flex min-h-dvh flex-1 flex-col overflow-x-hidden ${tones[tone]}`}>
      {showSnow && <Snow variant={tone === "night" ? "night" : "cream"} />}
      <main className="relative z-10 mx-auto flex w-full max-w-[430px] flex-1 flex-col gap-3 px-5 pt-10 pb-6">
        {children}
      </main>
    </div>
  );
}

/** 화면 제목 */
export function Title({ className = "", ...props }: ComponentProps<"h1">) {
  return <h1 className={`text-title ${className}`} {...props} />;
}

/** 남는 공간을 채워 버튼을 아래로 민다. */
export function Gap() {
  return <div className="flex-1" />;
}
