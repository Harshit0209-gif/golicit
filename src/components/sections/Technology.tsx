import { capabilities } from "@/content/site";
import { Marquee } from "../Marquee";
import { Split } from "../Split";

export function Technology() {
  return (
    <section id="technology" aria-labelledby="technology-title" className="relative overflow-hidden border-y border-line bg-surface/85 py-28 md:py-40">
      <div className="shell">
        <h2 id="technology-title" className="h-section max-w-4xl" data-split>
          <Split text="Engineering from the screen down to the server" />
        </h2>
      </div>

      <div className="mt-20 grid gap-2">
        {capabilities.map((c, i) => (
          <div key={c.name} className="grid items-center gap-4 border-t border-line pt-6 pb-4 lg:grid-cols-[18rem_1fr]">
            <div className="shell lg:!pr-0 lg:!pl-[max(3rem,calc((100vw-86rem)/2+3rem))]">
              <h3 className="text-xl font-semibold">{c.name}</h3>
              <p className="mt-1 text-sm text-mute">{c.note}</p>
            </div>
            <Marquee duration={30 + i * 6} reverse={i % 2 === 1}>
              {[...c.tools, ...c.tools].map((t, n) => (
                <span
                  key={n}
                  className={`font-display shrink-0 pr-12 text-[clamp(2.2rem,5vw,4.4rem)] leading-tight font-bold tracking-tight transition-colors duration-300 hover:text-peri ${
                    n % 2 ? "text-outline" : "text-fg"
                  }`}
                >
                  {t}
                </span>
              ))}
            </Marquee>
          </div>
        ))}
      </div>
    </section>
  );
}
