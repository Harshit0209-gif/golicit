"use client";

import { useEffect, useRef } from "react";

/** Particle colours: the site's blue, cyan and violet, plus white sparks. */
const COLORS = ["#5b8cff", "#38d6f5", "#a78bfa", "#7fb2ff", "#ffffff"];
/** Shapes the particles form, in turn: a word, a product screen, a word. */
const SHAPES = ["GOLICIT", "screen", "Let's build"] as const;

/**
 * The hero background: thousands of particles drifting like a fluid. Moving the pointer stirs them; clicking
 * (or tapping) bursts them outwards, and they reform into the Golicit name, a product screen or a phrase,
 * hold for a moment, then dissolve back into the flow. It forms the first shape by itself after a moment.
 */
export function ParticleField() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const section = cv.closest("section") ?? document.body;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    const N = small ? 1600 : 4200;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const vx = new Float32Array(N);
    const vy = new Float32Array(N);
    const tx = new Float32Array(N);
    const ty = new Float32Array(N);
    const hasT = new Uint8Array(N);
    const col = new Uint8Array(N);
    const size = new Float32Array(N);
    let W = 0;
    let H = 0;

    const resize = () => {
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    for (let i = 0; i < N; i++) {
      px[i] = Math.random() * W;
      py[i] = Math.random() * H;
      col[i] = Math.random() < 0.06 ? 4 : Math.floor(Math.random() * 4);
      size[i] = 0.6 + Math.random() * 1.5;
    }

    /** The area shapes form in: the right side on wide screens, the top on phones (clear of the text). */
    const region = () =>
      W >= 1024 ? { x: W * 0.52, y: H * 0.16, w: W * 0.43, h: H * 0.68 } : { x: W * 0.06, y: H * 0.1, w: W * 0.88, h: H * 0.3 };

    /** Points on a shape, sampled from an offscreen drawing. */
    const sample = (shape: (typeof SHAPES)[number]) => {
      const r = region();
      const oc = document.createElement("canvas");
      oc.width = Math.max(1, Math.round(r.w));
      oc.height = Math.max(1, Math.round(r.h));
      const o = oc.getContext("2d")!;
      o.fillStyle = "#fff";
      o.strokeStyle = "#fff";
      if (shape === "screen") {
        const w = r.w * 0.9;
        const h = Math.min(r.h * 0.85, w * 0.62);
        const x = (r.w - w) / 2;
        const y = (r.h - h) / 2;
        o.lineWidth = Math.max(3, w * 0.012);
        o.beginPath();
        o.roundRect(x, y, w, h, w * 0.03);
        o.stroke();
        o.beginPath();
        o.moveTo(x, y + h * 0.12);
        o.lineTo(x + w, y + h * 0.12);
        o.moveTo(x + w * 0.24, y + h * 0.12);
        o.lineTo(x + w * 0.24, y + h);
        for (let k = 0; k < 4; k++) {
          o.moveTo(x + w * 0.04, y + h * (0.24 + k * 0.1));
          o.lineTo(x + w * 0.19, y + h * (0.24 + k * 0.1));
          o.moveTo(x + w * 0.3, y + h * (0.62 + k * 0.09));
          o.lineTo(x + w * 0.94, y + h * (0.62 + k * 0.09));
        }
        o.stroke();
        for (let k = 0; k < 3; k++) {
          o.beginPath();
          o.arc(x + w * (0.035 + k * 0.03), y + h * 0.06, w * 0.008, 0, Math.PI * 2);
          o.fill();
        }
        const bars = [0.35, 0.6, 0.45, 0.8, 0.55, 0.95];
        bars.forEach((b, k) => o.fillRect(x + w * (0.32 + k * 0.1), y + h * (0.54 - b * 0.32), w * 0.05, h * b * 0.32));
      } else {
        let fs = r.h * 0.42;
        o.font = `800 ${fs}px Bricolage Grotesque, Geist, sans-serif`;
        const m = o.measureText(shape).width;
        if (m > r.w * 0.94) fs *= (r.w * 0.94) / m;
        o.font = `800 ${fs}px Bricolage Grotesque, Geist, sans-serif`;
        o.textAlign = "center";
        o.textBaseline = "middle";
        o.fillText(shape, r.w / 2, r.h / 2);
      }
      const data = o.getImageData(0, 0, oc.width, oc.height).data;
      const step = small ? 4 : 5;
      const found: number[] = [];
      for (let y = 0; y < oc.height; y += step)
        for (let x = 0; x < oc.width; x += step) if (data[(y * oc.width + x) * 4 + 3] > 128) found.push(r.x + x, r.y + y);
      return found;
    };

    let formed = 0;
    let shapeIndex = 0;
    const form = () => {
      const pts = sample(SHAPES[shapeIndex % SHAPES.length]);
      shapeIndex++;
      hasT.fill(0);
      const count = pts.length / 2;
      const order = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - 0.5);
      for (let k = 0; k < Math.min(N, count); k++) {
        const i = order[k];
        const j = Math.floor((k / Math.min(N, count)) * count) * 2;
        tx[i] = pts[j] + (Math.random() - 0.5) * 2;
        ty[i] = pts[j + 1] + (Math.random() - 0.5) * 2;
        hasT[i] = 1;
      }
      formed = 3600;
    };
    const burst = (cx: number, cy: number) => {
      for (let i = 0; i < N; i++) {
        const dx = px[i] - cx;
        const dy = py[i] - cy;
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.max(0, 1 - d / 520) * 14;
        vx[i] += (dx / d) * k;
        vy[i] += (dy / d) * k;
      }
    };

    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, on: false };
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (mouse.on) {
        mouse.vx = x - mouse.x;
        mouse.vy = y - mouse.y;
      }
      mouse.x = x;
      mouse.y = y;
      mouse.on = y >= 0 && y <= r.height;
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a, button, input, textarea, select")) return;
      const r = cv.getBoundingClientRect();
      burst(e.clientX - r.left, e.clientY - r.top);
      setTimeout(form, 260);
    };

    const draw = () => {
      ctx.fillStyle = "#03041a";
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (let c = 0; c < COLORS.length; c++) {
        ctx.fillStyle = COLORS[c];
        ctx.globalAlpha = c === 4 ? 0.9 : 0.75;
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          if (col[i] !== c) continue;
          ctx.moveTo(px[i] + size[i], py[i]);
          ctx.arc(px[i], py[i], size[i], 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    if (still) {
      draw();
      return;
    }

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);
    window.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerdown", onDown as EventListener);
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    let raf = 0;
    let last = performance.now();
    let t = 0;
    const first = window.setTimeout(form, document.documentElement.classList.contains("no-intro") ? 1400 : 3200);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(48, now - last);
      last = now;
      if (!visible || document.hidden) return;
      t += dt / 1000;
      const k = dt / 16.7;
      if (formed > 0) {
        formed -= dt;
        if (formed <= 0) hasT.fill(0);
      }
      const R = small ? 90 : 150;
      for (let i = 0; i < N; i++) {
        let x = px[i];
        let y = py[i];
        if (hasT[i]) {
          vx[i] += (tx[i] - x) * 0.018 * k;
          vy[i] += (ty[i] - y) * 0.018 * k;
          vx[i] *= 0.86;
          vy[i] *= 0.86;
        } else {
          // A slowly changing flow field gives the fluid drift.
          const a = Math.sin(x * 0.0035 + t * 0.35) * 2.1 + Math.cos(y * 0.0042 - t * 0.27) * 2.1;
          vx[i] += Math.cos(a) * 0.05 * k;
          vy[i] += Math.sin(a) * 0.05 * k;
          vx[i] *= 0.965;
          vy[i] *= 0.965;
        }
        // The pointer stirs nearby particles along its movement, with a little swirl.
        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
          const f = 1 - Math.sqrt(d2) / R;
          vx[i] += (mouse.vx * 0.09 - dy * 0.004) * f;
          vy[i] += (mouse.vy * 0.09 + dx * 0.004) * f;
        }
        x += vx[i] * k;
        y += vy[i] * k;
        if (!hasT[i]) {
          if (x < -10) x += W + 20;
          else if (x > W + 10) x -= W + 20;
          if (y < -10) y += H + 20;
          else if (y > H + 10) y -= H + 20;
        }
        px[i] = x;
        py[i] = y;
      }
      mouse.vx *= 0.85;
      mouse.vy *= 0.85;
      draw();
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(first);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerdown", onDown as EventListener);
    };
  }, []);

  return <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />;
}
