import { Fragment } from "react";
import { heroVideoUrl } from "@/content/site";
import { GolicitIdeaFlow } from "../idea-flow/GolicitIdeaFlow";

const LINES = [["Where", "Ideas"], ["Take", "Shape"], ["And", "Innovation"], ["Comes", "Alive."]];
const ACCENT = new Set(["Innovation", "Comes", "Alive."]);
const v = (i: number) => ({ "--i": i }) as React.CSSProperties;

/**
 * Hero, laid out as the "Neon Neural Network" design: the idea-flow visual fills the background,
 * the headline and actions sit bottom left, and a scroll cue sits bottom centre.
 */
export function Hero() {
  let word = 0;
  return (
    <section id="home" aria-labelledby="hero-title" className="hero-stage relative isolate min-h-[100svh] overflow-hidden">
      <GolicitIdeaFlow />
      <HeroWaves />

      <div className="hero-copy shell-wide pointer-events-none relative">
        <div className="pointer-events-auto max-w-[46rem]">
          <h1 id="hero-title" className="hero-title">
            {LINES.map((line, li) => (
              <span key={li} className="block">
                {line.map((w) => {
                  const i = word++;
                  // "Innovation Comes Alive." is set in the accent blue.
                  const accent = ACCENT.has(w);
                  return (
                    <Fragment key={w}>
                      <span className="w">
                        <span className={`hero-word ${accent ? "hero-accent" : ""}`} style={v(i)}>
                          {w}
                        </span>
                      </span>{" "}
                    </Fragment>
                  );
                })}
              </span>
            ))}
          </h1>
          <p className="hero-in hero-lede" style={v(1)}>
            We design, develop and deliver innovative software solutions that help businesses operate smarter, scale
            faster and grow beyond limits.
          </p>
          <div className="hero-in mt-[clamp(1.4rem,3.6svh,2.4rem)] flex flex-wrap items-center gap-x-8 gap-y-4" style={v(2)}>
            <a href="#products" className="btn btn-solid">
              Explore Our Products{" "}
              <span className="arrow" aria-hidden>
                →
              </span>
            </a>
            {heroVideoUrl && (
              <a href={heroVideoUrl} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-3 font-medium text-fg/90">
                <span className="grid size-11 place-items-center rounded-full border border-white/40 transition-colors group-hover:bg-white/10">
                  <svg viewBox="0 0 24 24" className="ml-0.5 size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
                    <path d="M8 5.5v13l10-6.5z" />
                  </svg>
                </span>
                Watch Video
              </a>
            )}
          </div>
        </div>
      </div>

      <a href="#about" className="hero-scroll hero-in" style={v(4)}>
        <span className="hero-mouse" aria-hidden>
          <i />
        </span>
        Scroll to explore
        <span className="hero-scroll-line" aria-hidden />
      </a>
    </section>
  );
}

/** Glowing ribbons along the bottom edge, as in the design. Decorative only. */
function HeroWaves() {
  return (
    <svg className="hero-waves" viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden>
      <defs>
        <filter id="wave-glow" x="-10%" y="-50%" width="120%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g fill="none" filter="url(#wave-glow)">
        <path d="M980 941C1180 860 1380 820 1672 640" stroke="#4a6bff" strokeWidth="3" opacity="0.7" />
        <path d="M1040 941C1240 880 1420 830 1672 700" stroke="#4a6bff" strokeWidth="1.4" opacity="0.55" />
        <path d="M1120 941C1300 900 1470 860 1672 770" stroke="#8b5cf6" strokeWidth="1.2" opacity="0.5" />
        <path d="M0 900C160 870 300 880 420 941" stroke="#8b5cf6" strokeWidth="1.2" opacity="0.25" />
      </g>
      <path d="M1000 941C1200 860 1400 815 1672 630V941z" fill="#4a6bff" opacity="0.08" />
      <path d="M900 941C1150 850 1380 790 1672 590" fill="none" stroke="#8b5cf6" strokeWidth="1" opacity="0.4" />
    </svg>
  );
}
