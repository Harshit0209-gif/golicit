"use client";

import { useEffect, useRef } from "react";
import { Logo } from "./brand/Logo";
import { MARK_PATHS } from "./brand/paths";

/** Set once the intro has started, so it plays a single time per page load even if this component mounts again. */
let played = false;

/** One soft blue-white at three brightness levels, matching the page particles. */
const COLORS = ["#cfdcff", "#cfdcff", "#cfdcff"];
const LEVELS = [0.35, 0.6, 0.95];
/** Height of the logo on the loading screen, in CSS pixels (the mark's drawing is 264 × 271). */
const MARK_H = 150;

/**
 * A short branded opening, shown once per browser session: particles fly in from every side of the screen
 * and gather into the Golicit mark, which then lights up before the curtain lifts.
 * It plays on every page load. Visitors who ask their device for reduced motion skip it: an inline script in the
 * layout adds `no-intro` to <html> before paint.
 */
export function Intro() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (document.documentElement.classList.contains("no-intro")) return;
    const cv = canvas.current;
    const el = root.current;
    if (!cv || !el) return;
    // A second mount (development mode runs effects twice; code reloads remount) must not restart it.
    if (played) {
      el.dataset.js = "1";
      el.dataset.stage = "out";
      return;
    }
    played = true;
    // From here the animation drives the curtain, so it never lifts before the logo has formed.
    el.dataset.js = "1";
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Points on the mark, sampled from an offscreen drawing at its on-screen size.
    const k = MARK_H / 271;
    const mw = Math.ceil(264 * k);
    const off = document.createElement("canvas");
    off.width = mw;
    off.height = MARK_H;
    const o = off.getContext("2d")!;
    o.scale(k, k);
    o.fillStyle = "#fff";
    MARK_PATHS.forEach((d) => o.fill(new Path2D(d)));
    const data = o.getImageData(0, 0, mw, MARK_H).data;
    const step = W < 768 ? 3 : 2.5;
    const ox = W / 2 - mw / 2;
    // The mark sits above the loading bar: the stack is the mark, a 28px gap and the 2px bar, centred.
    const oy = H / 2 - (MARK_H + 30) / 2;
    const targets: number[] = [];
    for (let y = 0; y < MARK_H; y += step)
      for (let x = 0; x < mw; x += step) if (data[(Math.floor(y) * mw + Math.floor(x)) * 4 + 3] > 140) targets.push(ox + x, oy + y);

    // Each particle starts beyond the edge of the screen, in any direction, and curves in to its point.
    const n = targets.length / 2;
    const R = Math.hypot(W, H) * 0.62;
    const ps = Array.from({ length: n }, (_, i) => {
      const a = Math.random() * Math.PI * 2;
      const sx = W / 2 + Math.cos(a) * R * (0.9 + Math.random() * 0.4);
      const sy = H / 2 + Math.sin(a) * R * (0.9 + Math.random() * 0.4);
      const tx = targets[i * 2];
      const ty = targets[i * 2 + 1];
      const bend = (Math.random() - 0.5) * 0.7;
      return {
        sx,
        sy,
        tx,
        ty,
        cx: (sx + tx) / 2 - (ty - sy) * bend,
        cy: (sy + ty) / 2 + (tx - sx) * bend,
        delay: Math.random() * 0.2,
        dur: 0.6 + Math.random() * 0.2,
        size: 0.8 + Math.random() * 1.2,
        c: Math.random() < 0.2 ? 2 : Math.random() < 0.5 ? 1 : 0,
      };
    });

    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const start = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      // Fade the particles once the solid mark has lit up.
      const fade = t < 1.05 ? 1 : Math.max(0, 1 - (t - 1.05) / 0.3);
      for (let c = 0; c < COLORS.length; c++) {
        ctx.fillStyle = COLORS[c];
        ctx.globalAlpha = LEVELS[c] * fade;
        ctx.beginPath();
        for (const p of ps) {
          if (p.c !== c) continue;
          const u = ease(Math.min(1, Math.max(0, (t - p.delay) / p.dur)));
          const v = 1 - u;
          const x = v * v * p.sx + 2 * v * u * p.cx + u * u * p.tx;
          const y = v * v * p.sy + 2 * v * u * p.cy + u * u * p.ty;
          ctx.moveTo(x + p.size, y);
          ctx.arc(x, y, p.size, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      el.style.setProperty("--p", Math.min(1, t / 1.4).toFixed(3));
      if (t >= 0.85 && el.dataset.stage !== "lit" && el.dataset.stage !== "out") el.dataset.stage = "lit";
      if (t >= 1.4) el.dataset.stage = "out";
      if (t < 1.6) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    // The animation is short and stops by itself; it is not cancelled, so a remount cannot cut it off midway.
  }, []);

  return (
    <div ref={root} className="intro" aria-hidden>
      <canvas ref={canvas} className="intro-canvas" />
      <div className="intro-inner">
        <Logo markOnly className="intro-mark w-auto" />
        <span className="intro-bar">
          <span />
        </span>
      </div>
    </div>
  );
}

export const introScript = `try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("no-intro")}catch(e){}`;
