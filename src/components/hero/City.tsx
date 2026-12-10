"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MARK_PATHS } from "../brand/paths";

/* Isometric projection, in grid units: x runs down-right, y down-left, z up. */
const A = 32;
const B = 18.5;
const C = 37;
type Pt = [number, number];
const iso = (x: number, y: number, z = 0): Pt => [(x - y) * A, (x + y) * B - z * C];
const pts = (list: Pt[]) => list.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
const VB = { x: -380, y: -300, w: 760, h: 720 };

type Kind = "education" | "health" | "legal" | "retail" | "filler";
type Building = { id: string; kind: Kind; x: number; y: number; w: number; d: number; h: number; name?: string; runs?: string; to?: Pt[] };

const COLOR: Record<Kind, string> = { education: "#5b8cff", health: "#38d6f5", legal: "#a78bfa", retail: "#ff8fc7", filler: "#33407e" };

/** Organisations around the Golicit Cloud. `to` is the road a packet takes to the cloud. */
const BUILDINGS: Building[] = [
  { id: "office-a", kind: "filler", x: 8.3, y: 0.9, w: 1.4, d: 1.4, h: 3 },
  { id: "school", kind: "education", x: 4.8, y: 1, w: 3, d: 2, h: 2.2, name: "School", runs: "Golicit Education", to: [[6.3, 2], [3, 2]] },
  { id: "hospital", kind: "health", x: 1, y: 4.8, w: 2, d: 3, h: 3.2, name: "Hospital & clinic", runs: "Golicit Hospital & Clinic", to: [[2, 6.3], [2, 3]] },
  { id: "office-b", kind: "filler", x: 0.9, y: 8.4, w: 1.4, d: 1.4, h: 2.6 },
  { id: "law", kind: "legal", x: 5, y: 5, w: 2, d: 2, h: 2.4, name: "Law office", runs: "Golicit Legal", to: [[6, 6], [6, 4], [3, 4], [3, 3]] },
  { id: "office-c", kind: "filler", x: 8.4, y: 4.9, w: 1.2, d: 1.2, h: 2 },
  { id: "office-d", kind: "filler", x: 4.6, y: 8.3, w: 1.5, d: 1.3, h: 1.2 },
  { id: "shop", kind: "retail", x: 8.2, y: 7.5, w: 1.6, d: 1.6, h: 1.4, name: "Retail business", runs: "Custom software by Golicit", to: [[9, 8.3], [9, 4], [3, 4], [3, 3]] },
];
const TOWER = { x: 1, y: 1, w: 2, d: 2, h: 6.4 };

const EVENTS: Record<string, string[]> = {
  school: ["Fee paid: ₹14,000", "Attendance marked, IX B", "Admission approved", "Marks published"],
  hospital: ["Appointment booked, 10:30", "X-ray report uploaded", "Bill settled: ₹1,500", "Patient checked in"],
  law: ["Hearing listed, 14 Jan", "Notice filed", "3.0 hours logged", "Client portal updated"],
  shop: ["Order placed", "Stock updated", "Invoice sent", "Payment received"],
};

const ROADS: Pt[][] = [
  [[0, 4], [10, 4]],
  [[4, 0], [4, 10]],
  [[6.3, 2], [3, 2]],
  [[2, 6.3], [2, 3]],
  [[6, 6], [6, 4]],
  [[9, 8.3], [9, 4]],
];

/** A deterministic pseudo-random sequence, so server and browser draw the same windows. */
const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function Box({ b, on, glow }: { b: { x: number; y: number; w: number; d: number; h: number }; on?: boolean; glow?: string }) {
  const { x, y, w, d, h } = b;
  const top = [iso(x, y, h), iso(x + w, y, h), iso(x + w, y + d, h), iso(x, y + d, h)];
  const left = [iso(x, y + d, 0), iso(x + w, y + d, 0), iso(x + w, y + d, h), iso(x, y + d, h)];
  const right = [iso(x + w, y, 0), iso(x + w, y + d, 0), iso(x + w, y + d, h), iso(x + w, y, h)];
  // Windows: a grid of small panes on both visible faces.
  const r = rnd(Math.round(x * 97 + y * 31 + h * 13) + 7);
  const panes: { q: Pt[]; lit: boolean; delay: number }[] = [];
  const rows = Math.max(1, Math.floor(h / 0.7));
  const face = (len: number, at: (u: number, v: number) => Pt) => {
    const cols = Math.max(1, Math.floor(len / 0.55));
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const u0 = (i + 0.28) / cols;
        const u1 = (i + 0.72) / cols;
        const v0 = (j + 0.3) / rows;
        const v1 = (j + 0.7) / rows;
        panes.push({ q: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], lit: r() > 0.45, delay: r() * 8 });
      }
  };
  face(w, (u, v) => iso(x + u * w, y + d, h * (1 - v)));
  face(d, (u, v) => iso(x + w, y + u * d, h * (1 - v)));
  return (
    <>
      <polygon points={pts(left)} fill={on ? "#1a2670" : "#0e1546"} />
      <polygon points={pts(right)} fill={on ? "#22318a" : "#141d5a"} />
      <polygon points={pts(top)} fill={on ? "#2e3fa8" : "#1c2870"} stroke={glow ?? "none"} strokeWidth={glow ? 1.5 : 0} />
      {panes.map((p, i) => (
        <polygon key={i} points={pts(p.q)} className={p.lit ? "city-win" : "city-win-off"} style={{ animationDelay: `${p.delay.toFixed(2)}s`, fill: p.lit && glow ? glow : undefined }} />
      ))}
    </>
  );
}

type Pop = { key: number; id: string; text: string };

/**
 * The hero visual: a small night-time city of organisations (a school, a hospital, a law office, a shop),
 * all running on the Golicit Cloud tower in the middle. Packets of light travel along the roads as things
 * happen in each building, and a card names each event. Point at a building to see what it runs on.
 * The scene tilts gently towards the pointer.
 */
export function City() {
  const wrap = useRef<HTMLDivElement>(null);
  const packetLayer = useRef<SVGGElement>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const [hover, setHover] = useState<string | null>(null);
  const [pulse, setPulse] = useState(0);

  const paths = useMemo(
    () =>
      Object.fromEntries(
        BUILDINGS.filter((b) => b.to).map((b) => {
          const p = b.to!.map(([gx, gy]) => iso(gx, gy, 0.05));
          const segs = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
          return [b.id, { p, segs, len: segs.reduce((s, v) => s + v, 0) }];
        })
      ),
    []
  );

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    const layer = packetLayer.current!;
    type Packet = { el: SVGCircleElement; tail: SVGCircleElement; id: string; t: number; dur: number; done?: () => void };
    const live: Packet[] = [];
    const ns = "http://www.w3.org/2000/svg";
    const at = (id: string, t: number): Pt => {
      const { p, segs, len } = paths[id];
      let s = t * len;
      for (let i = 0; i < segs.length; i++) {
        if (s <= segs[i]) {
          const k = s / segs[i];
          return [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k];
        }
        s -= segs[i];
      }
      return p[p.length - 1];
    };
    const spawn = (id: string, color: string, dur: number, done?: () => void) => {
      const tail = document.createElementNS(ns, "circle");
      tail.setAttribute("r", "7");
      tail.setAttribute("fill", color);
      tail.setAttribute("opacity", "0.25");
      const el = document.createElementNS(ns, "circle");
      el.setAttribute("r", "3.2");
      el.setAttribute("fill", "#ffffff");
      el.setAttribute("stroke", color);
      el.setAttribute("stroke-width", "2");
      layer.append(tail, el);
      live.push({ el, tail, id, t: 0, dur, done });
    };

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (wrap.current) io.observe(wrap.current);

    let last = performance.now();
    let raf = 0;
    let next = 900;
    let ambient = 300;
    let key = 0;
    const named = BUILDINGS.filter((b) => b.to);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, now - last);
      last = now;
      if (!visible || document.hidden) return;
      for (let i = live.length - 1; i >= 0; i--) {
        const pk = live[i];
        pk.t += dt / pk.dur;
        if (pk.t >= 1) {
          pk.el.remove();
          pk.tail.remove();
          live.splice(i, 1);
          pk.done?.();
          continue;
        }
        const [x, y] = at(pk.id, pk.t);
        const [tx, ty] = at(pk.id, Math.max(0, pk.t - 0.04));
        pk.el.setAttribute("cx", x.toFixed(1));
        pk.el.setAttribute("cy", y.toFixed(1));
        pk.tail.setAttribute("cx", tx.toFixed(1));
        pk.tail.setAttribute("cy", ty.toFixed(1));
      }
      // Background traffic, and every so often a named event with a card.
      ambient -= dt;
      if (ambient <= 0) {
        ambient = 380 + Math.random() * 420;
        const b = named[Math.floor(Math.random() * named.length)];
        spawn(b.id, COLOR[b.kind], 2200 + Math.random() * 900);
      }
      next -= dt;
      if (next <= 0) {
        next = 1700 + Math.random() * 900;
        const b = named[Math.floor(Math.random() * named.length)];
        const list = EVENTS[b.id];
        const pop: Pop = { key: key++, id: b.id, text: list[Math.floor(Math.random() * list.length)] };
        setPops((p) => [...p.filter((q) => q.id !== b.id).slice(-2), pop]);
        setTimeout(() => setPops((p) => p.filter((q) => q.key !== pop.key)), 2800);
        spawn(b.id, COLOR[b.kind], 1500, () => setPulse((n) => n + 1));
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      live.forEach((p) => (p.el.remove(), p.tail.remove()));
    };
  }, [paths]);

  /* Tilt towards the pointer. */
  useEffect(() => {
    const el = wrap.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      el.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const place = (p: Pt) => ({ left: `${(((p[0] - VB.x) / VB.w) * 100).toFixed(2)}%`, top: `${(((p[1] - VB.y) / VB.h) * 100).toFixed(2)}%` });
  const roof = (b: Building | typeof TOWER) => iso(b.x + b.w / 2, b.y + b.d / 2, b.h);
  const hovered = BUILDINGS.find((b) => b.id === hover);
  const ground = [iso(-0.5, -0.5), iso(10.5, -0.5), iso(10.5, 10.5), iso(-0.5, 10.5)];
  const [tx, ty] = roof(TOWER);

  // Everything is drawn back to front.
  const order = [...BUILDINGS, { ...TOWER, id: "tower", kind: "filler" as Kind }].sort((a, b) => a.x + a.y + (a.w + a.d) / 2 - (b.x + b.y + (b.w + b.d) / 2));

  return (
    <div ref={wrap} className="city">
      <div className="city-tilt">
        <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="city-svg" role="img" aria-label="A small city of organisations, a school, a hospital, a law office and a shop, all connected to the Golicit Cloud">
          <polygon points={pts(ground)} className="city-ground" />
          {Array.from({ length: 12 }, (_, i) => i - 0.5).map((g) => (
            <g key={g} className="city-grid">
              <line x1={iso(g, -0.5)[0]} y1={iso(g, -0.5)[1]} x2={iso(g, 10.5)[0]} y2={iso(g, 10.5)[1]} />
              <line x1={iso(-0.5, g)[0]} y1={iso(-0.5, g)[1]} x2={iso(10.5, g)[0]} y2={iso(10.5, g)[1]} />
            </g>
          ))}
          {ROADS.map((r, i) => (
            <g key={i}>
              <polyline points={pts(r.map(([x, y]) => iso(x, y)))} className="city-road" />
              <polyline points={pts(r.map(([x, y]) => iso(x, y)))} className="city-lane" />
            </g>
          ))}
          <g ref={packetLayer} />

          {order.map((b) => {
            if (b.id === "tower")
              return (
                <g key="tower" className="city-tower" style={{ "--n": pulse } as React.CSSProperties}>
                  <Box b={TOWER} glow="#7fb2ff" />
                  <ellipse key={pulse} cx={tx} cy={ty} rx="34" ry="19" className="city-ping" />
                  <ellipse cx={tx} cy={ty} rx="22" ry="12" className="city-beacon" />
                  <g transform={`translate(${tx - 11} ${ty - 64}) scale(0.085)`}>
                    {MARK_PATHS.map((d) => (
                      <path key={d.slice(0, 16)} d={d} fill="#ffffff" />
                    ))}
                  </g>
                  <line x1={tx} y1={ty - 6} x2={tx} y2={ty - 36} stroke="#7fb2ff" strokeWidth="1.5" />
                </g>
              );
            const bd = b as Building;
            const named = !!bd.name;
            return (
              <g
                key={bd.id}
                className={named ? "city-bld" : undefined}
                onPointerEnter={named ? () => setHover(bd.id) : undefined}
                onPointerLeave={named ? () => setHover(null) : undefined}
                onClick={named ? () => setHover((h) => (h === bd.id ? null : bd.id)) : undefined}
              >
                <Box b={bd} on={hover === bd.id} glow={named ? COLOR[bd.kind] : undefined} />
              </g>
            );
          })}
        </svg>

        {/* labels and live events */}
        <span className="city-label city-label-tower" style={place([tx, ty - 74])}>
          Golicit Cloud
        </span>
        {BUILDINGS.filter((b) => b.name).map((b) => (
          <span key={b.id} className="city-label" style={{ ...place(roof(b)), "--c": COLOR[b.kind] } as React.CSSProperties}>
            {b.name}
          </span>
        ))}
        {pops.map((p) => {
          const b = BUILDINGS.find((x) => x.id === p.id)!;
          return (
            <span key={p.key} className="city-pop" style={{ ...place(roof(b)), "--c": COLOR[b.kind] } as React.CSSProperties} aria-hidden>
              <i />
              {p.text}
            </span>
          );
        })}
        {hovered && (
          <span className="city-card" style={{ ...place(roof(hovered)), "--c": COLOR[hovered.kind] } as React.CSSProperties}>
            <b>{hovered.name}</b>
            Runs on {hovered.runs}
          </span>
        )}
      </div>
    </div>
  );
}
