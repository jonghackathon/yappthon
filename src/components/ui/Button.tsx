import Link from "next/link";
import type { ComponentProps } from "react";

/** 스티커처럼 떠 있다가 누르면 붙는다. */
const sticker = "shadow-sticker active:translate-y-1 active:shadow-none disabled:shadow-none";

const variants = {
  red: `bg-red text-white ${sticker}`,
  white: `bg-white text-red ${sticker}`,
  light: `bg-pink text-deep ${sticker}`,
  gold: `bg-gold text-ink ${sticker}`,
  text: "min-h-9 bg-transparent font-sans text-sm underline underline-offset-4",
} as const;

export type ButtonVariant = keyof typeof variants;

const base =
  "block w-full min-h-12 rounded-2xl px-3 py-2.5 text-center font-jua text-lg transition-[transform,box-shadow] disabled:opacity-40";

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
