import type { ComponentProps } from "react";

export function Label({ className = "", ...props }: ComponentProps<"label">) {
  return <label className={`-mb-1.5 text-[13px] text-sub ${className}`} {...props} />;
}

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      className={`min-h-[46px] w-full rounded-[14px] border-2 border-pink bg-white px-3 text-ink shadow-[0_2px_8px_rgba(58,20,32,0.05)] outline-none focus:border-red ${className}`}
      {...props}
    />
  );
}

export function Choice({ on, className = "", ...props }: ComponentProps<"button"> & { on?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={`grid min-h-11 flex-1 place-items-center rounded-[14px] border-2 p-1.5 text-center transition-shadow ${
        on
          ? "border-red bg-pink font-bold text-deep shadow-[0_3px_10px_rgba(217,54,72,0.15)]"
          : "border-pink bg-white text-ink shadow-[0_2px_8px_rgba(58,20,32,0.05)]"
      } ${className}`}
      {...props}
    />
  );
}
