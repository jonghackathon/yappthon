import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`rounded-card bg-white p-3.5 shadow-sticker text-ink ${className}`} {...props} />;
}

export function Tag({ className = "", ...props }: ComponentProps<"span">) {
  return (
    <span
      className={`inline-block rounded-full bg-gold px-2.5 py-0.5 text-note font-bold text-ink ${className}`}
      {...props}
    />
  );
}
