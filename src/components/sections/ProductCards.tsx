"use client";

import { useRef } from "react";
import { Logo } from "../brand/Logo";

/**
 * Three product cards, each on a deep stage with its neon accent, floating above the Golicit Cloud base.
 * They drift gently, and the group tilts toward the pointer. All figures are sample data.
 */
export function ProductCards() {
  const stage = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !stage.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = stage.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stage.current.style.setProperty("--ry", `${x * 14}deg`);
    stage.current.style.setProperty("--rx", `${-y * 10}deg`);
  };
  const onLeave = () => {
    stage.current?.style.setProperty("--ry", "0deg");
    stage.current?.style.setProperty("--rx", "0deg");
  };

  return (
    <figure className="pc-stage mx-auto w-full max-w-[32rem]" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={stage} className="pc-tilt" aria-hidden>
        {/* links from each card down to the cloud */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {["M62 30 C62 60, 52 70, 50 86", "M24 58 C24 76, 40 80, 48 86", "M78 74 C76 82, 60 84, 52 86"].map((d) => (
            <path key={d} d={d} className="pc-line" fill="none" stroke="rgb(140 160 255 / 0.55)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>

        {/* Education */}
        <div className="pc-card acc-education left-[32%] top-[2%] w-[58%]" style={{ "--z": "60px", "--r": "-4deg", "--d": "0s" } as React.CSSProperties}>
          <div className="pc-bob">
            <Head label="Education" />
            <p className="mt-4 text-[0.72rem] font-medium opacity-70">Due this term</p>
            <p className="font-display text-[1.9rem] leading-none font-bold tracking-tight">₹18,500</p>
            <div className="mt-4 flex h-10 items-end gap-1.5">
              {[40, 65, 50, 85, 70, 95, 60].map((h, n) => (
                <span key={n} className="flex-1 rounded-sm" style={{ height: `${h}%`, background: "var(--acc)", opacity: n === 5 ? 1 : 0.28, boxShadow: n === 5 ? "0 0 14px var(--acc)" : "none" }} />
              ))}
            </div>
          </div>
        </div>

        {/* Hospital */}
        <div className="pc-card acc-hospital left-0 top-[36%] w-[52%]" style={{ "--z": "30px", "--r": "3deg", "--d": "-2s" } as React.CSSProperties}>
          <div className="pc-bob">
            <Head label="Hospital & Clinic" />
            <p className="mt-4 text-[0.72rem] font-medium opacity-70">Today&apos;s appointments</p>
            <ul className="mt-2 grid gap-1.5 text-[0.75rem] font-semibold">
              {[
                ["09:30", "P-2201", "In consult"],
                ["10:00", "P-2202", "Waiting"],
                ["10:30", "P-2208", "Booked"],
              ].map(([t, p, s]) => (
                <li key={t} className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5" style={{ background: "color-mix(in srgb, var(--acc) 12%, transparent)" }}>
                  <span className="font-mono" style={{ color: "var(--acc)" }}>
                    {t}
                  </span>
                  <span>{p}</span>
                  <span className="hidden opacity-70 sm:inline">{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Legal */}
        <div className="pc-card acc-legal right-0 top-[50%] w-[50%]" style={{ "--z": "90px", "--r": "-2deg", "--d": "-4s" } as React.CSSProperties}>
          <div className="pc-bob">
            <Head label="Legal" />
            <p className="mt-4 text-[0.72rem] font-medium opacity-70">Matter M-0312</p>
            <p className="font-display text-lg leading-tight font-bold">Hearing on 14 Jan</p>
            <ol className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.65rem] font-semibold">
              {["Filed", "Notice", "Hearing"].map((s, n) => (
                <li key={s} className="flex items-center gap-1.5">
                  <span className="grid size-4 place-items-center rounded-full text-[0.55rem]" style={{ background: n < 2 ? "var(--acc)" : "transparent", color: "#070818", boxShadow: n < 2 ? "none" : "inset 0 0 0 1.5px var(--acc)" }}>
                    {n < 2 ? "✓" : ""}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Cloud base */}
        <div className="pc-base left-1/2 bottom-[2%]">
          <Logo markOnly solid="#ffffff" className="h-5 w-auto" />
          <span>Golicit Cloud</span>
        </div>
      </div>
      <figcaption className="sr-only">Golicit&apos;s Education, Hospital &amp; Clinic and Legal platforms, all running on the Golicit Cloud.</figcaption>
    </figure>
  );
}

function Head({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[0.8rem] font-bold">{label}</span>
      <span className="flex gap-1">
        {[0, 1, 2].map((n) => (
          <span key={n} className="size-1.5 rounded-full" style={{ background: "var(--acc)", opacity: 0.6 }} />
        ))}
      </span>
    </div>
  );
}
