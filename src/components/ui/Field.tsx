import type { ComponentProps, ReactNode } from "react";

export function Label({ className = "", ...props }: ComponentProps<"label">) {
  return <label className={`-mb-1.5 text-note text-sub ${className}`} {...props} />;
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

/** Choice 여러 개를 한 줄로 묶고 이름을 붙인다. */
export function ChoiceGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-note text-sub">{label}</legend>
      <div className="flex gap-2">{children}</div>
    </fieldset>
  );
}

export function Checkbox({ children, className = "", ...props }: Omit<ComponentProps<"input">, "type">) {
  return (
    <label className={`flex min-h-11 items-center gap-2 text-sm ${className}`}>
      <span className="relative size-6 shrink-0">
        <input
          type="checkbox"
          className="peer block size-6 appearance-none rounded-lg border-2 border-red bg-white checked:bg-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep"
          {...props}
        />
        <svg
          viewBox="0 0 16 16"
          aria-hidden
          className="pointer-events-none absolute inset-0 m-auto size-4 fill-none stroke-white stroke-2 opacity-0 peer-checked:opacity-100"
        >
          <path d="M3 8.5l3.5 3.5L13 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {children}
    </label>
  );
}

/** 입력 아래 안내 문구. error면 오류로 읽어 준다. */
export function Hint({ error, className = "", ...props }: ComponentProps<"p"> & { error?: boolean }) {
  return (
    <p
      role={error ? "alert" : undefined}
      className={`text-note ${error ? "text-deep" : "text-sub"} ${className}`}
      {...props}
    />
  );
}
