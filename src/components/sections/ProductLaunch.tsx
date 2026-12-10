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
      el.style.setProperty("--local", Math.min(1, p * N - i).toFixed(3));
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
        <div className="shell grid h-full items-center gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
          {/* Left: an index of the products, then the current one in detail */}
          <div className="order-2 lg:order-1">
            <ol className="pshow-index" aria-label="Our products">
              {products.map((x, i) => (
                <li key={x.id}>
                  <button type="button" className={`pshow-item acc-${x.id}`} aria-current={i === shown ? "true" : undefined} onClick={() => go(i)}>
                    <span className="pshow-item-num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="pshow-item-name">{x.short}</span>
                    <span className="pshow-item-line" aria-hidden>
                      <i />
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <div key={p.id} className="pshow-copy" data-out={swapping} aria-live="polite">
              <h3 className="pshow-name">{p.name}</h3>
              <p className="pshow-tagline">{p.tagline}</p>
              <p className="pshow-problem">{p.problem}</p>
              <ul className="pshow-features">
                {p.features.slice(0, 6).map((f) => (
                  <li key={f}>
                    <svg viewBox="0 0 16 16" aria-hidden>
                      <path d="M3.5 8.5l3 3 6-7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <div className="pshow-actions">
                <DemoLink projectType={p.projectType} className="btn launch-btn">
                  Book a demo <span className="arrow" aria-hidden>→</span>
                </DemoLink>
                <p className="pshow-for">For {p.audience.join(", ").toLowerCase()}</p>
              </div>
            </div>
          </div>

          {/* Right: the devices, on a stage of light */}
          <div className="order-1 lg:order-2">
            <div className="pshow-devices">
              <span className="pshow-glow" aria-hidden />
              <div className="pshow-laptop">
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
                <div className="laptop-base" aria-hidden />
              </div>
              <div className="pshow-phone">
                <div key={p.id} className="pshow-screen pshow-screen-phone" data-out={swapping}>
                  {p.mobileShot ? <PhoneShot shot={p.mobileShot} /> : record && <Phone product={p} title={record.name} view={record.view} />}
                </div>
              </div>
            </div>
            <p key={p.id} className="pshow-caption" data-out={swapping}>
              <span aria-hidden />
              {p.shot ? p.shot.caption : "Sample screens with sample data. Select a module on the laptop to explore it."}
            </p>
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
