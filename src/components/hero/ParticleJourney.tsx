"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MARK_PATHS } from "../brand/paths";
import { PRODUCT_SWITCH } from "../sections/ProductLaunch";

/** One soft blue-white, drawn at three brightness levels. */
const TINT = "#cfdcff";
const LEVELS = [0.28, 0.5, 0.85];

type Shape = "GOLICIT" | "screen" | "Let's build" | "mark" | "ring" | "devices" | "skyline" | "</>" | "check" | "envelope";

/**
 * Where each section's symbol forms. `anchor` is the element it travels with (the pinned stage for pinned
 * sections). `x` is the horizontal band across the screen and `y` the band down from the anchor's top, both
 * as fractions of the screen. `alpha` keeps particles quieter behind content than in the hero.
 */
type Stop = { id: string; anchor: string; shape: Shape; x: [number, number]; y: [number, number]; alpha: number };

const STOPS: Stop[] = [
  { id: "home", anchor: "#home", shape: "mark", x: [0.56, 0.94], y: [0.18, 0.82], alpha: 0.9 },
  { id: "about", anchor: "#about", shape: "mark", x: [0.74, 0.96], y: [0.04, 0.36], alpha: 0.6 },
  { id: "solutions", anchor: ".svc-stage", shape: "ring", x: [0.47, 0.99], y: [0.12, 0.98], alpha: 0.4 },
  { id: "products", anchor: "#products", shape: "devices", x: [0.66, 0.97], y: [0.04, 0.34], alpha: 0.6 },
  { id: "work", anchor: "#work", shape: "skyline", x: [0.68, 0.97], y: [0.04, 0.34], alpha: 0.6 },
  { id: "technology", anchor: "#technology", shape: "</>", x: [0.66, 0.97], y: [0.06, 0.36], alpha: 0.6 },
  { id: "process", anchor: ".agile-stage", shape: "ring", x: [0.28, 0.72], y: [0.2, 0.98], alpha: 0.35 },
  { id: "why", anchor: "#why", shape: "check", x: [0.7, 0.96], y: [0.04, 0.34], alpha: 0.6 },
  { id: "contact", anchor: "#contact", shape: "envelope", x: [0.6, 0.94], y: [0.01, 0.2], alpha: 0.45 },
];
/** The agile ring runs from 100° round to -235° (SVG angles); its particles flow along it. */
const RING_FROM = (-235 * Math.PI) / 180;
const RING_TO = (100 * Math.PI) / 180;
/** Sections other than the hero keep a calm background and form no symbol. */
const QUIET = 0.38;

/** Draws a shape filling a w×h box, for sampling into points. */
function drawShape(o: CanvasRenderingContext2D, shape: Shape, w: number, h: number) {
  o.fillStyle = "#fff";
  o.strokeStyle = "#fff";
  o.lineJoin = "round";
  o.lineCap = "round";
  const s = Math.min(w, h);
  const cx = w / 2;
  const cy = h / 2;
  const line = (lw: number) => (o.lineWidth = Math.max(3, lw));
  switch (shape) {
    case "screen": {
      const bw = w * 0.9;
      const bh = Math.min(h * 0.85, bw * 0.62);
      const x = (w - bw) / 2;
      const y = (h - bh) / 2;
      line(bw * 0.012);
      o.beginPath();
      o.roundRect(x, y, bw, bh, bw * 0.03);
      o.moveTo(x, y + bh * 0.12);
      o.lineTo(x + bw, y + bh * 0.12);
      o.moveTo(x + bw * 0.24, y + bh * 0.12);
      o.lineTo(x + bw * 0.24, y + bh);
      for (let k = 0; k < 4; k++) {
        o.moveTo(x + bw * 0.04, y + bh * (0.24 + k * 0.1));
        o.lineTo(x + bw * 0.19, y + bh * (0.24 + k * 0.1));
        o.moveTo(x + bw * 0.3, y + bh * (0.62 + k * 0.09));
        o.lineTo(x + bw * 0.94, y + bh * (0.62 + k * 0.09));
      }
      o.stroke();
      [0.35, 0.6, 0.45, 0.8, 0.55, 0.95].forEach((b, k) => o.fillRect(x + bw * (0.32 + k * 0.1), y + bh * (0.54 - b * 0.32), bw * 0.05, bh * b * 0.32));
      return;
    }
    case "mark": {
      const k = (s * 0.9) / 271;
      o.save();
      o.translate(cx - 132 * k, cy - 135 * k);
      o.scale(k, k);
      MARK_PATHS.forEach((d) => o.fill(new Path2D(d)));
      o.restore();
      return;
    }
    case "ring": {
      const r = s * 0.42;
      line(s * 0.035);
      for (let k = 0; k < 6; k++) {
        const a0 = (k / 6) * Math.PI * 2 + 0.12;
        const a1 = a0 + (Math.PI * 2) / 6 - 0.24;
        o.beginPath();
        o.arc(cx, cy, r, a0, a1);
        o.stroke();
        const ax = cx + r * Math.cos(a1);
        const ay = cy + r * Math.sin(a1);
        const t = a1 + Math.PI / 2;
        o.beginPath();
        o.moveTo(ax - Math.cos(t - 0.6) * s * 0.06, ay - Math.sin(t - 0.6) * s * 0.06);
        o.lineTo(ax, ay);
        o.lineTo(ax - Math.cos(t + 0.6) * s * 0.06, ay - Math.sin(t + 0.6) * s * 0.06);
        o.stroke();
      }
      return;
    }
    case "devices": {
      line(s * 0.03);
      const lw = w * 0.62;
      const lh = lw * 0.6;
      const lx = w * 0.06;
      const ly = cy - lh * 0.55;
      o.beginPath();
      o.roundRect(lx, ly, lw, lh, lw * 0.04);
      o.moveTo(lx - lw * 0.08, ly + lh + lw * 0.05);
      o.lineTo(lx + lw * 1.08, ly + lh + lw * 0.05);
      o.lineTo(lx + lw, ly + lh);
      o.lineTo(lx, ly + lh);
      o.closePath();
      const pw = w * 0.2;
      const ph = pw * 1.9;
      o.roundRect(w * 0.74, cy - ph * 0.45, pw, ph, pw * 0.18);
      o.stroke();
      return;
    }
    case "skyline": {
      line(s * 0.03);
      const base = h * 0.88;
      const blocks: [number, number, number][] = [
        [0.06, 0.18, 0.45],
        [0.27, 0.22, 0.78],
        [0.52, 0.18, 0.58],
        [0.74, 0.2, 0.36],
      ];
      o.beginPath();
      o.moveTo(w * 0.02, base);
      o.lineTo(w * 0.98, base);
      blocks.forEach(([x, bw, bh]) => o.rect(w * x, base - h * bh, w * bw, h * bh));
      o.stroke();
      blocks.forEach(([x, bw, bh]) => {
        for (let yy = base - h * bh + h * 0.08; yy < base - h * 0.06; yy += h * 0.11)
          for (let xx = w * x + w * 0.04; xx < w * (x + bw) - w * 0.02; xx += w * 0.06) o.fillRect(xx, yy, s * 0.03, s * 0.03);
      });
      return;
    }
    case "check": {
      line(s * 0.04);
      o.beginPath();
      o.arc(cx, cy, s * 0.4, 0, Math.PI * 2);
      o.moveTo(cx - s * 0.2, cy);
      o.lineTo(cx - s * 0.05, cy + s * 0.15);
      o.lineTo(cx + s * 0.22, cy - s * 0.14);
      o.stroke();
      return;
    }
    case "envelope": {
      line(s * 0.035);
      const ew = w * 0.8;
      const eh = Math.min(h * 0.8, ew * 0.62);
      const x = (w - ew) / 2;
      const y = (h - eh) / 2;
      o.beginPath();
      o.roundRect(x, y, ew, eh, ew * 0.03);
      o.moveTo(x, y);
      o.lineTo(cx, y + eh * 0.55);
      o.lineTo(x + ew, y);
      o.stroke();
      return;
    }
    default: {
      let fs = h * 0.42;
      o.font = `800 ${fs}px Bricolage Grotesque, Geist, sans-serif`;
      const m = o.measureText(shape).width;
      if (m > w * 0.94) fs *= (w * 0.94) / m;
      o.font = `800 ${fs}px Bricolage Grotesque, Geist, sans-serif`;
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillText(shape, cx, cy);
    }
  }
}

/**
 * One calm field of particles behind the whole home page, in a single soft blue-white. They drift slowly and
 * part gently around the pointer. In the hero they gather into the Golicit logo; further down they stay a quiet
 * background so the content leads.
 */
export function ParticleJourney() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(document.body), []);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.innerWidth < 768;
    const N = small ? 700 : 1600;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const vx = new Float32Array(N);
    const vy = new Float32Array(N);
    const rx = new Float32Array(N); // target x in screen space
    const ry = new Float32Array(N); // target y relative to the anchor's top
    const hasT = new Uint8Array(N); // 0 drifting, 1 part of a flat shape, 2 part of the services globe
    // Each globe particle's point on a unit sphere.
    const gx = new Float32Array(N);
    const gy = new Float32Array(N);
    const gz = new Float32Array(N);
    let globeEl: Element | null = null;
    let ringEl: Element | null = null;
    let devEl: Element | null = null;
    let outlineTimer = 0;
    // The particles that make up the hero logo; the same particles later form the services globe.
    let logo: number[] = [];
    let spin = 0;
    const col = new Uint8Array(N);
    const size = new Float32Array(N);
    let W = 0;
    let H = 0;
    const resize = () => {
      // The canvas's own size, which leaves out the scrollbar, so particles line up with the page exactly.
      W = cv.clientWidth || document.documentElement.clientWidth;
      H = cv.clientHeight || window.innerHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    for (let i = 0; i < N; i++) {
      px[i] = Math.random() * W;
      py[i] = Math.random() * H;
      col[i] = Math.random() < 0.15 ? 2 : Math.random() < 0.5 ? 1 : 0;
      size[i] = 0.5 + Math.random() * 0.8;
    }

    /** The band a stop's symbol occupies; phones use a band near the top of the section. */
    const band = (st: Stop) => {
      if (small) return st.id === "home" ? { x: W * 0.06, y: H * 0.1, w: W * 0.88, h: H * 0.3 } : { x: W * 0.55, y: H * 0.02, w: W * 0.4, h: H * 0.16 };
      return { x: W * st.x[0], y: H * st.y[0], w: W * (st.x[1] - st.x[0]), h: H * (st.y[1] - st.y[0]) };
    };

    let current = -1;
    let anchorEl: Element | null = null;
    let bandTop = 0;
    let alpha = 1;
    let alphaGoal = 1;

    const form = (st: Stop, shape: Shape) => {
      const b = band(st);
      bandTop = b.y;
      const oc = document.createElement("canvas");
      oc.width = Math.max(1, Math.round(b.w));
      oc.height = Math.max(1, Math.round(b.h));
      const o = oc.getContext("2d")!;
      drawShape(o, shape, oc.width, oc.height);
      const data = o.getImageData(0, 0, oc.width, oc.height).data;
      const step = st.id === "home" ? (small ? 4 : 5) : small ? 3 : 4;
      const pts: number[] = [];
      for (let y = 0; y < oc.height; y += step)
        for (let x = 0; x < oc.width; x += step) if (data[(y * oc.width + x) * 4 + 3] > 128) pts.push(b.x + x, y);
      hasT.fill(0);
      if (shape === "mark") logo = [];
      const count = pts.length / 2;
      const use = Math.min(Math.floor(N * 0.75), count);
      const order = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - 0.5);
      for (let k = 0; k < use; k++) {
        const i = order[k];
        const j = Math.floor((k / use) * count) * 2;
        if (shape === "mark") logo.push(i);
        rx[i] = pts[j] + (Math.random() - 0.5) * 2;
        ry[i] = pts[j + 1] + (Math.random() - 0.5) * 2;
        hasT[i] = 1;
      }
    };

    /** The section in view: the last one whose top has passed 45% of the screen. */
    const active = () => {
      const line = H * 0.45;
      let found = 0;
      STOPS.forEach((st, i) => {
        const el = document.getElementById(st.id);
        if (el && el.getBoundingClientRect().top <= line) found = i;
      });
      return found;
    };
    /** Spreads the logo's particles evenly along the edges of the laptop screen, its base and the phone. */
    const outline = () => {
      if (!devEl) return;
      const box = devEl.getBoundingClientRect();
      const rects = [".laptop-screen", ".laptop-base", ".phone"]
        .map((q) => devEl!.querySelector(q)?.getBoundingClientRect())
        .filter((r): r is DOMRect => !!r && r.width > 0)
        .map((r) => ({ x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }));
      const total = rects.reduce((sum, r) => sum + 2 * (r.w + r.h), 0);
      const members = logo.length ? logo : Array.from({ length: N }, (_, j) => j).slice(0, Math.floor(N * 0.75));
      if (!total || !members.length) return;
      const gap = total / members.length;
      members.forEach((i, k) => {
        let d = k * gap;
        for (const r of rects) {
          const per = 2 * (r.w + r.h);
          if (d > per) {
            d -= per;
            continue;
          }
          if (d < r.w) (gx[i] = r.x + d), (gy[i] = r.y);
          else if (d < r.w + r.h) (gx[i] = r.x + r.w), (gy[i] = r.y + d - r.w);
          else if (d < 2 * r.w + r.h) (gx[i] = r.x + r.w - (d - r.w - r.h)), (gy[i] = r.y + r.h);
          else (gx[i] = r.x), (gy[i] = r.y + r.h - (d - 2 * r.w - r.h));
          break;
        }
        hasT[i] = 4;
      });
    };
    /** When the product changes, the outline swirls while the screens swap, then settles on the new devices. */
    const onSwitch = () => {
      if (!devEl || STOPS[current]?.id !== "products") return;
      const b = devEl.getBoundingClientRect();
      const cx = b.left + b.width / 2;
      const cy = b.top + b.height / 2;
      for (let i = 0; i < N; i++) {
        if (hasT[i] !== 4) continue;
        const dx = px[i] - cx;
        const dy = py[i] - cy;
        const d = Math.hypot(dx, dy) || 1;
        vx[i] += (-dy / d) * 7 + (dx / d) * 2;
        vy[i] += (dx / d) * 7 + (dy / d) * 2;
      }
      clearTimeout(outlineTimer);
      outlineTimer = window.setTimeout(outline, 560);
    };
    let pending = 0;
    const enter = (i: number) => {
      current = i;
      const st = STOPS[i];
      anchorEl = document.querySelector(st.anchor);
      alphaGoal = st.id === "home" ? st.alpha : st.id === "solutions" || st.id === "process" || st.id === "products" ? 0.75 : QUIET;
      hasT.fill(0);
      clearTimeout(pending);
      // The hero gathers into the Golicit logo; the services section into a revolving globe at its centre.
      if (st.id === "home") pending = window.setTimeout(() => form(st, "mark"), still ? 0 : 300);
      // The products: the same particles outline the laptop and the phone.
      if (st.id === "products") {
        devEl = document.querySelector(".pshow-devices");
        if (devEl) outline();
      }
      // The agile cycle: the same particles fill its ring and stream around it in the cycle's direction.
      if (st.id === "process") {
        ringEl = document.querySelector(".agile-figure");
        if (!ringEl) return;
        const members = logo.length ? logo : Array.from({ length: N }, (_, j) => j).sort(() => Math.random() - 0.5).slice(0, Math.floor(N * 0.75));
        members.forEach((i, k) => {
          gx[i] = RING_FROM + ((k * 0.6180339887) % 1) * (RING_TO - RING_FROM); // angle
          gy[i] = Math.sqrt(Math.random()); // radius share, even over the area
          gz[i] = 0.35 + Math.random() * 0.65; // speed
          hasT[i] = 3;
        });
      }
      if (st.id === "solutions") {
        globeEl = document.querySelector(".svc-globe");
        if (!globeEl) return;
        // The logo breaks apart and its particles travel here to become the globe. (If the page was opened
        // below the hero and the logo never formed, a similar number of particles is used instead.)
        const members = logo.length ? logo : Array.from({ length: N }, (_, j) => j).sort(() => Math.random() - 0.5).slice(0, Math.floor(N * 0.75));
        const G = members.length;
        const golden = Math.PI * (3 - Math.sqrt(5));
        for (let k = 0; k < G; k++) {
          const i = members[k];
          const yy = 1 - (k / (G - 1)) * 2;
          const rr = Math.sqrt(1 - yy * yy);
          gx[i] = Math.cos(golden * k) * rr;
          gy[i] = yy;
          gz[i] = Math.sin(golden * k) * rr;
          hasT[i] = 2;
        }
      }
    };

    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.vx = e.clientX - mouse.x;
      mouse.vy = e.clientY - mouse.y;
      if (Math.abs(mouse.vx) > 200) mouse.vx = mouse.vy = 0;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = TINT;
      for (let c = 0; c < LEVELS.length; c++) {
        ctx.globalAlpha = LEVELS[c] * alpha;
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          if (col[i] !== c || hasT[i] >= 2) continue;
          ctx.moveTo(px[i] + size[i], py[i]);
          ctx.arc(px[i], py[i], size[i], 0, Math.PI * 2);
        }
        ctx.fill();
      }
      // The services globe is drawn brighter, so it reads as the centre piece.
      ctx.globalAlpha = Math.min(1, alpha * 1.25);
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        if (hasT[i] < 2) continue;
        const r = size[i] + 0.35;
        ctx.moveTo(px[i] + r, py[i]);
        ctx.arc(px[i], py[i], r, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    if (still) {
      enter(active());
      draw();
      return;
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener(PRODUCT_SWITCH, onSwitch);
    // While the particles run they draw the services globe, so its drawn lines step aside.
    document.documentElement.classList.add("has-particles");
    const startDelay = document.documentElement.classList.contains("no-intro") ? 900 : 2400;
    let started = false;
    const go = window.setTimeout(() => (started = true), startDelay);

    let raf = 0;
    let last = performance.now();
    let t = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(48, now - last);
      last = now;
      if (document.hidden) return;
      t += dt / 1000;
      const k = dt / 16.7;
      if (started) {
        const a = active();
        if (a !== current) enter(a);
      }
      alpha += (alphaGoal - alpha) * Math.min(1, dt / 400);
      // Symbols travel with their section, but stay on screen while a long section is being read.
      let top = 0;
      if (anchorEl) {
        const r = anchorEl.getBoundingClientRect();
        top = Math.max(r.top, 96 - bandTop);
        top = Math.min(top, r.bottom - bandTop - 40);
      }
      // The services globe: a sphere of particles centred on the globe, slowly turning on a tilted axis.
      let gcx = 0;
      let gcy = 0;
      let gr = 0;
      if (globeEl && STOPS[current]?.id === "solutions") {
        const g = globeEl.getBoundingClientRect();
        gcx = g.left + g.width / 2;
        gcy = g.top + g.height / 2;
        gr = (g.width / 2) * 0.96;
        spin += dt * 0.00032;
      }
      // The agile ring, in the diagram's own units (viewBox 590 × 470, centre 330, 230; radii 118 to 200).
      let rcx = 0;
      let rcy = 0;
      let rs = 0;
      if (ringEl && STOPS[current]?.id === "process") {
        const g = ringEl.getBoundingClientRect();
        rs = g.width / 590;
        rcx = g.left + 330 * rs;
        rcy = g.top + 230 * rs;
      }
      let dlx = 0;
      let dly = 0;
      let onDev = false;
      if (devEl && STOPS[current]?.id === "products") {
        const b = devEl.getBoundingClientRect();
        dlx = b.left;
        dly = b.top;
        onDev = true;
      }
      const cs = Math.cos(spin);
      const sn = Math.sin(spin);
      const ct = Math.cos(0.38);
      const st2 = Math.sin(0.38);
      const R = small ? 70 : 110;
      for (let i = 0; i < N; i++) {
        let x = px[i];
        let y = py[i];
        if (hasT[i] === 4 && onDev) {
          vx[i] += (dlx + gx[i] - x) * 0.02 * k;
          vy[i] += (dly + gy[i] - y) * 0.02 * k;
          vx[i] *= 0.84;
          vy[i] *= 0.84;
        } else if (hasT[i] === 3 && rs > 0) {
          gx[i] -= dt * 0.00018 * gz[i];
          if (gx[i] < RING_FROM) gx[i] += RING_TO - RING_FROM;
          const rad = (122 + gy[i] * 74) * rs;
          vx[i] += (rcx + Math.cos(gx[i]) * rad - x) * 0.02 * k;
          vy[i] += (rcy + Math.sin(gx[i]) * rad - y) * 0.02 * k;
          vx[i] *= 0.82;
          vy[i] *= 0.82;
        } else if (hasT[i] === 2 && gr > 0) {
          const x1 = gx[i] * cs - gz[i] * sn;
          const z1 = gx[i] * sn + gz[i] * cs;
          const y1 = gy[i] * ct - z1 * st2;
          vx[i] += (gcx + x1 * gr - x) * 0.02 * k;
          vy[i] += (gcy + y1 * gr - y) * 0.02 * k;
          vx[i] *= 0.82;
          vy[i] *= 0.82;
        } else if (hasT[i] === 1) {
          vx[i] += (rx[i] - x) * 0.006 * k;
          vy[i] += (ry[i] + top - y) * 0.006 * k;
          vx[i] *= 0.88;
          vy[i] *= 0.88;
        } else {
          // A slow, steady drift up and to the right, like dust in a beam of light.
          const ang = -0.5 + Math.sin(x * 0.002 + t * 0.08) * 0.6 + Math.cos(y * 0.0025 - t * 0.06) * 0.6;
          vx[i] += Math.cos(ang) * 0.006 * k;
          vy[i] += Math.sin(ang) * 0.006 * k;
          vx[i] *= 0.985;
          vy[i] *= 0.985;
        }
        // The pointer gently parts the particles near it.
        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R * R && d2 > 1) {
          const d = Math.sqrt(d2);
          const f = (1 - d / R) * 0.35;
          vx[i] += (dx / d) * f;
          vy[i] += (dy / d) * f;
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
      clearTimeout(go);
      clearTimeout(pending);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      window.removeEventListener(PRODUCT_SWITCH, onSwitch);
      clearTimeout(outlineTimer);
      document.documentElement.classList.remove("has-particles");
    };
  }, [host]);

  if (!host) return null;
  return createPortal(<canvas ref={canvas} className="particle-journey" aria-hidden />, host);
}
