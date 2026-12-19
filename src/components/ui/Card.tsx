import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={`rounded-[20px] border border-pink/70 bg-white p-3.5 text-ink shadow-[0_6px_20px_rgba(58,20,32,0.07)] ${className}`}
      {...props}
    />
  );
}

export function Tag({ className = "", ...props }: ComponentProps<"span">) {
  return (
    <span
      className={`inline-block rounded-full bg-gold px-2.5 py-0.5 text-[13px] font-bold text-ink shadow-xs ${className}`}
      {...props}
    />
  );
}
