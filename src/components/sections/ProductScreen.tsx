"use client";

import { useEffect, useRef, useState } from "react";
import type { ModuleView, Product } from "@/content/site";
import { Logo } from "../brand/Logo";

/** An interactive, illustrative application window. All data in it is sample data. */
export function ProductScreen({ product, step, bare = false }: { product: Product; step?: number; bare?: boolean }) {
  const [i, setI] = useState(0);
  // When the theatre drives it, scrolling steps through the modules. Clicking a module still works.
  useEffect(() => {
    if (step !== undefined) setI(step);
  }, [step]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const frame = useRef<HTMLDivElement>(null);
  const current = product.modules[i];
  const id = `screen-${product.id}`;

  const onKey = (e: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (i + step + product.modules.length) % product.modules.length;
    setI(next);
    tabs.current[next]?.focus();
  };

  // Gentle 3D tilt toward the pointer
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !frame.current) return;
    const r = frame.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    frame.current.style.transform = `rotateY(${x * 4}deg) rotateX(${-y * 4}deg)`;
  };
  const onLeave = () => frame.current && (frame.current.style.transform = "");

  return (
    <figure onPointerMove={bare ? undefined : onMove} onPointerLeave={bare ? undefined : onLeave} style={bare ? undefined : { perspective: "1800px" }}>
      <div ref={frame} className={bare ? "overflow-hidden bg-[#0d0b1a] text-fg" : "window overflow-hidden rounded-2xl transition-transform duration-300 ease-out md:rounded-3xl"}>
        <div className={`flex items-center gap-2 border-b border-line px-4 py-3 ${bare ? "hidden" : ""}`} aria-hidden>
          <span className="size-2.5 rounded-full bg-[#ff5f57]/80" />
          <span className="size-2.5 rounded-full bg-[#febc2e]/80" />
          <span className="size-2.5 rounded-full bg-[#28c840]/80" />
          <span className="mx-auto flex items-center gap-2 rounded-md border border-line bg-white/[0.03] px-4 py-1 font-mono text-[0.7rem] text-mute">
            <Logo markOnly className="h-3 w-auto" />
            {product.name}
          </span>
          <span className="w-12" />
        </div>

        <div className="grid md:grid-cols-[14rem_1fr]">
          <div
            role="tablist"
            aria-label={`${product.name} modules`}
            onKeyDown={onKey}
            className="flex gap-1 overflow-x-auto [scrollbar-width:none] border-b border-line p-2 md:flex-col md:border-r md:border-b-0 md:p-3"
          >
            <p className="hidden px-3 pt-2 pb-3 font-mono text-[0.68rem] text-mute md:block">Modules</p>
            {product.modules.map((m, n) => (
              <button
                key={m.name}
                ref={(el) => {
                  tabs.current[n] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${n}`}
                aria-selected={n === i}
                aria-controls={`${id}-panel`}
                tabIndex={n === i ? 0 : -1}
                onClick={() => setI(n)}
                className="relative flex cursor-pointer items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium whitespace-nowrap transition-colors"
                style={
                  n === i
                    ? { background: "color-mix(in srgb, var(--acc) 14%, transparent)", color: "var(--acc)" }
                    : { color: "#9a97bd" }
                }
              >
                <span className="size-1.5 rounded-full" style={{ background: n === i ? "var(--acc)" : "rgb(255 255 255 / 0.2)", boxShadow: n === i ? "0 0 8px var(--acc)" : "none" }} />
                {m.name}
              </button>
            ))}
          </div>

          <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${i}`} className="min-h-[25rem] min-w-0 p-4 sm:p-8">
            <div key={current.name} className="screen-in">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-display text-xl font-semibold sm:text-2xl">{current.name}</p>
                  <p className="mt-1 text-sm text-mute">{current.summary}</p>
                </div>
                <span className="rounded-full border border-line px-3 py-1 font-mono text-[0.68rem] text-mute">Sample data</span>
              </div>
              <View view={current.view} />
            </div>
          </div>
        </div>
      </div>
      <figcaption className={bare ? "sr-only" : "mt-4 text-center text-xs text-mute"}>Illustrative interface with sample data. Select a module to explore it.</figcaption>
    </figure>
  );
}

const ATTENTION = /missing|due|review|waiting|unbilled|in progress/i;

function Chip({ text }: { text: string }) {
  const warn = ATTENTION.test(text);
  return (
    <span
      className="inline-block rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap"
      style={
        warn
          ? { background: "rgb(255 181 71 / 0.14)", color: "#ffc876" }
          : { background: "color-mix(in srgb, var(--acc) 14%, transparent)", color: "var(--acc)" }
      }
    >
      {text}
    </span>
  );
}

function View({ view }: { view: ModuleView }) {
  if (view.kind === "table")
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[0.8rem] sm:text-sm">
          <thead>
            <tr className="border-b border-white/15 text-mute">
              {view.columns.map((c, n) => (
                <th key={c} scope="col" className={`py-2.5 pr-3 font-medium ${n === 2 ? "max-sm:hidden" : ""}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.rows.map((row) => (
              <tr key={row[0]} className="border-b border-line transition-colors hover:bg-white/[0.03]">
                {row.map((cell, n) => (
                  <td key={n} className={`py-3.5 pr-3 ${n === 0 ? "font-mono text-[0.8rem] whitespace-nowrap" : ""} ${n === 2 ? "max-sm:hidden" : ""}`}>
                    {n === row.length - 1 ? <Chip text={cell} /> : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  if (view.kind === "schedule")
    return (
      <div className="overflow-x-auto">
        <table className="w-full table-fixed border-separate border-spacing-1 text-[0.7rem] sm:text-[0.8rem]" style={{ minWidth: `${(view.columns.length + 1) * 3.8}rem` }}>
          <thead>
            <tr>
              <td className="w-12" />
              {view.columns.map((c) => (
                <th key={c} scope="col" className="pb-1 text-left font-medium text-mute">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.rows.map((row, r) => (
              <tr key={view.times[r]}>
                <th scope="row" className="text-left font-mono font-normal text-mute">
                  {view.times[r]}
                </th>
                {row.map((cell, c) => {
                  const strong = (r + c) % 3 === 0;
                  return (
                    <td
                      key={c}
                      className="h-12 truncate rounded-lg px-1.5 font-medium sm:px-2"
                      style={
                        cell
                          ? {
                              background: strong ? "color-mix(in srgb, var(--acc) 24%, transparent)" : "rgb(255 255 255 / 0.05)",
                              color: strong ? "var(--acc)" : "#eeedff",
                              boxShadow: strong ? "inset 2px 0 0 var(--acc)" : "none",
                            }
                          : { boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.06)" }
                      }
                    >
                      {cell ?? <span className="sr-only">Free</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  if (view.kind === "ledger")
    return (
      <div className="grid gap-5 lg:grid-cols-[16rem_1fr]">
        <div className="relative self-start overflow-hidden rounded-2xl p-6 text-[#0b0a18]" style={{ background: "var(--acc)" }}>
          <p className="text-sm font-semibold opacity-75">{view.totalLabel}</p>
          <p className="font-display mt-3 text-4xl font-bold tracking-tight">{view.total}</p>
          <svg viewBox="0 0 200 40" className="mt-4 h-8 w-full opacity-60" aria-hidden>
            <path d="M0 32 L30 26 L60 29 L90 18 L120 22 L150 10 L200 6" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>
        <ul>
          {view.rows.map((r) => (
            <li key={r.label} className="grid grid-cols-[1fr_auto_5.5rem] items-center gap-3 border-b border-line py-3.5 text-sm">
              <span>{r.label}</span>
              <span className="font-mono tabular-nums">{r.amount}</span>
              <span className="text-right">
                <Chip text={r.status} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <div>
      <p className="font-mono text-sm">{view.title}</p>
      <dl className="mt-4 grid gap-2 sm:grid-cols-3">
        {view.meta.map(([k, v]) => (
          <div key={k} className="rounded-xl border border-line bg-white/[0.03] p-4">
            <dt className="text-xs text-mute">{k}</dt>
            <dd className="mt-1.5 font-semibold" style={{ color: "var(--acc)" }}>
              {v}
            </dd>
          </div>
        ))}
      </dl>
      <ol className="mt-6 ml-1.5 border-l border-white/15">
        {view.timeline.map((t) => (
          <li key={t.what} className="relative py-3 pl-6 text-sm">
            <span aria-hidden className="absolute top-[1.1rem] -left-[4.5px] size-2 rounded-full" style={{ background: "var(--acc)", boxShadow: "0 0 10px var(--acc)" }} />
            <span className="block font-mono text-xs text-mute sm:inline-block sm:w-24">{t.when}</span>
            <span>{t.what}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
