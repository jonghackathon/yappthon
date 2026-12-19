import Link from "next/link";
import type { ComponentProps } from "react";

const variants = {
  red: "bg-red text-white",
  white: "bg-white text-red",
  light: "bg-pink text-deep",
  gold: "bg-gold text-ink",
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
