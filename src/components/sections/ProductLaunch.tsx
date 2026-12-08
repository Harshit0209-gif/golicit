import Image from "next/image";
import { products, type ModuleView, type Product } from "@/content/site";
import { Logo } from "../brand/Logo";
import { DemoLink } from "../DemoLink";
import { ProductScreen } from "./ProductScreen";

const INK = "#0b0a18";

/** Each product on its own deep stage with one neon accent: a laptop running the web app and a phone running the mobile view. */
export function ProductLaunch() {
  return (
    <div className="shell grid gap-6 pb-8">
      {products.map((p, i) => (
        <Stage key={p.id} product={p} index={i} />
      ))}
    </div>
  );
}

function Stage({ product: p, index }: { product: Product; index: number }) {
  const flip = index % 2 === 1;
  const record = p.modules.find((m) => m.view.kind === "record");

  return (
    <article
      id={`product-${p.id}`}
      className={`launch acc-${p.id}`}
      data-flip={flip}
      aria-labelledby={`product-${p.id}-title`}
    >
      <span aria-hidden className="launch-num font-display">
        {String(index + 1).padStart(2, "0")}
      </span>

      <div className="launch-devices">
        <div className="laptop">
          <div className="laptop-lid" data-lid>
            <div className="laptop-screen">
              <span className="laptop-cam" aria-hidden />
              {p.shot ? (
                <figure className="laptop-shot">
                  <Image src={p.shot.src} alt={p.shot.alt} fill sizes="(min-width: 64rem) 52rem, 92vw" />
                </figure>
              ) : (
                <ProductScreen product={p} bare />
              )}
            </div>
          </div>
          <div className="laptop-base" aria-hidden />
        </div>
        {p.mobileShot ? (
          <div className="phone-wrap" data-parallax="14">
            <PhoneShot shot={p.mobileShot} />
          </div>
        ) : (
          record && (
            <div className="phone-wrap" data-parallax="14">
              <Phone product={p} title={record.name} view={record.view} />
            </div>
          )
        )}
      </div>

      <div className="launch-copy">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold">
            <span className="size-2 rounded-full" style={{ background: "var(--acc)", boxShadow: "0 0 10px var(--acc)" }} />
            Golicit {p.short}
          </p>
          <h3 id={`product-${p.id}-title`} className="mt-4 text-[clamp(2.4rem,5vw,5rem)] leading-[0.95] font-bold tracking-[-0.05em]">
            {p.name}
          </h3>
          <p className="font-display mt-4 text-[clamp(1.15rem,1.7vw,1.55rem)] font-semibold" style={{ color: "var(--acc)" }}>
            {p.tagline}
          </p>
        </div>
        <div>
          <p className="max-w-lg leading-relaxed opacity-80">{p.problem}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {p.features.map((f) => (
              <li key={f} className="launch-chip rounded-full px-3 py-1.5 text-[0.82rem] font-semibold">
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <DemoLink projectType={p.projectType} className="btn launch-btn">
              Request a demo <span className="arrow" aria-hidden>→</span>
            </DemoLink>
            <p className="text-sm font-medium opacity-80">For {p.audience.join(", ").toLowerCase()}</p>
            {p.url && (
              <a href={p.url} className="link-line font-bold" target="_blank" rel="noreferrer">
                Visit website
              </a>
            )}
          </div>
          <p className="mt-6 text-xs font-medium opacity-60">
            {p.shot && p.mobileShot
              ? `Real screens: ${p.shot.caption} Shown on desktop and mobile.`
              : p.shot
                ? `On the laptop: ${p.shot.caption} The phone view is illustrative.`
                : "Illustrative screens with sample data. Select a module on the laptop to explore it."}
          </p>
        </div>
      </div>
    </article>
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
