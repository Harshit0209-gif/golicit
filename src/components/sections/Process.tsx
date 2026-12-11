"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MARK_PATHS } from "@/components/brand/paths";
import { process_ } from "@/content/site";

/** Step colours, matching the classic Agile cycle diagram, with a darker shade for each raised edge. */
/** Step colours from the site's palette: blues, cyans and a violet, each with a darker shade for its raised edge. */
const COLORS = ["#7f9bff", "#5b8cff", "#3d6bff", "#38d6f5", "#2aa8d8", "#a78bfa"];
const EDGES = ["#4c63c4", "#3557c9", "#2443b8", "#1f8fae", "#18779c", "#7a5fd0"];
const IDLE = "#14112a";
const IDLE_EDGE = "#0b0918";
const N = process_.length;

const rad = (d: number) => (d * Math.PI) / 180;

/** Solid blend of two hex colours (t = share of b), so finished steps can dim without turning see-through. */
const blend = (a: string, b: string, t: number) => {
  const c = (h: string, k: number) => parseInt(h.slice(1 + k * 2, 3 + k * 2), 16);
  return "#" + [0, 1, 2].map((k) => Math.round(c(a, k) + (c(b, k) - c(a, k)) * t).toString(16).padStart(2, "0")).join("");
};
const DONE = COLORS.map((c) => blend(c, IDLE, 0.62));
const DONE_EDGE = EDGES.map((c) => blend(c, IDLE_EDGE, 0.62));

/* Ring geometry (SVG units). Angles are in degrees, measured the SVG way (0 = right, 90 = down). */
const CX = 330;
const CY = 230;
const RO = 200; // outer radius
const RI = 118; // inner radius
const RM = (RO + RI) / 2;
const TIP = 8; // how far each arrow tip reaches, in degrees
const DEPTH = 7; // height of the raised edge

/** Ring segments for steps 2 to 6, travelling anticlockwise from the bottom. Step 1 is the entry bar. */
const ARCS: [number, number][] = [
  [100, 38], // Design
  [35, -27], // Development
  [-30, -88], // Testing
  [-91, -150], // Deployment
  [-153, -235], // Review
];
/** Entry bar. Its tip follows the notch at the start of the Design segment, offset by a small gap. */
const GAP = 6;
const [n0x, n0y] = [CX + RI * Math.cos(rad(100)), CY + RI * Math.sin(rad(100))];
const [n1x, n1y] = [CX + RM * Math.cos(rad(100 - TIP)), CY + RM * Math.sin(rad(100 - TIP))];
const [n2x, n2y] = [CX + RO * Math.cos(rad(100)), CY + RO * Math.sin(rad(100))];
const BAR = `M34 ${n0y.toFixed(1)} H${(n0x - GAP).toFixed(1)} L${(n1x - GAP).toFixed(1)} ${n1y.toFixed(1)} L${(n2x - GAP).toFixed(1)} ${n2y.toFixed(1)} H34 Q20 ${n2y.toFixed(1)} 20 ${(n2y - 14).toFixed(1)} V${(n0y + 14).toFixed(1)} Q20 ${n0y.toFixed(1)} 34 ${n0y.toFixed(1)} Z`;
const EXIT = "M440 378 H528 V358 L568 402 L528 446 V426 H440 Z";

const xy = (deg: number, r: number): [number, number] => [CX + r * Math.cos(rad(deg)), CY + r * Math.sin(rad(deg))];
const pt = (deg: number, r: number) => xy(deg, r).map((v) => v.toFixed(1)).join(" ");

/** An arc segment shaped like an arrow: notched where it starts, pointed where it ends. */
function segment([a0, a1]: [number, number]) {
  const large = Math.abs(a0 - a1) > 180 ? 1 : 0;
  return [
    `M${pt(a0, RO)}`,
    `A${RO} ${RO} 0 ${large} 0 ${pt(a1, RO)}`,
    `L${pt(a1 - TIP, RM)}`,
    `L${pt(a1, RI)}`,
    `A${RI} ${RI} 0 ${large} 1 ${pt(a0, RI)}`,
    `L${pt(a0 - TIP, RM)}`,
    "Z",
  ].join(" ");
}

/** Every screen tall enough pins the section and steps through it as you scroll; phones show the current step only. */
const MODE = "(min-height: 30rem)";

type Status = "done" | "on" | "next";

/**
 * The delivery cycle drawn as an Agile loop. Scrolling lights one step at a time, in order: the current
 * step is lit, lifted and described, finished steps stay dimly coloured, and later steps wait in outline.
 * On wide screens the section holds still while you scroll through it; on smaller screens the cycle stays
 * pinned above the step list and follows the step nearest the middle of the screen.
 */
export function Process() {
  const root = useRef<HTMLDivElement>(null);
  const figure = useRef<SVGSVGElement>(null);
  const [cycle, setCycle] = useState(false);
  const [p, setP] = useState(0);
  const [near, setNear] = useState(0);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(MODE);
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = root.current;
      if (!el) return;
      if (mq.matches) {
        const room = el.offsetHeight - window.innerHeight;
        setP(Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (room || 1))));
        return;
      }
      // The step whose card is closest to a line a third of the way down the space under the pinned cycle.
      const fb = Math.max(0, figure.current?.getBoundingClientRect().bottom ?? 0);
      const line = fb + (window.innerHeight - fb) * 0.35;
      let best = 0;
      let bestD = Infinity;
      el.querySelectorAll<HTMLElement>(".agile-card").forEach((c) => {
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - line);
        if (d < bestD) {
          bestD = d;
          best = Number(c.dataset.step);
        }
      });
      setNear(best);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const apply = () => {
      setCycle(mq.matches);
      update();
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    mq.addEventListener("change", apply);

    // Play the assembly animation the first time the diagram comes into view.
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.3 });
    if (figure.current) io.observe(figure.current);

    return () => {
      mq.removeEventListener("change", apply);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  const current = cycle ? Math.min(N - 1, Math.floor(p * N)) : near;
  const status = (i: number): Status => (i < current ? "done" : i === current ? "on" : "next");
  const progress = cycle ? p : (current + 1) / N;

  const go = useCallback(
    (i: number) => {
      const el = root.current!;
      let target: number;
      if (cycle) {
        const top = el.getBoundingClientRect().top + window.scrollY;
        target = top + ((el.offsetHeight - window.innerHeight) * (i + 0.5)) / N;
      } else {
        const card = el.querySelector<HTMLElement>(`.agile-card[data-step="${i}"]`);
        if (!card) return;
        const fb = Math.max(0, figure.current?.getBoundingClientRect().bottom ?? 0);
        const r = card.getBoundingClientRect();
        target = window.scrollY + r.top + r.height / 2 - (fb + (window.innerHeight - fb) * 0.35);
      }
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
      if (lenis) lenis.scrollTo(target, { duration: 1.2 });
      else window.scrollTo({ top: target, behavior: "smooth" });
    },
    [cycle]
  );

  /** Step i in the diagram: lit and lifted when current, dimly coloured when done, outlined when ahead. */
  const state = (i: number, mid: number) => {
    const st = status(i);
    const on = st === "on";
    const done = st === "done";
    const lift = on ? 14 : 0;
    return {
      fill: on ? COLORS[i] : done ? DONE[i] : IDLE,
      edge: on ? EDGES[i] : done ? DONE_EDGE[i] : IDLE_EDGE,
      text: on ? "#ffffff" : done ? "rgb(255 255 255 / 0.6)" : COLORS[i],
      stroke: on ? "#ffffff" : COLORS[i],
      strokeWidth: on ? 3 : done ? 2 : 1.5,
      on,
      glow: COLORS[i],
      // How solid the fill is when the page particles draw the ring underneath (see .has-particles).
      fo: on ? 0.6 : done ? 0.3 : 0.1,
      style: {
        transform: `translate(${(lift * Math.cos(rad(mid))).toFixed(1)}px, ${(lift * Math.sin(rad(mid))).toFixed(1)}px)`,
        transition: "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
        cursor: "pointer",
      } as React.CSSProperties,
    };
  };

  /** Long names on the upright side segments get a smaller size so they stay inside. */
  const label = (x: number, y: number, i: number, color: string, upright = false) => (
    <>
      <text x={x} y={y - 6} textAnchor="middle" fill={color} fontSize="26" fontWeight="800" fontFamily="var(--font-display)" style={{ transition: "fill 0.5s" }}>
        {i + 1}
      </text>
      <text x={x} y={y + 15} textAnchor="middle" fill={color} fontSize={upright && process_[i].name.length > 10 ? 10.5 : 12.5} fontWeight="700" letterSpacing="0.3" style={{ transition: "fill 0.5s" }}>
        {process_[i].name}
      </text>
    </>
  );

  const shape = (d: string, s: ReturnType<typeof state>) => (
    <>
      <path d={d} transform={`translate(0 ${DEPTH})`} fill={s.edge} data-fill style={{ transition: "fill 0.5s, fill-opacity 0.5s", "--fo": s.fo } as React.CSSProperties} />
      <path
        d={d}
        fill={s.fill}
        stroke={s.stroke}
        strokeWidth={s.strokeWidth}
        strokeLinejoin="round"
        className={s.on ? "agile-on" : undefined}
        data-fill
        style={{ transition: "fill 0.5s, stroke 0.4s, fill-opacity 0.5s", "--glow": s.glow, "--fo": s.fo } as React.CSSProperties}
      />
    </>
  );

  const [ex, ey] = [CX, CY];
  const exit = state(N - 1, 0);

  return (
    <div ref={root} className="agile" data-cycle={cycle}>
      <section id="process" aria-labelledby="process-title" className="agile-stage">
        <div className="shell flex h-full flex-col justify-center pt-20 pb-4 lg:py-0 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 id="process-title" className="h-section">
              Our agile delivery cycle
            </h2>
            <p className="lede mx-auto mt-4 text-mute">Six steps, repeated in iterations. Every release is reviewed and feeds the next one.</p>
          </div>

          <div className="mt-10 grid items-center gap-8 lg:mt-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.65fr)_minmax(0,0.95fr)] lg:gap-6">
            <ol className="order-2 grid gap-3 lg:order-1" aria-label="Steps 1 to 3">
              {[0, 1, 2].map((i) => (
                <StepCard key={i} i={i} side="left" open={!cycle || i === current} status={status(i)} onGo={go} />
              ))}
            </ol>

          <svg
            ref={figure}
            viewBox="0 0 590 470"
            className="agile-figure order-1 mx-auto w-full max-w-[38rem] overflow-visible lg:order-2"
            data-seen={seen}
            role="img"
            aria-label={`Agile cycle: ${process_.map((s, i) => `${i + 1} ${s.name}`).join(", ")}, then repeat`}
          >
            {/* soft floor shadow */}
            <ellipse cx={CX} cy={455} rx={230} ry={10} fill="#000" opacity="0.35" />

            {/* exit arrow: the loop continues */}
            <g className="agile-in" style={{ ...exit.style, animationDelay: "0.75s" }} onClick={() => go(N - 1)}>
              {shape(EXIT, exit)}
              <text x="490" y="406" textAnchor="middle" fill={exit.text} fontSize="12" fontWeight="800" letterSpacing="1" style={{ transition: "fill 0.5s" }}>
                REPEAT
              </text>
            </g>

            {/* ring segments, steps 2 to 6 */}
            {ARCS.map((arc, k) => {
              const i = k + 1;
              const mid = (arc[0] + arc[1]) / 2;
              const [tx, ty] = xy(mid, RM - 2);
              const s = state(i, mid);
              return (
                <g key={i} className="agile-seg agile-in" style={{ ...s.style, animationDelay: `${0.12 * i}s` }} onClick={() => go(i)}>
                  {shape(segment(arc), s)}
                  {label(tx, ty, i, s.text, Math.abs(Math.cos(rad(mid))) > 0.7)}
                </g>
              );
            })}

            {/* entry bar, step 1 */}
            {(() => {
              const s = state(0, 180);
              return (
                <g className="agile-seg agile-in" style={{ ...s.style, animationDelay: "0s" }} onClick={() => go(0)}>
                  {shape(BAR, s)}
                  {label(170, 388, 0, s.text)}
                </g>
              );
            })()}

            {/* centre */}
            <circle cx={ex} cy={ey} r={RI - 12} fill="#07060f" />
            <circle cx={ex} cy={ey} r={RI - 18} fill="#ffffff" />
            {(
              <circle
                cx={ex}
                cy={ey}
                r={RI - 26}
                fill="none"
                stroke={COLORS[current]}
                strokeWidth="4"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={`${Math.max(0.001, progress)} 1`}
                transform={`rotate(-90 ${ex} ${ey})`}
                style={{ transition: "stroke 0.5s, stroke-dasharray 0.5s" }}
              />
            )}
            <g transform={`translate(${ex - 12} ${ey - 50}) scale(0.09)`}>
              {MARK_PATHS.map((d) => (
                <path key={d.slice(0, 20)} d={d} fill="#0b0a18" />
              ))}
            </g>
            <text x={ex} y={ey + 14} textAnchor="middle" fill="#0b0a18" fontSize="34" fontWeight="800" letterSpacing="1.5" fontFamily="var(--font-display)">
              AGILE
            </text>
            <text
              x={ex}
              y={ey + 40}
              textAnchor="middle"
              fill={COLORS[current]}
              fontSize="13"
              fontWeight="700"
              style={{ transition: "fill 0.5s" }}
            >
              {`${current + 1}. ${process_[current].name}`}
            </text>
          </svg>

            <ol className="order-3 grid gap-3" aria-label="Steps 4 to 6">
              {[3, 4, 5].map((i) => (
                <StepCard key={i} i={i} side="right" open={!cycle || i === current} status={status(i)} onGo={go} />
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}

/** One step beside the cycle. Left-hand cards face right, towards the diagram, and vice versa. */
function StepCard({
  i,
  side,
  open,
  status,
  onGo,
}: {
  i: number;
  side: "left" | "right";
  open: boolean;
  status: Status;
  onGo: (i: number) => void;
}) {
  const s = process_[i];
  const left = side === "left";
  const current = status === "on";
  const done = status === "done";
  return (
    <li
      className={`agile-step agile-card ${left ? "lg:text-right" : ""}`}
      data-step={i}
      data-open={open}
      data-current={current}
      data-state={status}
      style={{ "--c": COLORS[i] } as React.CSSProperties}
    >
      <button
        type="button"
        onClick={() => onGo(i)}
        className={`flex w-full cursor-pointer items-center gap-3 text-left ${left ? "lg:flex-row-reverse lg:text-right" : ""}`}
        aria-current={current ? "step" : undefined}
      >
        <span
          className="grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold transition-colors duration-500"
          style={
            current
              ? { background: COLORS[i], color: "#fff", boxShadow: `0 0 0 4px color-mix(in srgb, ${COLORS[i]} 30%, transparent)` }
              : done
                ? { background: COLORS[i], color: "#fff" }
                : { boxShadow: `inset 0 0 0 1.5px ${COLORS[i]}`, color: COLORS[i] }
          }
        >
          {done ? (
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          ) : (
            i + 1
          )}
        </span>
        <span className="font-display text-xl font-semibold transition-colors duration-500">{s.name}</span>
      </button>
      <div className="agile-body">
        <div className="overflow-hidden">
          <p className="pt-3 text-[0.92rem] leading-relaxed text-mute">{s.text}</p>
          <p className="pt-2 text-sm">
            <span className="text-mute">You get </span>
            <span className="font-semibold" style={{ color: COLORS[i] }}>
              {s.output}
            </span>
          </p>
        </div>
      </div>
    </li>
  );
}
