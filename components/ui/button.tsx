import Link from "next/link";
import type { ComponentProps } from "react";

const looks = {
  solid: "bg-board text-on-dark border border-board",
  outline: "bg-paper text-ink border border-line-strong",
  /** On a dark background. */
  light: "bg-paper text-ink border border-paper",
  outlineOnDark: "text-on-dark border border-on-dark",
};
type Look = keyof typeof looks;
const shape = (look: Look, className: string) =>
  `inline-flex min-h-tap items-center justify-center gap-2 rounded-control px-4 text-center font-medium ${looks[look]} ${className}`;

export function Button({ look = "outline", className = "", ...props }: ComponentProps<"button"> & { look?: Look }) {
  return <button type="button" className={shape(look, className)} {...props} />;
}

/** Looks like a button, and goes to another screen. */
export function ButtonLink({ look = "outline", className = "", ...props }: ComponentProps<typeof Link> & { look?: Look }) {
  return <Link className={shape(look, className)} {...props} />;
}
