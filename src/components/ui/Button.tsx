import Link from "next/link";
import type { ComponentProps } from "react";

const variants = {
  red: "bg-red text-white shadow-[0_4px_0_#a81f35,0_8px_16px_rgba(168,31,53,0.18)] active:translate-y-0.5 active:shadow-[0_2px_0_#a81f35]",
  white: "bg-white text-red shadow-[0_4px_0_#e5cfd5,0_8px_16px_rgba(58,20,32,0.08)] active:translate-y-0.5 active:shadow-[0_2px_0_#e5cfd5]",
  light: "bg-pink text-deep shadow-[0_4px_0_#f2bac5,0_6px_12px_rgba(168,31,53,0.1)] active:translate-y-0.5 active:shadow-[0_2px_0_#f2bac5]",
  gold: "bg-gold text-ink shadow-[0_4px_0_#d99b1e,0_8px_16px_rgba(217,155,30,0.22)] active:translate-y-0.5 active:shadow-[0_2px_0_#d99b1e]",
  text: "min-h-9 bg-transparent font-sans text-sm underline underline-offset-4",
} as const;

export type ButtonVariant = keyof typeof variants;

const base =
  "block w-full min-h-12 rounded-2xl px-3 py-2.5 text-center font-jua text-lg transition-transform active:scale-95 disabled:opacity-40";

export function Button({
  variant = "red",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function LinkButton({
  variant = "red",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
