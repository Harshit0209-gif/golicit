"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { capabilities, solutions, type ProjectType } from "@/content/site";
import { MARK_PATHS } from "../brand/paths";
import { DemoLink } from "../DemoLink";

const N = solutions.length;
/** Every screen tall enough pins the section and turns the orbit as you scroll, phones included. */
const MODE = "(min-height: 30rem)";

/** Each service opens the contact form with the closest project type already chosen. */
const PROJECT: Record<string, ProjectType> = {
  software: "Custom software",
  saas: "Custom software",
  "web-mobile": "Website or mobile app",
  cloud: "Cloud, security or data",
  security: "Cloud, security or data",
  data: "Cloud, security or data",
  consulting: "Something else",
};

/** Tools named on the inner ring, taken from the technology section. */
const TECH = capabilities
  .slice(0, 3)
  .flatMap((c) => c.tools)
  .filter((t) => t !== "Serverless" && t !== "Tailwind CSS");

const ICONS: Record<string, React.ReactNode> = {
  software: <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13.5 6l-3 12" />,
  saas: (
    <>
      <rect x="4" y="4" width="16" height="6" rx="1.5" />
      <path d="M7 10v4m5-4v4m5-4v4M4 17h6v3H4zm10 0h6v3h-6z" />
    </>
  ),
  "web-mobile": (
    <>
      <rect x="3" y="5" width="13" height="10" rx="1.5" />
      <rect x="15" y="9" width="6" height="11" rx="1.5" />
      <path d="M6 19h6" />
    </>
  ),
  cloud: <path d="M7 18a4 4 0 0 1-.6-7.95A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9H7zM12 12v4m-2-2h4" />,
  security: <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3zm-3.5 9l2.5 2.5 4.5-5" />,
  data: <path d="M4 20V4m0 16h16M8 16v-4m4 4V8m4 8v-6m4 6V6" />,
  consulting: <path d="M5 19V5h9l5 5v9H5zm9-14v5h5M8 14h8M8 17h5" />,
};

const Icon = ({ id, size = 24 }: { id: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {ICONS[id]}
  </svg>
);

const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/* Orbit geometry, in the SVG's units */
const CX = 360;
const CY = 236;
const RX = 318;
const RY = 112;
const RX2 = 196;
const RY2 = 64;
const GLOBE = 74;
const rad = (d: number) => (d * Math.PI) / 180;

/**
 * Services, as an orbit. On wide screens the section holds still while you scroll: the ring turns to bring each
 * service to the front, and the card on the left describes it. On smaller screens, tap a service to bring it forward.
 */
export function Solutions() {
  const root = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const [picked, setPicked] = useState(0);
  // Where the ring should be (in services) and where it is drawn; the drawn value eases towards the target.
  const target = useRef(0);
  const [view, setView] = useState(0);
  const [spin, setSpin] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia(MODE);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = false;
    let last = performance.now();
    let drawn = 0;
    let turn = 0;

    const read = () => {
      const el = root.current;
      if (!el || !mq.matches) return;
      const room = el.offsetHeight - window.innerHeight;
      const p = clamp(-el.getBoundingClientRect().top / (room || 1));
      // Hold on each service, then turn quickly to the next one.
      const raw = p * (N - 1);
      const i = Math.min(N - 1, Math.floor(raw));
      target.current = i + smooth(clamp((raw - i - 0.55) / 0.45));
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      read();
      const goal = target.current;
      drawn = still ? goal : drawn + (goal - drawn) * Math.min(1, dt * 9);
      if (!still) turn = (turn + dt * 0.018) % 1;
      setView(drawn);
      setSpin(turn);
      if (visible && (!still || Math.abs(goal - drawn) > 0.001)) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    if (root.current) io.observe(root.current);

    const apply = () => {
      setPinned(mq.matches);
      wake();
    };
    apply();
    mq.addEventListener("change", apply);
    const onScroll = () => visible && wake();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      mq.removeEventListener("change", apply);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const active = pinned ? clamp(Math.round(view), 0, N - 1) : picked;

  const go = useCallback(
    (i: number) => {
      if (!pinned) {
        setPicked(i);
        target.current = i;
        // Restart the easing loop if it has stopped.
        window.dispatchEvent(new Event("scroll"));
        return;
      }
      const el = root.current!;
      const room = el.offsetHeight - window.innerHeight;
      const p = i >= N - 1 ? 1 : (i + 0.25) / (N - 1);
      const y = el.getBoundingClientRect().top + window.scrollY + room * p;
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
      if (lenis) lenis.scrollTo(y, { duration: 1.1 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    },
    [pinned]
  );

  const s = solutions[active];

  /* Nodes on the outer ring: the one at the front (90°) is the current service. */
  const nodes = solutions.map((sol, i) => {
    const a = 90 + (i - view) * (360 / N);
    const x = CX + RX * Math.cos(rad(a));
    const y = CY + RY * Math.sin(rad(a));
    const depth = (Math.sin(rad(a)) + 1) / 2; // 1 at the front, 0 at the back
    return { sol, i, x, y, depth };
  });
  const tech = TECH.map((t, j) => {
    const a = (j * 360) / TECH.length + spin * 360 - view * 14;
    return { t, x: CX + RX2 * Math.cos(rad(a)), y: CY + RY2 * Math.sin(rad(a)), depth: (Math.sin(rad(a)) + 1) / 2 };
  });

  const node = ({ sol, i, x, y, depth }: (typeof nodes)[number]) => {
    const on = i === active && Math.abs(i - view) < 0.5;
    const scale = 0.62 + 0.38 * depth;
    const r = on ? 38 : 23;
    return (
      <g
        key={sol.id}
        className="svc-node"
        transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}
        opacity={(0.3 + 0.7 * depth).toFixed(2)}
        onClick={() => go(i)}
      >
        {on && <circle r={r + 16} className="svc-node-halo" />}
        <circle r={r} className={on ? "svc-node-on" : "svc-node-off"} />
        <g transform={`translate(${on ? -15 : -10} ${on ? -15 : -10})`} className={on ? "text-white" : "text-[#9fb3ff]"}>
          <Icon id={sol.id} size={on ? 30 : 20} />
        </g>
        {depth > 0.55 && (
          <text y={r + 24} textAnchor="middle" className={on ? "svc-node-label-on" : "svc-node-label"}>
            {sol.name}
          </text>
        )}
      </g>
    );
  };

  const techLabel = ({ t, x, y, depth }: (typeof tech)[number]) => (
    <text key={t} x={x.toFixed(1)} y={y.toFixed(1)} textAnchor="middle" className="svc-tech" opacity={(0.15 + 0.55 * depth).toFixed(2)}>
      {t}
    </text>
  );

  const back = (d: { depth: number }) => d.depth < 0.5;
  const front = (d: { depth: number }) => d.depth >= 0.5;
  const byDepth = <T extends { depth: number }>(list: T[]) => [...list].sort((a, b) => a.depth - b.depth);
  const lead = nodes[active];

  return (
    <div ref={root} id="solutions" className="svc" data-pinned={pinned}>
      <section aria-labelledby="solutions-title" className="svc-stage">
        {/* The heading runs across the top; the service card and the orbit sit side by side below it. */}
        <div className="shell flex h-full flex-col justify-center gap-[clamp(1rem,3svh,3rem)] pt-20 pb-6 lg:pb-0">
          <h2 id="solutions-title" className="svc-title">
            Every service you need to <span className="text-[#5b8cff]">go digital,</span> under one roof.
          </h2>
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-6">
          <div className="order-2 lg:order-1">
            <div className="svc-card" aria-live="polite">
              <div key={s.id} className="svc-card-in">
                <div className="flex items-start justify-between gap-6">
                  <p className="font-display leading-none">
                    <span className="svc-num">{pad(active + 1)}</span>
                    <span className="ml-2 text-base text-mute">/ {pad(N)}</span>
                  </p>
                  <span className="text-[#5b8cff]">
                    <Icon id={s.id} size={30} />
                  </span>
                </div>
                <h3 className="mt-5 text-[clamp(1.5rem,2.2vw,2rem)] leading-tight font-semibold">{s.name}</h3>
                <p className="mt-3 max-w-xl leading-relaxed text-mute">{s.value}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {s.includes.map((x) => (
                    <li key={x} className="svc-tag">
                      {x}
                    </li>
                  ))}
                </ul>
                <DemoLink projectType={PROJECT[s.id] ?? "Something else"} className="svc-link mt-6">
                  Discuss {s.name.toLowerCase()} <span aria-hidden>→</span>
                </DemoLink>
              </div>
            </div>

            <div className="svc-steps mt-5" role="group" aria-label="Services">
              {solutions.map((sol, i) => (
                <button key={sol.id} type="button" onClick={() => go(i)} aria-label={sol.name} aria-current={i === active ? "true" : undefined} data-on={i === active} />
              ))}
            </div>
          </div>

          <svg viewBox="0 100 720 340" className="svc-orbit order-1 w-full lg:order-2" aria-hidden>
            {/* rings */}
            <ellipse cx={CX} cy={CY} rx={RX} ry={RY} className="svc-ring" />
            <ellipse cx={CX} cy={CY} rx={RX2} ry={RY2} className="svc-ring svc-ring-inner" />

            {byDepth(tech.filter(back)).map(techLabel)}
            {byDepth(nodes.filter(back)).map(node)}

            {/* the Golicit globe at the centre */}
            <g transform={`translate(${CX} ${CY - 18})`}>
              <circle r={GLOBE + 30} className="svc-globe-glow" />
              <circle r={GLOBE} className="svc-globe" />
              {[-0.62, -0.3, 0, 0.3, 0.62].map((k) => (
                <ellipse key={k} cy={k * GLOBE} rx={GLOBE * Math.sqrt(1 - k * k)} ry={GLOBE * Math.sqrt(1 - k * k) * 0.26} className="svc-globe-line" />
              ))}
              {[0, 0.25, 0.5, 0.75].map((k) => (
                <ellipse key={k} rx={GLOBE * Math.abs(Math.cos((k + spin * 2) * Math.PI))} ry={GLOBE} className="svc-globe-line" />
              ))}
              <g transform="translate(-23.76 -24.39) scale(0.18)">
                {MARK_PATHS.map((d) => (
                  <path key={d.slice(0, 20)} d={d} fill="#ffffff" />
                ))}
              </g>
            </g>

            {/* a dotted link from the globe to the service at the front */}
            {lead && <path d={`M${CX} ${CY + GLOBE - 18} L${lead.x.toFixed(1)} ${(lead.y - 40).toFixed(1)}`} className="svc-link-line" />}

            {byDepth(tech.filter(front)).map(techLabel)}
            {byDepth(nodes.filter(front)).map(node)}
          </svg>
          </div>
        </div>
      </section>
    </div>
  );
}
