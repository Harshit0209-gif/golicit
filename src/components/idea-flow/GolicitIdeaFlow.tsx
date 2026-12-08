"use client";

import { useEffect, useRef, useState } from "react";
import { CARDS, IDEAS, REF, type IconName } from "./geometry";
import type { IdeaFlow } from "./scene";

type Layout = { W: number; H: number; wide: boolean };

/** Icons drawn to match the design. */
function Icon({ name }: { name: IconName }) {
  switch (name) {
    case "bulb":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M12 2a7 7 0 0 0-4.2 12.6c.8.6 1.2 1.4 1.2 2.4h6c0-1 .4-1.8 1.2-2.4A7 7 0 0 0 12 2z" fill="#fbbf24" />
          <path d="M9 19h6v1.2a1.8 1.8 0 0 1-1.8 1.8h-2.4A1.8 1.8 0 0 1 9 20.2z" fill="#f59e0b" />
          <path d="M10 8.5c.6-1 1.4-1.5 2.5-1.5" stroke="#fff7d6" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "chart":
      return (
        <svg viewBox="0 0 24 24">
          <rect x="3" y="13" width="4" height="8" rx="1" fill="#38bdf8" />
          <rect x="10" y="8" width="4" height="13" rx="1" fill="#38bdf8" />
          <rect x="17" y="3" width="4" height="18" rx="1" fill="#38bdf8" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 24 24" fill="#a855f7">
          <circle cx="9" cy="8" r="3.6" />
          <circle cx="17" cy="9" r="2.8" opacity="0.75" />
          <path d="M2 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5z" />
          <path d="M15.5 13.7c3.6.2 6.5 2.4 6.5 6.3h-5" opacity="0.75" />
        </svg>
      );
    case "gear":
      return (
        <svg viewBox="0 0 24 24">
          <path
            fill="#38bdf8"
            d="M13.6 2l.5 2.6a7.6 7.6 0 0 1 1.9.8l2.2-1.5 2.2 2.2-1.5 2.2c.3.6.6 1.2.8 1.9l2.6.5v3.2l-2.6.5a7.6 7.6 0 0 1-.8 1.9l1.5 2.2-2.2 2.2-2.2-1.5c-.6.3-1.2.6-1.9.8l-.5 2.6h-3.2l-.5-2.6a7.6 7.6 0 0 1-1.9-.8L5.8 20.4l-2.2-2.2 1.5-2.2a7.6 7.6 0 0 1-.8-1.9L1.7 13.6v-3.2l2.6-.5c.2-.7.5-1.3.8-1.9L3.6 5.8l2.2-2.2 2.2 1.5c.6-.3 1.2-.6 1.9-.8L10.4 2z"
          />
          <circle cx="12" cy="12" r="3.6" fill="#0b0d2a" />
        </svg>
      );
    case "rocket":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M14.5 2.5c3.5.3 6.7 3.5 7 7-1.6 3.4-4.7 6.3-8.3 8l-4.7-4.7c1.7-3.6 4.6-6.7 6-10.3z" fill="#b45cf6" />
          <circle cx="15.5" cy="8.5" r="1.8" fill="#0b0d2a" />
          <path d="M8.5 12.8l-4 .7 2.5-3.8 3.7-.2zM11.2 15.5l-.7 4 3.8-2.5.2-3.7z" fill="#a855f7" />
          <path d="M6.5 15.5c-1.8.6-3 2.6-3 5 2.4 0 4.4-1.2 5-3" fill="#f0abfc" />
        </svg>
      );
    case "web":
      return (
        <svg viewBox="0 0 52 40">
          <rect x="1" y="4" width="50" height="34" rx="5" fill="#3b8bff" />
          <path d="M6 33l13-14 9 9 6-6 13 11z" fill="#dbeeff" opacity="0.95" />
          <circle cx="38" cy="13" r="4" fill="#e0f2ff" />
        </svg>
      );
    case "mobile":
      return (
        <svg viewBox="0 0 30 50">
          <rect x="2" y="1" width="26" height="48" rx="6" fill="#13163a" stroke="#7aa2ff" strokeWidth="1.6" />
          <rect x="5" y="6" width="20" height="38" rx="2.5" fill="#4f7dff" />
          <path d="M8 35l5-7 4 4 6-10" stroke="#e0e7ff" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "cloud":
      return (
        <svg viewBox="0 0 64 44">
          <path d="M16 40a13 13 0 0 1-1.6-25.9A17 17 0 0 1 47 11a12 12 0 0 1 1 29z" fill="#5aa9ff" />
        </svg>
      );
    case "code":
      return (
        <svg viewBox="0 0 72 44" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 8 6 22l14 14M52 8l14 14-14 14M42 4 30 40" stroke="#6d7cff" />
        </svg>
      );
    case "cube":
      return (
        <svg viewBox="0 0 48 50">
          <path d="M24 3 44 14 24 25 4 14z" fill="#6aa8ff" />
          <path d="M4 14l20 11v22L4 36z" fill="#3b5bdb" />
          <path d="M44 14 24 25v22l20-11z" fill="#5b3fd6" />
        </svg>
      );
  }
}

/**
 * The hero visual: ideas flow into a particle head and out as digital products.
 * A live three.js scene, with HTML pills and cards laid over it at the design's positions.
 */
export function GolicitIdeaFlow() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [box, setBox] = useState<Layout | null>(null);
  const [delay, setDelay] = useState(0);
  const flowRef = useRef<IdeaFlow | null>(null);

  useEffect(() => {
    const el = wrap.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let flow: IdeaFlow | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let cancelled = false;

    Promise.all([import("three"), import("./scene"), import("./neuralHead").then((m) => m.loadNeuralHead())])
      .then(([THREE, { createIdeaFlow }, head]) => {
        if (cancelled) return;
        // Start forming as the opening curtain lifts (about 2.1s after load), or straight away if already past it.
        const introDelay = still || document.documentElement.classList.contains("no-intro") ? 0.1 : Math.max(0.1, 2.0 - performance.now() / 1000);
        (window as unknown as { __introDelay?: number }).__introDelay = introDelay;
        setDelay(introDelay);
        try {
          flow = createIdeaFlow(THREE, canvas.current!, head, { lite: el.clientWidth < 768, still });
        } catch {
          return; // No WebGL: the hero keeps its background and text.
        }
        const f = flow;
        flowRef.current = f;
        const copy = el.parentElement?.querySelector<HTMLElement>(".hero-copy") ?? null;
        const doLayout = () => {
          const W = el.clientWidth;
          const H = el.clientHeight;
          const textTop = copy ? copy.offsetTop + parseFloat(getComputedStyle(copy).paddingTop || "0") : H * 0.5;
          el.style.setProperty("--text-top", `${textTop}px`);
          f.layout(W, H, textTop);
          setBox({ W, H, wide: f.isWide() });
        };
        doLayout();
        ro = new ResizeObserver(doLayout);
        ro.observe(el);
        if (copy) ro.observe(copy);
        io = new IntersectionObserver(([e]) => f.setVisible(e.isIntersecting));
        io.observe(el);
        f.start();
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      ro?.disconnect();
      io?.disconnect();
      flowRef.current = null;
      flow?.dispose();
    };
  }, []);

  // Lines start exactly at the right edge of each pill and end at the left edge of each card.
  // Pills are centred with translateY(-50%); cards tilt about their left-centre, so neither moves those points.
  useEffect(() => {
    const el = wrap.current;
    if (!box?.wide || !el) return;
    const measure = () => {
      const f = flowRef.current;
      if (!f) return;
      const pills = [...el.querySelectorAll<HTMLElement>(".idea-pill")].map((p) => [p.offsetLeft + p.offsetWidth, p.offsetTop] as [number, number]);
      const cards = [...el.querySelectorAll<HTMLElement>(".idea-card")].map((c) => [c.offsetLeft, c.offsetTop + c.offsetHeight / 2] as [number, number]);
      if (pills.length === IDEAS.length && cards.length === CARDS.length) f.setAnchors({ pills, cards });
    };
    measure();
    let live = true;
    document.fonts?.ready.then(() => live && measure());
    return () => {
      live = false;
    };
  }, [box]);

  const at = (s: number) => ({ animationDelay: `${delay + s}s` }) as React.CSSProperties;
  const sx = box ? box.W / REF.w : 1;
  const sy = box ? box.H / REF.h : 1;
  // Pills and cards scale with the scene, within readable limits.
  const k = Math.max(0.68, Math.min(1.25, Math.min(sx, sy) * 1.05));

  return (
    <div ref={wrap} className="idea-flow absolute inset-0" style={{ "--k": k } as React.CSSProperties}>
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />
      <p className="sr-only">
        Ideas such as {IDEAS.map((i) => i.label).join(", ")} flow into a human mind and come out as {CARDS.map((c) => c.label).join(", ")}.
      </p>

      {box?.wide &&
        IDEAS.map((idea, i) => (
          <span key={idea.label} className="idea-pill" style={{ left: idea.x * sx, top: idea.y * sy, ...at(0.2 + i * 0.1) }} aria-hidden>
            <span className="idea-pill-icon">
              <Icon name={idea.icon} />
            </span>
            {idea.label}
          </span>
        ))}

      {box?.wide &&
        CARDS.map((card, i) => (
          <span
            key={card.label}
            className={`idea-card idea-card-${card.icon}`}
            style={
              {
                left: card.x * sx,
                top: card.y * sy,
                width: `calc(${card.w}px * var(--k))`,
                height: `calc(${card.h}px * var(--k))`,
                "--tilt": card.tilt,
                ...at(2.4 + i * 0.12),
              } as React.CSSProperties
            }
            aria-hidden
          >
            {card.icon === "web" && (
              <span className="idea-card-dots">
                <i />
                <i />
                <i />
              </span>
            )}
            <span className="idea-card-row">
              <span className="idea-card-icon">
                <Icon name={card.icon} />
              </span>
              <span className="idea-card-label">{card.label}</span>
              <svg className="idea-card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </span>
        ))}
    </div>
  );
}
