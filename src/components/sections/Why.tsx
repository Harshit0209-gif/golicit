"use client";

import { useState } from "react";
import { figures, reasons } from "@/content/site";
import { CountUp } from "../CountUp";
import { Split } from "../Split";

// Tints from the site's neon palette: blue, violet, cyan, periwinkle, indigo.
const TINTS = ["91 140 255", "167 139 250", "56 214 245", "127 155 255", "124 92 255"];

/** Five tall panels. Pointing at or selecting one opens it to show its reason and a small drawing. */
export function Why() {
  const [a, setA] = useState(0);

  return (
    <section id="why" aria-labelledby="why-title" className="relative py-28 md:py-40">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <h2 id="why-title" className="h-section" data-split>
              <Split text="A partner, not just a vendor" />
            </h2>
          </div>
          <p className="lede text-mute" data-reveal>
            A focused team in West Bengal serving clients across India with local attention and professional standards.
          </p>
        </div>

        <div className="why-acc mt-16" data-reveal>
          {reasons.map((r, i) => {
            const on = a === i;
            return (
              <div
                key={r.title}
                className="why-panel"
                data-on={on}
                style={{ "--tint": TINTS[i % TINTS.length] } as React.CSSProperties}
                onPointerEnter={(e) => e.pointerType === "mouse" && setA(i)}
              >
                <button
                  type="button"
                  className="why-trigger"
                  aria-expanded={on}
                  aria-controls={`why-body-${i}`}
                  onClick={() => setA(i)}
                  onFocus={() => setA(i)}
                >
                  <span className="font-mono text-sm text-mute">{String(i + 1).padStart(2, "0")}</span>
                  <span className="why-vtitle font-display">{r.title}</span>
                  <span className="sr-only">{on ? "" : `Open: ${r.title}`}</span>
                </button>
                <div id={`why-body-${i}`} className="why-body">
                  <Motif i={i} key={on ? "on" : "off"} />
                  <h3 className="text-[clamp(1.6rem,2.6vw,2.4rem)] leading-tight font-semibold">{r.title}</h3>
                  <p className="mt-3 max-w-md leading-relaxed text-mute">{r.text}</p>
                </div>
              </div>
            );
          })}
        </div>

        {figures.length > 0 && (
          <dl className="mt-16 grid grid-cols-2 border-y border-line md:grid-cols-4" data-reveal>
            {figures.map((f) => (
              <div key={f.label} className="flex flex-col-reverse border-line py-8 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0">
                <dt className="mt-2 text-sm text-mute">{f.label}</dt>
                <dd className="font-display text-grad text-[clamp(3rem,6vw,5.5rem)] leading-none font-bold tracking-tight">
                  <CountUp value={f.value} suffix={f.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}

/* One animated drawing per reason. They replay each time their panel opens. */
const STROKE = "rgb(var(--tint))";
const GRID = Array.from({ length: 16 }, (_, n) => ({
  x: 30 + (n % 4) * 38,
  y: 30 + Math.floor(n / 4) * 38,
  dx: `${((n * 37) % 90) - 45}px`,
  dy: `${((n * 53) % 90) - 45}px`,
  r: `${((n * 71) % 120) - 60}deg`,
}));

function Motif({ i }: { i: number }) {
  const common = { viewBox: "0 0 200 200", className: "why-motif", "aria-hidden": true, fill: "none", stroke: STROKE, strokeWidth: 1.5 } as const;
  switch (i % 5) {
    case 0: // scattered requirements snap into a structure
      return (
        <svg {...common}>
          {GRID.map((g, n) => (
            <rect
              key={n}
              className="m-dot"
              x={g.x}
              y={g.y}
              width="26"
              height="26"
              rx="4"
              fill={n % 5 === 0 ? STROKE : "none"}
              style={{ "--dx": g.dx, "--dy": g.dy, "--r": g.r, transitionDelay: `${n * 30}ms` } as React.CSSProperties}
            />
          ))}
        </svg>
      );
    case 1: // a specification writes itself
      return (
        <svg {...common} className="why-motif draw">
          <path d="M50 20h75l25 25v135H50z" />
          <path d="M125 20v25h25" />
          {[70, 88, 106, 124, 142].map((y, n) => (
            <path key={y} d={`M68 ${y}h${[64, 48, 58, 40, 52][n]}`} style={{ animationDelay: `${0.4 + n * 0.15}s` }} />
          ))}
        </svg>
      );
    case 2: // three sectors orbiting
      return (
        <svg {...common}>
          <circle cx="100" cy="100" r="70" strokeDasharray="3 6" />
          <circle cx="100" cy="100" r="16" fill={STROKE} stroke="none" />
          <g className="m-spin">
            <circle cx="100" cy="30" r="9" fill="#5b8cff" stroke="none" />
            <circle cx="160.6" cy="135" r="9" fill="#38d6f5" stroke="none" />
            <circle cx="39.4" cy="135" r="9" fill="#a78bfa" stroke="none" />
          </g>
        </svg>
      );
    case 3: // one platform branching to many sites
      return (
        <svg {...common} className="why-motif draw">
          <rect x="80" y="20" width="40" height="30" rx="5" fill={STROKE} />
          <path d="M100 50v40M100 90H40v30M100 90h60v30M100 90v30M40 120v25M160 120v25" />
          {[40, 100, 160].map((x, n) => (
            <rect key={x} x={x - 16} y="145" width="32" height="26" rx="4" style={{ animationDelay: `${0.6 + n * 0.12}s` }} />
          ))}
        </svg>
      );
    default: // the work continues past launch
      return (
        <svg {...common}>
          <path className="draw-line" d="M15 100H185" />
          <path d="M70 88l12 12-12 12-12-12z" fill={STROKE} stroke="none" />
          <text x="70" y="75" textAnchor="middle" fill="currentColor" stroke="none" fontSize="11" className="fill-mute">
            Launch
          </text>
          {[105, 130, 155, 180].map((x, n) => (
            <circle key={x} cx={x} cy="100" r="5" fill={STROKE} stroke="none" className="m-pulse" style={{ animationDelay: `${n * 0.3}s` }} />
          ))}
        </svg>
      );
  }
}
