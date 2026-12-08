"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { company, nav } from "@/content/site";
import { Logo } from "./brand/Logo";

export function Header() {
  const home = usePathname() === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const toggle = useRef<HTMLButtonElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      let current = "home";
      for (const { id } of nav) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [home]);

  useEffect(() => {
    if (!open) return;
    const main = document.getElementById("main");
    const footer = document.querySelector("footer");
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const href = (id: string) => (home ? `#${id}` : `/#${id}`);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <div ref={progress} aria-hidden className="fixed inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#5b8cff]" />
      <div
        className={`mx-auto flex max-w-[100rem] items-center justify-between rounded-full border px-3 transition-all duration-500 ease-out-soft sm:px-5 ${
          scrolled || open ? "h-14 border-line bg-bg/70 shadow-[0_20px_60px_-20px_#000] backdrop-blur-xl" : "h-16 border-transparent bg-transparent"
        }`}
      >
        <Link href="/" aria-label="Golicit home" className="shrink-0 pl-1" onClick={() => setOpen(false)}>
          <Logo className="h-6 w-auto text-fg" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-1 text-[0.92rem]">
            {nav.map((item) => {
              const on = home && active === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={href(item.id)}
                    aria-current={on ? "true" : undefined}
                    className={`relative block rounded-full px-4 py-2 transition-colors ${on ? "text-fg" : "text-mute hover:text-fg"}`}
                  >
                    {on && <span className="absolute inset-0 -z-10 rounded-full bg-white/[0.07]" />}
                    {on && <span aria-hidden className="absolute bottom-0.5 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-[#4f7dff]" />}
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a href={href("contact")} className="btn btn-solid !min-h-11 !px-6 !py-2 text-sm max-sm:hidden" onClick={() => setOpen(false)}>
            Let&apos;s Talk{" "}
            <span className="arrow" aria-hidden>
              →
            </span>
          </a>
          <button
            ref={toggle}
            type="button"
            className="grid size-11 place-items-center lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-6">
              <span className={`absolute left-0 h-0.5 w-6 bg-fg transition-all ${open ? "top-[5px] rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-0.5 w-6 bg-fg transition-all ${open ? "top-[5px] -rotate-45" : "top-[10px]"}`} />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="screen-in mx-auto mt-2 max-h-[calc(100dvh-5.5rem)] max-w-[86rem] overflow-y-auto rounded-3xl border border-line bg-bg/95 backdrop-blur-xl lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-8 p-6">
            <ul>
              {nav.map((item, i) => (
                <li key={item.id} className="border-b border-line">
                  <a
                    href={href(item.id)}
                    onClick={() => setOpen(false)}
                    className="font-display flex items-baseline justify-between py-4 text-3xl font-semibold"
                    aria-current={home && active === item.id ? "true" : undefined}
                  >
                    {item.label}
                    <span className="font-mono text-xs text-mute">{String(i + 1).padStart(2, "0")}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="grid gap-3">
              <a href={href("contact")} onClick={() => setOpen(false)} className="btn btn-primary">
                Let&apos;s Talk
              </a>
              <a href={`mailto:${company.email}`} className="py-2 text-center text-mute">
                {company.email}
              </a>
              <a href={company.phoneHref} className="py-1 text-center text-mute">
                {company.phoneDisplay}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
