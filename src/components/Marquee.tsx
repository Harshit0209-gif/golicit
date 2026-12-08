/** Infinite horizontal strip. Content is rendered twice; the copy is hidden from assistive tech. */
export function Marquee({
  children,
  duration = 40,
  reverse = false,
  className = "",
}: {
  children: React.ReactNode;
  duration?: number;
  reverse?: boolean;
  className?: string;
}) {
  const style = { "--dur": `${duration}s`, "--dir": reverse ? "reverse" : "normal" } as React.CSSProperties;
  return (
    <div className={`marquee ${className}`}>
      <div className="marquee-track" style={style}>
        {children}
      </div>
      <div className="marquee-track" style={style} aria-hidden>
        {children}
      </div>
    </div>
  );
}
