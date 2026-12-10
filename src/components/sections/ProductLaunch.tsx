"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { products, type ModuleView, type Product } from "@/content/site";
import { Logo } from "../brand/Logo";
import { DemoLink } from "../DemoLink";
import { ProductScreen } from "./ProductScreen";

const INK = "#0b0a18";
const N = products.length;
/** Wide, tall-enough screens pin the showcase and switch products as you scroll. */
const MODE = "(min-width: 64rem) and (min-height: 36rem)";
/** Fired when the product changes; the page particles swirl the device outlines while the screens swap. */
export const PRODUCT_SWITCH = "golicit:product-switch";

/**
 * Our products, on one stage. The laptop and phone show the current product's real screens; as you scroll, the
 * screens dissolve into the particles that outline the devices, swirl, and reform as the next product.
 * The tabs jump straight to a product. On smaller screens the stage does not hold still: tap a tab instead.
 */
export function ProductShowcase() {
  const root = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const [shown, setShown] = useState(0); // the product on screen
  const [swapping, setSwapping] = useState(false);
  const target = useRef(0);
  const timer = useRef(0);

  // Swap to product i: dissolve the screens, then bring in the new ones.
  const swap = useCallback((i: number) => {
    target.current = i;
    window.clearTimeout(timer.current);
    setSwapping(true);
    window.dispatchEvent(new CustomEvent(PRODUCT_SWITCH, { detail: i }));
    timer.current = window.setTimeout(() => {
      setShown(target.current);
      setSwapping(false);
    }, 480);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia(MODE);
    let frame = 0;
    let current = 0;
    const read = () => {
      frame = 0;
      const el = root.current;
      if (!el || !mq.matches) return;
      const room = el.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (room || 1)));
      const i = Math.min(N - 1, Math.floor(p * N));
      if (i !== current) {
        current = i;
        swap(i);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    const apply = () => {
      setPinned(mq.matches);
      read();
    };
    apply();
    mq.addEventListener("change", apply);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      mq.removeEventListener("change", apply);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer.current);
    };
  }, [swap]);

  const go = (i: number) => {
    if (!pinned) return swap(i);
    const el = root.current!;
    const room = el.offsetHeight - window.innerHeight;
    const y = el.getBoundingClientRect().top + window.scrollY + (room * (i + 0.5)) / N;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const p = products[shown];
  const record = p.modules.find((m) => m.view.kind === "record");

  return (
    <div ref={root} className="pshow" data-pinned={pinned}>
      {/* Link targets for each product (the footer and the sectors link here), at the scroll point where it shows */}
      {products.map((x, i) => (
        <span key={x.id} id={`product-${x.id}`} className="pshow-anchor" style={{ "--i": i } as React.CSSProperties} aria-hidden />
      ))}

      <div className={`pshow-stage acc-${p.id}`}>
        <div className="shell grid h-full items-center gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
          <div className="order-2 lg:order-1">
            <div className="pshow-tabs" role="tablist" aria-label="Our products">
              {products.map((x, i) => (
                <button key={x.id} type="button" role="tab" aria-selected={i === shown} className={`pshow-tab acc-${x.id}`} onClick={() => go(i)}>
                  <span className="pshow-tab-num">{String(i + 1).padStart(2, "0")}</span>
                  {x.short}
                </button>
              ))}
            </div>

            <div key={p.id} className="pshow-copy" data-out={swapping} aria-live="polite">
              <h3 className="text-[clamp(1.9rem,3vw,2.9rem)] leading-[1.02] font-bold tracking-[-0.04em]">{p.name}</h3>
              <p className="font-display mt-3 text-[clamp(1.05rem,1.4vw,1.3rem)] font-semibold" style={{ color: "var(--acc)" }}>
                {p.tagline}
              </p>
              <p className="mt-4 max-w-lg leading-relaxed text-mute">{p.problem}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {p.features.slice(0, 4).map((f) => (
                  <li key={f} className="launch-chip rounded-full px-3 py-1.5 text-[0.82rem] font-semibold">
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                <DemoLink projectType={p.projectType} className="btn launch-btn">
                  Book a demo <span className="arrow" aria-hidden>→</span>
                </DemoLink>
                <p className="text-sm text-mute">For {p.audience.join(", ").toLowerCase()}</p>
              </div>
              <p className="mt-5 flex items-center gap-2 text-xs font-medium text-mute">
                <span className="size-1.5 rounded-full" style={{ background: "var(--acc)", boxShadow: "0 0 8px var(--acc)" }} />
                {p.shot ? p.shot.caption : "Sample screens with sample data. Select a module on the laptop to explore it."}
              </p>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="launch-devices pshow-devices">
              <div className="laptop">
                <div className="laptop-lid">
                  <div className="laptop-screen">
                    <span className="laptop-cam" aria-hidden />
                    <div key={p.id} className="pshow-screen" data-out={swapping}>
                      {p.shot ? (
                        <figure className="laptop-shot">
                          <Image src={p.shot.src} alt={p.shot.alt} fill sizes="(min-width: 64rem) 46rem, 92vw" />
                        </figure>
                      ) : (
                        <ProductScreen product={p} bare />
                      )}
                    </div>
                  </div>
                </div>
                <div className="laptop-base" aria-hidden />
              </div>
              <div className="phone-wrap">
                <div key={p.id} className="pshow-screen" data-out={swapping}>
                  {p.mobileShot ? <PhoneShot shot={p.mobileShot} /> : record && <Phone product={p} title={record.name} view={record.view} />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A phone showing a real screenshot of the system, under a status bar in the page's own colour. */
function PhoneShot({ shot }: { shot: NonNullable<Product["mobileShot"]> }) {
  return (
    <div className="phone">
      <div className="phone-screen phone-screen-shot" style={{ background: shot.status }}>
        <div className="phone-status" aria-hidden>
          <span>9:41</span>
          <span className="phone-island" />
          <span className="flex items-center gap-[0.25em]">
            <span className="phone-bars">
              <i />
              <i />
              <i />
            </span>
            <span className="phone-battery" />
          </span>
        </div>
        <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes="(min-width: 64rem) 13rem, 34vw" className="block h-auto w-full" />
      </div>
    </div>
  );
}

/** A phone running the product's mobile view, drawn from its record module. */
function Phone({ product: p, title, view }: { product: Product; title: string; view: ModuleView }) {
  if (view.kind !== "record") return null;
  const accent = "var(--acc)";
  return (
    <div className="phone" aria-hidden>
      <div className="phone-screen">
        <div className="phone-status">
          <span>9:41</span>
          <span className="phone-island" />
          <span className="flex items-center gap-[0.25em]">
            <span className="phone-bars">
              <i />
              <i />
              <i />
            </span>
            <span className="phone-battery" />
          </span>
        </div>

        <div className="phone-head">
          <span className="flex items-center gap-[0.45em] font-bold">
            <Logo markOnly solid={INK} className="h-[1.1em] w-auto" />
            {p.short}
          </span>
          <span className="phone-avatar" style={{ background: accent }} />
        </div>

        <p className="phone-title font-display">{title}</p>
        <p className="phone-sub">{view.title}</p>

        <div className="phone-tiles">
          {view.meta.map(([k, v], n) => (
            <div key={k} className="phone-tile" style={n === 0 ? { background: accent } : undefined}>
              <span>{k}</span>
              <b>{v}</b>
            </div>
          ))}
        </div>

        <p className="phone-section">Recent activity</p>
        <ul className="phone-list">
          {view.timeline.map((t) => (
            <li key={t.what}>
              <span className="phone-dot" style={{ background: accent }} />
              <span>
                <b>{t.what}</b>
                <small>{t.when}</small>
              </span>
            </li>
          ))}
        </ul>

        <div className="phone-nav">
          {[0, 1, 2, 3].map((n) => (
            <span key={n} style={n === 0 ? { background: INK } : undefined} />
          ))}
        </div>
      </div>
    </div>
  );
}
