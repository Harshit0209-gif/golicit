"use client";

import { useEffect } from "react";
import { Logo } from "./brand/Logo";

/**
 * A short branded opening, shown once per browser session.
 * An inline script in the layout adds `no-intro` to <html> before paint when it has already played,
 * so returning visitors never see a flash of it. Reduced-motion visitors never see it.
 */
export function Intro() {
  useEffect(() => {
    try {
      sessionStorage.setItem("golicit-intro", "1");
    } catch {}
  }, []);

  return (
    <div className="intro" aria-hidden>
      <div className="intro-inner">
        <Logo markOnly className="intro-mark h-16 w-auto" />
        <span className="intro-bar">
          <span />
        </span>
      </div>
    </div>
  );
}

export const introScript = `try{if(sessionStorage.getItem("golicit-intro")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("no-intro")}catch(e){}`;
