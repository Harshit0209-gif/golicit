import { Fragment } from "react";
import { HeroBackdrop, HeroSide } from "../hero/HeroVisual";

const LINES = [["Software", "that"], ["keeps", "your"], ["organisation"], ["running."]];
const ACCENT = new Set(["running."]);
const v = (i: number) => ({ "--i": i }) as React.CSSProperties;

/**
 * Hero: a living city. The headline and actions sit on the left; on the right a small night-time city of schools,
 * clinics, law offices and shops runs on the Golicit Cloud, with live events travelling along its roads.
 */
export function Hero() {
  let word = 0;
  return (
    <section id="home" aria-labelledby="hero-title" className="hero-stage relative isolate overflow-hidden">
      <HeroBackdrop />
      {/* Phones: headline, then the visual, then the rest. Wide screens: text on the left, visual on the right. */}
      <div className="shell-wide relative grid min-h-[100svh] content-center gap-x-8 gap-y-7 pt-24 pb-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:grid-rows-[auto_auto] lg:pt-24 lg:pb-10">
        <h1 id="hero-title" className="ps-h1 lg:self-end">
          {LINES.map((line, li) => (
            <span key={li} className="block">
              {line.map((w) => {
                const i = word++;
                return (
                  <Fragment key={w}>
                    <span className="w">
                      <span className={`hero-word ${ACCENT.has(w) ? "hero-accent" : ""}`} style={v(i)}>
                        {w}
                      </span>
                    </span>{" "}
                  </Fragment>
                );
              })}
            </span>
          ))}
        </h1>

        <div className="hero-in lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center" style={v(2)}>
          <HeroSide />
        </div>

        <div className="lg:self-start">
          <p className="hero-in hero-lede !mt-0 max-w-[34rem]" style={v(1)}>
            We build management software for schools, clinics and law firms, and custom web, mobile and cloud systems for
            businesses across India.
          </p>
          <div className="hero-in mt-[clamp(1.4rem,3.4svh,2.2rem)] flex flex-wrap items-center gap-3" style={v(2)}>
            <a href="#contact" className="btn btn-solid">
              Book a free demo{" "}
              <span className="arrow" aria-hidden>
                →
              </span>
            </a>
            <a href="#products" className="btn btn-ghost">
              See our products
            </a>
          </div>
          <p className="hero-in mt-6 flex items-center gap-2 text-sm text-mute" style={v(3)}>
            <span className="size-2 rounded-full bg-[#38d6f5] shadow-[0_0_10px_#38d6f5]" aria-hidden />
            Running today at AB Institute and THERA-CURE.
          </p>
        </div>
      </div>
    </section>
  );
}
