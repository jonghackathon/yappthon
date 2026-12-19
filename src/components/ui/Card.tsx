import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`rounded-[20px] bg-white p-3.5 text-ink ${className}`} {...props} />;
}

export function Tag({ className = "", ...props }: ComponentProps<"span">) {
  return (
    <span
      className={`inline-block rounded-full bg-gold px-2.5 py-0.5 text-[13px] font-bold text-ink ${className}`}
      {...props}
    />
  );
}
