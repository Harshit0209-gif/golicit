import Image from "next/image";
import { industries, products, projects } from "@/content/site";
import { DemoLink } from "../DemoLink";
import { HoverPreview, type PreviewItem } from "../HoverPreview";
import { Split } from "../Split";

const previews: PreviewItem[] = industries.map((ind) => {
  const product = products.find((p) => p.id === ind.product);
  return {
    title: ind.name,
    caption: product ? product.name : "Custom build",
    accent: ind.product ? `acc-${ind.product}` : "acc-brand",
    lines: ind.delivers,
  };
});

export function Work() {
  return (
    <section id="work" className="relative py-28 md:py-40">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <h2 className="h-section" data-split>
              <Split text="Where our work lands" />
            </h2>
          </div>
          <p className="lede text-mute" data-reveal>
            The sectors we engineer for and what we deliver in each. Ask us to walk you through work relevant to yours.
          </p>
        </div>

        {projects.length > 0 && (
          <ul className="mt-20 grid gap-24">
            {projects.map((p, i) => (
              <li key={p.name} className="grid items-center gap-10 lg:grid-cols-12" data-reveal>
                <div className={`overflow-hidden rounded-3xl border border-line lg:col-span-8 ${i % 2 ? "lg:order-2" : ""}`}>
                  <Image {...p.image} alt={p.image.alt} sizes="(min-width: 1024px) 60vw, 100vw" className="h-auto w-full transition-transform duration-700 hover:scale-105" />
                </div>
                <div className="lg:col-span-4">
                  <p className="font-mono text-sm text-peri">{p.industry}</p>
                  <h3 className="mt-3 text-4xl font-semibold">{p.name}</h3>
                  <p className="mt-4 text-mute">{p.description}</p>
                  <p className="mt-3">{p.solution}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {p.technologies.map((t) => (
                      <li key={t} className="rounded-full border border-line px-3 py-1 text-sm">
                        {t}
                      </li>
                    ))}
                  </ul>
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noreferrer" className="link-line mt-5 inline-block font-semibold">
                      Visit {p.name}
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <HoverPreview items={previews}>
          <ul className="mt-16 border-t border-line">
            {industries.map((ind, i) => (
              <li
                key={ind.name}
                data-preview={i}
                className={`group relative border-b border-line ${ind.product ? `acc-${ind.product}` : "acc-brand"}`}
                data-reveal={i * 0.05}
              >
                <span
                  aria-hidden
                  className="absolute inset-0 origin-bottom scale-y-0 transition-transform duration-700 ease-out-soft group-hover:scale-y-100"
                  style={{ background: "color-mix(in srgb, var(--acc) 10%, transparent)" }}
                />
                <div className="relative grid gap-5 py-9 md:grid-cols-[auto_1fr_1.1fr_auto] md:items-center md:gap-10 md:py-11">
                  <span className="font-mono text-sm text-mute transition-colors group-hover:text-[var(--acc)]">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-[clamp(2rem,4.6vw,4rem)] leading-none font-semibold transition-[transform,color] duration-700 ease-out-soft group-hover:translate-x-3 group-hover:text-[var(--acc)]">
                      {ind.name}
                    </h3>
                    <p className="mt-2 text-mute">{ind.description}</p>
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {ind.delivers.map((d) => (
                      <li key={d} className="rounded-full border border-line bg-bg/40 px-3 py-1.5 text-sm">
                        {d}
                      </li>
                    ))}
                  </ul>
                  {ind.product ? (
                    <a href={`#product-${ind.product}`} className="btn btn-ghost !min-h-11 shrink-0 !px-5 text-sm">
                      See the platform
                    </a>
                  ) : (
                    <DemoLink projectType="Custom software" className="btn btn-ghost !min-h-11 shrink-0 !px-5 text-sm">
                      Discuss a build
                    </DemoLink>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </HoverPreview>
      </div>
    </section>
  );
}
