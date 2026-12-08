import { useId } from "react";
import { MARK_PATHS, WORD_PATH } from "./paths";

/** `solid` paints the mark in one colour instead of the brand gradient. */
export function Logo({ className, markOnly = false, solid }: { className?: string; markOnly?: boolean; solid?: string }) {
  const gradient = useId();
  return (
    <svg
      className={className}
      viewBox={markOnly ? "0 0 264 271" : "0 0 1712 271"}
      role="img"
      aria-label="Golicit"
      fill="none"
    >
      <defs>
        <linearGradient id={gradient} x1="264" y1="271" x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#667EEA" />
          <stop offset="1" stopColor="#764BA2" />
        </linearGradient>
      </defs>
      {MARK_PATHS.map((d) => (
        <path key={d.slice(0, 24)} d={d} fill={solid ?? `url(#${gradient})`} />
      ))}
      {!markOnly && <path d={WORD_PATH} fill="currentColor" />}
    </svg>
  );
}
