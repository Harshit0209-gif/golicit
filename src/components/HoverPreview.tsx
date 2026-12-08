"use client";

import { useRef, useState } from "react";

export type PreviewItem = { title: string; caption: string; accent: string; lines: string[] };

/**
 * Wraps a list whose items carry data-preview="index". Pointing at an item shows a card that follows the cursor.
 * Mouse only; the card is decorative and hidden from assistive tech.
 */
export function HoverPreview({ items, children }: { items: PreviewItem[]; children: React.ReactNode }) {
  const [i, setI] = useState<number | null>(null);
  const card = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const row = (e.target as HTMLElement).closest<HTMLElement>("[data-preview]");
    setI(row ? Number(row.dataset.preview) : null);
    if (card.current) card.current.style.transform = `translate3d(${e.clientX + 28}px, ${e.clientY - 110}px, 0)`;
  };

  const item = i === null ? null : items[i];

  return (
    <div onPointerMove={onMove} onPointerLeave={() => setI(null)}>
      {children}
      <div ref={card} className="preview-card" data-on={item !== null} aria-hidden>
        {items.map((it, n) => (
          <div key={it.title} className={`preview-face ${it.accent}`} data-on={n === i}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0b0a18]/70">{it.caption}</span>
              <span className="flex gap-1">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="size-1.5 rounded-full bg-[#0b0a18]/30" />
                ))}
              </span>
            </div>
            <p className="font-display mt-6 text-3xl leading-none font-bold text-[#0b0a18]">{it.title}</p>
            <ul className="mt-5 grid gap-1.5">
              {it.lines.map((l) => (
                <li key={l} className="flex items-center gap-2 text-[0.78rem] font-medium text-[#0b0a18]/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0b0a18]/60" />
                  {l}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
