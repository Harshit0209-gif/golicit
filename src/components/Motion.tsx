"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Smooth scrolling (Lenis) and every scroll-driven animation on the site, set up from data attributes:
 *   data-hscroll   section pinned while its [data-track] moves sideways (wide screens)
 *   data-split     words rise into place
 *   data-scrub-words  words brighten as you scroll through
 *   data-reveal    fades up once
 *   data-parallax  drifts by the given percent
 *   data-tilt-in   tips forward from a 3D angle into place
 * With reduced motion nothing animates and the page scrolls natively.
 */
export function Motion() {
  const path = usePathname();

  useEffect(() => {
    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      // Keep GSAP from putting back the previous scroll position after a refresh (see the layout).
      ScrollTrigger.clearScrollMemory("manual");
      if (!location.hash) window.scrollTo(0, 0);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -64 } });
      const tick = (t: number) => lenis.raf(t * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      (window as unknown as { __lenis?: unknown }).__lenis = lenis;

      // Pins first, so triggers further down are measured after the pin's added height.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 64rem) and (min-height: 36rem)", () => {
        gsap.utils.toArray<HTMLElement>("[data-hscroll]").forEach((section) => {
          const track = section.querySelector<HTMLElement>("[data-track]")!;
          const bar = section.querySelector<HTMLElement>("[data-hprogress]");
          const distance = () => Math.max(0, track.scrollWidth - track.parentElement!.clientWidth);
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              pin: true,
              start: "top top",
              end: () => `+=${distance()}`,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });
          tl.to(track, { x: () => -distance(), ease: "none" }, 0);
          if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
        });
      });

      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-lid]").forEach((el) =>
          gsap.fromTo(
            el,
            { rotateX: -82 },
            { rotateX: 0, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top 92%", end: "top 38%", scrub: 0.6 } }
          )
        );
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) =>
          gsap.from(el.querySelectorAll(".w > span"), {
            yPercent: 115,
            rotate: 3,
            duration: 1.1,
            ease: "power4.out",
            stagger: 0.045,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          })
        );
        gsap.utils.toArray<HTMLElement>("[data-scrub-words]").forEach((el) =>
          gsap.fromTo(
            el.querySelectorAll(".sw"),
            { opacity: 0.14 },
            { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 50%", scrub: true } }
          )
        );
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) =>
          gsap.from(el, {
            y: 50,
            opacity: 0,
            duration: 1.1,
            ease: "power3.out",
            delay: Number(el.dataset.reveal) || 0,
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          })
        );
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) =>
          gsap.to(el, {
            yPercent: -Number(el.dataset.parallax),
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          })
        );
        gsap.utils.toArray<HTMLElement>("[data-tilt-in]").forEach((el) =>
          gsap.fromTo(
            el,
            { rotateX: 28, scale: 0.88, y: 80, opacity: 0.4 },
            { rotateX: 0, scale: 1, y: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 98%", end: "top 30%", scrub: true } }
          )
        );
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());
      // Fonts change text height, which moves every trigger.
      document.fonts?.ready.then(() => !cancelled && ScrollTrigger.refresh());

      cleanup = () => {
        ctx.revert();
        mm.revert();
        gsap.ticker.remove(tick);
        lenis.destroy();
        delete (window as unknown as { __lenis?: unknown }).__lenis;
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [path]);

  return null;
}
