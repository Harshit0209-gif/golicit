import type * as Three from "three";
import { CARDS, HEAD, IDEAS, REF, rng } from "./geometry";
import type { NeuralHead } from "./neuralHead";

type T = typeof Three;
type P = [number, number];

export type SceneOptions = { lite: boolean; still: boolean };

const BLUE: [number, number, number] = [0.36, 0.52, 1.0];
const VIOLET: [number, number, number] = [0.62, 0.45, 1.0];
const CYAN: [number, number, number] = [0.42, 0.88, 1.0];
const WHITE: [number, number, number] = [0.95, 0.96, 1.0];
const mix = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const POINT_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPx;
  uniform float uReveal;
  uniform float uDrift;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uRadius;
  uniform float uPush;
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  attribute float aAlpha;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float s = aSeed * 6.2831;
    p += vec3(sin(uTime * 0.7 + s), cos(uTime * 0.55 + s * 1.3), 0.0) * uDrift;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    // The cursor lights the particles around it (world space is screen pixels).
    vec2 d = wp.xy - uMouse;
    float dist = length(d);
    float f = uHover * (1.0 - smoothstep(0.0, uRadius, dist));
    f = f * (2.0 - f);
    wp.xy += (dist > 0.001 ? d / dist : vec2(0.0)) * f * uPush;
    gl_Position = projectionMatrix * viewMatrix * wp;
    float twinkle = 0.78 + 0.22 * sin(uTime * 1.8 + s * 3.0);
    vAlpha = aAlpha * twinkle * uReveal * (1.0 + f * 2.6);
    vColor = mix(aColor, vec3(0.78, 0.92, 1.0), f * 0.55);
    gl_PointSize = aSize * uPx * (1.0 + f * 0.9);
  }
`;

const POINT_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float a = smoothstep(0.5, 0.05, r);
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

/** One curve of light. Its points are recomputed whenever the layout changes. */
type StreamKind = "label" | "background" | "dotted" | "out";
type Stream = {
  kind: StreamKind;
  lut: Float32Array; // world positions, SAMPLES x 3
  line: Three.Line;
  lineMaterial: Three.LineBasicMaterial;
  halo: Three.Points;
  haloAlpha: Float32Array;
  color: number[];
  active: boolean;
};

const SAMPLES = 220;

const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** Brightness along a stream (t from its start to its end). */
const taper = (kind: StreamKind, t: number) => {
  const intoBrain = 0.16 + 0.84 * smooth((1 - t) / 0.16);
  if (kind === "label") return intoBrain;
  if (kind === "background") return smooth(t / 0.2) * intoBrain;
  if (kind === "out") return 0.16 + 0.84 * smooth(t / 0.14);
  return 1;
};

/**
 * Builds and runs the hero scene: the neural head in the centre, idea streams flowing in from the left
 * and deliverable streams flowing out to the right. Call `layout` with the canvas size to place it.
 */
export function createIdeaFlow(THREE: T, canvas: HTMLCanvasElement, head: NeuralHead, opts: SceneOptions) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  const dpr = Math.min(window.devicePixelRatio, opts.lite ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000);
  camera.position.z = 1000;

  // The head lives in the SVG's own coordinates (y down), placed and scaled by `layout`.
  const headGroup = new THREE.Group();
  // Everything else is in screen pixels, stored as (x, -y).
  const pxGroup = new THREE.Group();
  scene.add(pxGroup, headGroup);

  const disposables: { dispose(): void }[] = [];
  const rand = rng(11);
  const color = new THREE.Color();
  const pointMaterials: Three.ShaderMaterial[] = [];
  const cursor = {
    uMouse: { value: new THREE.Vector2(-1e5, 1e5) },
    uHover: { value: 0 },
    uRadius: { value: 140 },
    uPush: { value: 7 },
  };

  const pointMaterial = (drift: number) => {
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPx: { value: dpr }, uReveal: { value: 0 }, uDrift: { value: drift }, ...cursor },
      vertexShader: POINT_VERT,
      fragmentShader: POINT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    pointMaterials.push(m);
    disposables.push(m);
    return m;
  };

  const pointsGeometry = (count: number, pos?: Float32Array | number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos instanceof Float32Array ? pos : pos ? new Float32Array(pos) : new Float32Array(count * 3), 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(new Float32Array(count), 1));
    g.setAttribute("aSeed", new THREE.BufferAttribute(new Float32Array(count).map(() => rand()), 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aAlpha", new THREE.BufferAttribute(new Float32Array(count), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    disposables.push(g);
    return g;
  };
  const attr = (g: Three.BufferGeometry, name: string) => g.getAttribute(name) as Three.BufferAttribute;

  /* ---------- The head ---------- */
  // 1. The drawing's own particles. 2. A dense fill of the whole silhouette, worked out from where those
  // particles are, so the head reads as a solid bust like the artwork. 3. A bright fill of the brain.
  const headMaterial = pointMaterial(1.0);
  const isEye = (x: number, y: number) => x > 500 && x < 566 && y > 352 && y < 392; // the drawing's closed-eye stroke
  {
    const pos: number[] = [];
    const size: number[] = [];
    const rgb: number[] = [];
    const alpha: number[] = [];
    const push = (x: number, y: number, sz: number, c: number[], a: number) => {
      pos.push(x, y, 0);
      size.push(sz);
      rgb.push(c[0], c[1], c[2]);
      alpha.push(a);
    };
    const fadeAt = (x: number, y: number) => Math.min(1, Math.max(0, x / 120)) * Math.min(1, Math.max(0.4, (900 - y) / 240));

    // Occupancy grid of the drawing's particles.
    const CELL = 8;
    const GW = Math.ceil(700 / CELL);
    const GH = Math.ceil(840 / CELL);
    const grid = new Float32Array(GW * GH);
    head.layers.forEach((layer, li) => {
      color.set(layer.color);
      const keep = opts.lite && li < 3 ? 2 : 1;
      for (let k = 0; k < layer.pts.length; k += 2) {
        const sx = layer.pts[k];
        const sy = layer.pts[k + 1];
        const gx = Math.floor(sx / CELL);
        const gy = Math.floor(sy / CELL);
        if (gx >= 0 && gy >= 0 && gx < GW && gy < GH) grid[gy * GW + gx]++;
        if (li >= 3 && isEye(sx, sy)) continue;
        if ((k / 2) % keep) continue;
        const fade = fadeAt(sx, sy);
        if (fade <= 0.02) continue;
        const bright = li >= 3 ? 1.25 : 1;
        push(sx, sy, (layer.width * 1.3 + rand() * 0.5) * bright, [color.r, color.g, color.b], Math.min(1, layer.opacity * fade * bright));
      }
    });

    // Smooth the grid, then treat every cell with enough nearby particles as inside the head.
    const blur = (src: Float32Array, dx: number, dy: number, r: number) => {
      const out = new Float32Array(src.length);
      for (let y = 0; y < GH; y++)
        for (let x = 0; x < GW; x++) {
          let sum = 0;
          let n = 0;
          for (let o = -r; o <= r; o++) {
            const xx = x + o * dx;
            const yy = y + o * dy;
            if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) continue;
            sum += src[yy * GW + xx];
            n++;
          }
          out[y * GW + x] = sum / n;
        }
      return out;
    };
    const dens = blur(blur(grid, 1, 0, 2), 0, 1, 2);
    const INSIDE = 0.8;
    const raw = (gx: number, gy: number) => (gx >= 0 && gy >= 0 && gx < GW && gy < GH ? grid[gy * GW + gx] : 0);
    const inside = (gx: number, gy: number) => {
      if (gx < 0 || gy < 0 || gx >= GW || gy >= GH || dens[gy * GW + gx] < INSIDE) return false;
      // Only where the drawing itself has particles close by.
      return raw(gx, gy) + raw(gx - 1, gy) + raw(gx + 1, gy) + raw(gx, gy - 1) + raw(gx, gy + 1) > 0;
    };
    const cells: number[] = [];
    const edge: number[] = [];
    for (let gy = 0; gy < GH; gy++)
      for (let gx = 0; gx < GW; gx++) {
        if (!inside(gx, gy)) continue;
        cells.push(gy * GW + gx);
        // Near the silhouette if any cell within two steps is outside.
        let near = false;
        for (let oy = -1; oy <= 1 && !near; oy++) for (let ox = -1; ox <= 1 && !near; ox++) if (!inside(gx + ox, gy + oy)) near = true;
        if (near && raw(gx, gy) > 0) edge.push(gy * GW + gx);
      }

    const fillBody = opts.lite ? 3800 : 11000;
    for (let n = 0; n < fillBody && cells.length; n++) {
      const c = cells[Math.floor(rand() * cells.length)];
      const x = (c % GW) * CELL + rand() * CELL;
      const y = Math.floor(c / GW) * CELL + rand() * CELL;
      const fade = fadeAt(x, y);
      if (fade <= 0.02) continue;
      const t = Math.min(1, Math.max(0, (y - 300) / 520)); // deeper violet towards the shoulders
      const base = mix([0.22, 0.38, 1.0], [0.45, 0.32, 0.95], t);
      push(x, y, 1.0 + rand() * 1.4, base, (0.38 + rand() * 0.36) * fade);
    }
    // The bright rim along the profile.
    const fillEdge = opts.lite ? 1200 : 3000;
    for (let n = 0; n < fillEdge && edge.length; n++) {
      const c = edge[Math.floor(rand() * edge.length)];
      const x = (c % GW) * CELL + rand() * CELL;
      const y = Math.floor(c / GW) * CELL + rand() * CELL;
      const fade = fadeAt(x, y);
      if (fade <= 0.02) continue;
      // The face (right-hand side) catches the most light, as in the artwork.
      const face = Math.min(1, Math.max(0, (x - 430) / 160));
      push(x, y, 1.3 + rand() * 1.3, mix([0.32, 0.52, 1.0], [0.55, 0.9, 1.0], face), (0.4 + face * 0.6) * fade);
    }

    // The brain, filled with bright blue particles.
    const outline = head.outline[0];
    if (outline && outline.length > 6) {
      let x0 = Infinity;
      let x1 = -Infinity;
      let y0 = Infinity;
      let y1 = -Infinity;
      for (let k = 0; k < outline.length; k += 2) {
        x0 = Math.min(x0, outline[k]);
        x1 = Math.max(x1, outline[k]);
        y0 = Math.min(y0, outline[k + 1]);
        y1 = Math.max(y1, outline[k + 1]);
      }
      const inBrain = (x: number, y: number) => {
        let hit = false;
        for (let i = 0, j = outline.length - 2; i < outline.length; j = i, i += 2) {
          const xi = outline[i];
          const yi = outline[i + 1];
          const xj = outline[j];
          const yj = outline[j + 1];
          if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
        }
        return hit;
      };
      const brainFill = opts.lite ? 2200 : 6500;
      for (let n = 0, tries = 0; n < brainFill && tries < brainFill * 4; tries++) {
        const x = x0 + rand() * (x1 - x0);
        const y = y0 + rand() * (y1 - y0);
        if (!inBrain(x, y)) continue;
        n++;
        push(x, y, 1.2 + rand() * 1.6, mix([0.25, 0.52, 1.0], [0.45, 0.85, 1.0], rand() * 0.7), 0.45 + rand() * 0.4);
      }
    }

    const g = pointsGeometry(pos.length / 3, pos);
    (attr(g, "aSize").array as Float32Array).set(size);
    (attr(g, "aColor").array as Float32Array).set(rgb);
    (attr(g, "aAlpha").array as Float32Array).set(alpha);
    headGroup.add(new THREE.Points(g, headMaterial));
  }

  /* ---------- The brain ---------- */
  const lineMaterial = (hex: number) => {
    const m = new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    disposables.push(m);
    return m;
  };
  const svgLines = (lines: Float32Array[], m: Three.LineBasicMaterial) => {
    const seg: number[] = [];
    for (const l of lines) for (let k = 0; k + 3 < l.length; k += 2) seg.push(l[k], l[k + 1], 0, l[k + 2], l[k + 3], 0);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
    disposables.push(g);
    headGroup.add(new THREE.LineSegments(g, m));
  };
  const outlineMaterial = lineMaterial(0x7cc4ff);
  const foldMaterial = lineMaterial(0x4f9dff);
  const networkMaterial = lineMaterial(0x6cc2ff);
  svgLines(head.outline, outlineMaterial);
  svgLines(head.folds, foldMaterial);

  const net = head.network;
  const curveCount = net.length / 6;
  {
    const lines: Float32Array[] = [];
    for (let c = 0; c < curveCount; c++) {
      const [x0, y0, cx, cy, x1, y1] = net.subarray(c * 6, c * 6 + 6);
      const l = new Float32Array(18);
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        const u = 1 - t;
        l[k * 2] = u * u * x0 + 2 * u * t * cx + t * t * x1;
        l[k * 2 + 1] = u * u * y0 + 2 * u * t * cy + t * t * y1;
      }
      lines.push(l);
    }
    svgLines(lines, networkMaterial);
  }

  const brainMaterial = pointMaterial(0.5);
  {
    const n = head.nodes.length / 2;
    const count = n + head.flares.length;
    const g = pointsGeometry(count);
    const p = attr(g, "position").array as Float32Array;
    const s = attr(g, "aSize").array as Float32Array;
    const c = attr(g, "aColor").array as Float32Array;
    const a = attr(g, "aAlpha").array as Float32Array;
    for (let k = 0; k < n; k++) {
      p.set([head.nodes[k * 2], head.nodes[k * 2 + 1], 0], k * 3);
      s[k] = 2.6 + rand() * 2;
      const hue = rand();
      c.set(hue < 0.2 ? [0.95, 0.55, 1.0] : hue < 0.45 ? mix(VIOLET, WHITE, 0.4) : mix(CYAN, WHITE, 0.55), k * 3);
      a[k] = 0.95;
    }
    head.flares.forEach((f, i) => {
      const k = n + i;
      p.set([f.x, f.y, 0], k * 3);
      s[k] = 8 + (f.r / 38) * 6;
      c.set(WHITE, k * 3);
      a[k] = 1;
    });
    headGroup.add(new THREE.Points(g, brainMaterial));
  }

  // Pulses travelling along the brain's network curves (SVG coordinates).
  const pulseCount = curveCount ? (opts.lite ? 30 : 80) : 0;
  const pulseMaterial = pointMaterial(0);
  const pulseGeometry = pointsGeometry(pulseCount);
  const pulsePos = attr(pulseGeometry, "position");
  const pulseAlpha = attr(pulseGeometry, "aAlpha");
  const pulseCurve = new Int32Array(pulseCount);
  const pulseBack = new Uint8Array(pulseCount);
  const pulsePhase = new Float32Array(pulseCount);
  const pulseSpeed = new Float32Array(pulseCount);
  for (let p = 0; p < pulseCount; p++) {
    pulseCurve[p] = Math.floor(rand() * curveCount);
    pulseBack[p] = rand() < 0.5 ? 1 : 0;
    pulsePhase[p] = rand();
    pulseSpeed[p] = 0.7 + rand() * 0.8;
    (attr(pulseGeometry, "aSize").array as Float32Array)[p] = 3 + rand() * 1.5;
    (attr(pulseGeometry, "aColor").array as Float32Array).set(mix(CYAN, WHITE, 0.6), p * 3);
  }
  pulsePos.setUsage(THREE.DynamicDrawUsage);
  pulseAlpha.setUsage(THREE.DynamicDrawUsage);
  headGroup.add(new THREE.Points(pulseGeometry, pulseMaterial));

  // Soft glows: a light behind the brain and one at each synapse flare (screen pixels, placed by layout).
  const glowTexture = (() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 128;
    const ctx = cv.getContext("2d")!;
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.3, "rgba(255,255,255,0.35)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(cv);
    disposables.push(tex);
    return tex;
  })();
  const spriteMaterial = (hex: number) => {
    const m = new THREE.SpriteMaterial({ map: glowTexture, color: hex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    disposables.push(m);
    return m;
  };
  const auraMaterial = spriteMaterial(0x2f5bff);
  const aura = new THREE.Sprite(auraMaterial);
  pxGroup.add(aura);
  const flareMaterials = { cyan: spriteMaterial(0x3ccfff), violet: spriteMaterial(0x8f6bff) };
  const flareSprites = head.flares.map((f) => {
    const s = new THREE.Sprite(f.violet ? flareMaterials.violet : flareMaterials.cyan);
    pxGroup.add(s);
    return s;
  });
  const brainBox = (() => {
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const l of head.outline)
      for (let k = 0; k < l.length; k += 2) {
        x0 = Math.min(x0, l[k]);
        x1 = Math.max(x1, l[k]);
        y0 = Math.min(y0, l[k + 1]);
        y1 = Math.max(y1, l[k + 1]);
      }
    return Number.isFinite(x0) ? { x0, x1, y0, y1 } : { x0: 213, x1: 545, y0: 186, y1: 410 };
  })();

  /* ---------- Streams ---------- */
  const haloMaterial = pointMaterial(0);
  const streams: Stream[] = [];
  const makeStream = (kind: StreamKind, hex: number): Stream => {
    const lut = new Float32Array(SAMPLES * 3);
    const g = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(lut, 3);
    g.setAttribute("position", posAttr);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    disposables.push(g);
    color.set(hex);
    const vc = new Float32Array(SAMPLES * 3);
    for (let k = 0; k < SAMPLES; k++) {
      const b = taper(kind, k / (SAMPLES - 1));
      vc.set([color.r * b, color.g * b, color.b * b], k * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(vc, 3));
    const lm = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    disposables.push(lm);
    const line = new THREE.Line(g, lm);
    line.visible = kind !== "dotted";
    pxGroup.add(line);

    // A soft halo of overlapping points along the curve makes the light look like the artwork's glow.
    const hg = pointsGeometry(SAMPLES);
    hg.setAttribute("position", posAttr);
    const haloAlpha = attr(hg, "aAlpha").array as Float32Array;
    const hs = attr(hg, "aSize").array as Float32Array;
    const hc = attr(hg, "aColor").array as Float32Array;
    color.set(hex);
    for (let k = 0; k < SAMPLES; k++) {
      const dotted = kind === "dotted";
      hs[k] = dotted ? 2.6 + rand() * 1.6 : kind === "out" ? 6 : 5;
      hc.set([color.r, color.g, color.b], k * 3);
      haloAlpha[k] = (dotted ? (k % 7 === 0 ? 0.65 * rand() + 0.2 : 0) : kind === "background" ? 0.045 : 0.075) * taper(kind, k / (SAMPLES - 1));
    }
    const halo = new THREE.Points(hg, haloMaterial);
    pxGroup.add(halo);
    const s: Stream = { kind, lut, line, lineMaterial: lm, halo, haloAlpha, color: [color.r, color.g, color.b], active: true };
    streams.push(s);
    return s;
  };

  const IN_COLORS = [0x4f7dff, 0x8b6bff, 0x3cc8ff, 0x6a5cff, 0x9d7bff];
  const labelStreams = IDEAS.map((_, i) => makeStream("label", IN_COLORS[i]));
  const BG_Y = [110, 178, 236, 292, 350, 420];
  const bgStreams = BG_Y.map((_, i) => makeStream("background", i % 3 === 1 ? 0x8b6bff : i % 3 === 2 ? 0x3cc8ff : 0x4f7dff));
  const dottedStreams = [0, 1, 2].map((i) => makeStream("dotted", i === 1 ? 0x8b6bff : 0x6f8dff));
  const outStreams = CARDS.map(() => makeStream("out", 0x4fb4ff));

  // Small bright dots that sit on the lines, as in the artwork.
  const nodeSpots: { s: Stream; t: number }[] = [
    { s: labelStreams[0], t: 0.2 },
    { s: labelStreams[1], t: 0.42 },
    { s: labelStreams[2], t: 0.43 },
    { s: labelStreams[3], t: 0.36 },
    { s: bgStreams[1], t: 0.2 },
    { s: bgStreams[4], t: 0.3 },
    ...outStreams.flatMap((s, i) => (i === 1 || i === 3 ? [{ s, t: 0.78 }, { s, t: 0.9 }] : [{ s, t: 0.86 }])),
  ];
  const nodeMaterial = pointMaterial(0);
  const nodeGeometry = pointsGeometry(nodeSpots.length);
  nodeSpots.forEach((n, k) => {
    (attr(nodeGeometry, "aSize").array as Float32Array)[k] = 6.5;
    (attr(nodeGeometry, "aColor").array as Float32Array).set(mix(n.s.color, WHITE, 0.45), k * 3);
    (attr(nodeGeometry, "aAlpha").array as Float32Array)[k] = 1;
  });
  pxGroup.add(new THREE.Points(nodeGeometry, nodeMaterial));

  const makePorts = (list: Stream[]) => {
    const g = pointsGeometry(list.length * 2);
    const sz = attr(g, "aSize").array as Float32Array;
    const c = attr(g, "aColor").array as Float32Array;
    const a = attr(g, "aAlpha").array as Float32Array;
    list.forEach((s, i) => {
      sz[i * 2] = 18; // glow
      c.set(s.color, i * 6);
      a[i * 2] = 0.32;
      sz[i * 2 + 1] = 6; // core
      c.set(mix(s.color, WHITE, 0.6), i * 6 + 3);
      a[i * 2 + 1] = 1;
    });
    const m = pointMaterial(0);
    const pts = new THREE.Points(g, m);
    pxGroup.add(pts);
    return { g, m, pts };
  };
  const inPorts = makePorts(labelStreams);
  const outPorts = makePorts(outStreams);
  const placePorts = (ports: ReturnType<typeof makePorts>, list: Stream[], t: number) => {
    const p = attr(ports.g, "position").array as Float32Array;
    list.forEach((s, i) => {
      lutAt(s, t, p, i * 6);
      lutAt(s, t, p, i * 6 + 3);
    });
    attr(ports.g, "position").needsUpdate = true;
  };

  // Travellers: bright particles moving along the lines.
  const travelPlan = streams.flatMap((s) => {
    const n = s.kind === "dotted" ? 0 : s.kind === "out" ? (opts.lite ? 2 : 4) : s.kind === "label" ? (opts.lite ? 2 : 4) : opts.lite ? 1 : 2;
    return Array.from({ length: n }, () => s);
  });
  const travelMaterial = pointMaterial(0);
  const travelGeometry = pointsGeometry(travelPlan.length);
  const travelPos = attr(travelGeometry, "position");
  const travelAlpha = attr(travelGeometry, "aAlpha");
  travelPos.setUsage(THREE.DynamicDrawUsage);
  travelAlpha.setUsage(THREE.DynamicDrawUsage);
  const travelPhase = new Float32Array(travelPlan.length).map(() => rand());
  const travelSpeed = new Float32Array(travelPlan.length).map(() => 0.06 + rand() * 0.06);
  travelPlan.forEach((s, k) => {
    (attr(travelGeometry, "aSize").array as Float32Array)[k] = 3.2 + rand() * 2.2;
    (attr(travelGeometry, "aColor").array as Float32Array).set(mix(s.color, WHITE, 0.55), k * 3);
  });
  pxGroup.add(new THREE.Points(travelGeometry, travelMaterial));

  /* ---------- Space dust ---------- */
  const dustCount = opts.lite ? 160 : 420;
  const dustUV = new Float32Array(dustCount * 2);
  for (let d = 0; d < dustCount; d++) {
    const nearHead = rand() < 0.6;
    dustUV[d * 2] = nearHead ? 0.33 + rand() * 0.34 : rand();
    dustUV[d * 2 + 1] = nearHead ? 0.08 + rand() * 0.7 : rand();
  }
  const dustMaterial = pointMaterial(2.5);
  const dustGeometry = pointsGeometry(dustCount);
  for (let d = 0; d < dustCount; d++) {
    (attr(dustGeometry, "aSize").array as Float32Array)[d] = 1 + rand() * 1.8;
    (attr(dustGeometry, "aColor").array as Float32Array).set(mix(BLUE, VIOLET, rand()), d * 3);
    (attr(dustGeometry, "aAlpha").array as Float32Array)[d] = 0.15 + rand() * 0.45;
  }
  pxGroup.add(new THREE.Points(dustGeometry, dustMaterial));

  /* ---------- Layout ---------- */
  let hs = 1;
  let hx = 0;
  let hy = 0;
  const svgPx = (x: number, y: number): P => [hx + x * hs, hy + y * hs];

  const v3 = ([x, y]: P) => new THREE.Vector3(x, -y, 0);
  /** A smooth S-curve that leaves `a` horizontally and arrives at `b` horizontally. */
  const sweep = (a: P, b: P, lead = 0.45, tail = 0.4) => {
    const dx = b[0] - a[0];
    return new THREE.CubicBezierCurve3(v3(a), v3([a[0] + dx * lead, a[1]]), v3([b[0] - dx * tail, b[1]]), v3(b));
  };
  const writeCurve = (s: Stream, segments: Three.Curve<Three.Vector3>[]) => {
    const path = new THREE.CurvePath<Three.Vector3>();
    segments.forEach((c) => path.add(c));
    path.getSpacedPoints(SAMPLES - 1).forEach((v, k) => s.lut.set([v.x, v.y, 0], k * 3));
    (s.line.geometry.getAttribute("position") as Three.BufferAttribute).needsUpdate = true;
  };

  const lutAt = (s: Stream, t: number, out: Float32Array, o: number) => {
    const f = Math.min(0.9999, Math.max(0, t)) * (SAMPLES - 1);
    const i0 = Math.floor(f);
    const u = f - i0;
    for (let a = 0; a < 3; a++) out[o + a] = s.lut[i0 * 3 + a] + (s.lut[(i0 + 1) * 3 + a] - s.lut[i0 * 3 + a]) * u;
  };

  const inEnds = [...head.inEnds].sort((a, b) => a[1] - b[1]);
  const endFor = (i: number, of: number): P => {
    if (!inEnds.length) return [220, 280 + (i / Math.max(1, of - 1)) * 70];
    return inEnds[Math.round((i * (inEnds.length - 1)) / Math.max(1, of - 1))];
  };
  const outStarts: P[] = (() => {
    const list = [...head.outStarts].sort((a, b) => a[1] - b[1]);
    const pts: P[] = [[538, 286], ...list, [550, 338]];
    return pts.slice(0, CARDS.length);
  })();

  let wide = true;
  let anchors: { pills: P[]; cards: P[] } | null = null;
  let lastW = 1;
  let lastH = 1;
  let lastTextTop = 0;
  const layout = (W: number, H: number, textTop = H * 0.5) => {
    lastW = W;
    lastH = H;
    lastTextTop = textTop;
    renderer.setSize(W, H, false);
    camera.left = 0;
    camera.right = W;
    camera.top = 0;
    camera.bottom = -H;
    camera.updateProjectionMatrix();

    wide = W >= 900 && W / H >= 1.1;
    const sx = W / REF.w;
    const sy = H / REF.h;
    const ref = (x: number, y: number): P => [x * sx, y * sy];

    if (wide) {
      // Same placement as the artwork, with the head kept in proportion.
      hs = HEAD.scale * Math.min(sy, sx * 1.45);
      hx = HEAD.x * sx - 380 * hs;
      hy = HEAD.y * sy - 300 * hs;
    } else {
      // Phones: the brow-to-chin part of the drawing (y 150 to 640) fills the band between the nav and the
      // headline; the neck runs on under the text and fades out there.
      const top = 64;
      const band = Math.max(160, textTop - top + 12);
      hs = Math.min((W * 0.98) / 480, band / 490);
      hx = W / 2 - 400 * hs;
      hy = top - 150 * hs;
    }
    headGroup.position.set(hx, -hy, 0);
    headGroup.scale.set(hs, -hs, 1);

    if (wide) {
      IDEAS.forEach((idea, i) => {
        const end = svgPx(...endFor(i, IDEAS.length));
        // From the right end of the pill, sweeping into the back of the brain.
        writeCurve(labelStreams[i], [sweep(anchors?.pills[i] ?? ref(idea.x + idea.w, idea.y), end, 0.5, 0.45)]);
      });
      BG_Y.forEach((y, i) => {
        const end = svgPx(...endFor(i, BG_Y.length));
        const wob = (i % 2 ? -1 : 1) * (18 + (i % 3) * 10);
        const a = ref(-30, y);
        writeCurve(bgStreams[i], [
          new THREE.CubicBezierCurve3(v3(a), v3([a[0] + (end[0] - a[0]) * 0.4, a[1] + wob * sy]), v3([end[0] - (end[0] - a[0]) * 0.38, end[1] + (a[1] - end[1]) * 0.12]), v3(end)),
        ]);
      });
      writeCurve(dottedStreams[0], [sweep(ref(-20, 110), ref(260, 150), 0.45, 0.5)]);
      writeCurve(dottedStreams[1], [sweep(ref(460, 395), ref(760, 330), 0.45, 0.5)]);
      writeCurve(dottedStreams[2], [sweep(ref(-20, 300), ref(220, 270), 0.45, 0.5)]);
      CARDS.forEach((card, i) => {
        const start = svgPx(...outStarts[i]);
        const end = anchors?.cards[i] ?? ref(card.x, card.y + card.h / 2);
        writeCurve(outStreams[i], [sweep(start, end, 0.42, 0.48)]);
      });
      streams.forEach((s) => (s.active = true));
    } else {
      // Phones: lines come in from the left edge and leave at the right edge; labels are shown below.
      const brainTop = hy + 200 * hs;
      const brainBottom = hy + 370 * hs;
      IDEAS.forEach((_, i) => {
        const end = svgPx(...endFor(i, IDEAS.length));
        const y = brainTop + ((brainBottom - brainTop) * i) / 4 - 30;
        writeCurve(labelStreams[i], [sweep([-30, y], end, 0.45, 0.4)]);
      });
      CARDS.forEach((_, i) => {
        const start = svgPx(...outStarts[i]);
        const y = brainTop + ((brainBottom - brainTop + 60) * i) / 4 - 30;
        writeCurve(outStreams[i], [sweep(start, [W + 30, y], 0.4, 0.45)]);
      });
      streams.forEach((s) => (s.active = s.kind === "label" || s.kind === "out"));
    }
    streams.forEach((s) => {
      s.line.visible = s.active && s.kind !== "dotted";
      s.halo.visible = s.active;
    });
    inPorts.pts.visible = outPorts.pts.visible = wide;
    if (wide) {
      placePorts(inPorts, labelStreams, 0);
      placePorts(outPorts, outStreams, 1);
    }
    cursor.uRadius.value = Math.max(100, Math.min(170, W * 0.085));

    // Fixed bright dots on the lines.
    const np = attr(nodeGeometry, "position").array as Float32Array;
    const na = attr(nodeGeometry, "aAlpha").array as Float32Array;
    nodeSpots.forEach((n, k) => {
      lutAt(n.s, n.t, np, k * 3);
      na[k] = n.s.active ? 1 : 0;
    });
    attr(nodeGeometry, "position").needsUpdate = true;
    attr(nodeGeometry, "aAlpha").needsUpdate = true;

    // Glows in screen space.
    const [bx, by] = svgPx((brainBox.x0 + brainBox.x1) / 2, (brainBox.y0 + brainBox.y1) / 2);
    aura.position.set(bx, -by, -5);
    aura.scale.set((brainBox.x1 - brainBox.x0) * hs * 2.1, (brainBox.y1 - brainBox.y0) * hs * 2.4, 1);
    head.flares.forEach((f, i) => {
      const [fx, fy] = svgPx(f.x, f.y);
      flareSprites[i].position.set(fx, -fy, 2);
      flareSprites[i].scale.setScalar(f.r * 2.2 * hs);
    });

    const dp = attr(dustGeometry, "position").array as Float32Array;
    for (let d = 0; d < dustCount; d++) dp.set([dustUV[d * 2] * W, -dustUV[d * 2 + 1] * H, -2], d * 3);
    attr(dustGeometry, "position").needsUpdate = true;

    const k = Math.max(opts.lite ? 0.85 : 0.7, Math.min(1.3, hs * 1.05));
    for (const m of pointMaterials) m.uniforms.uPx.value = dpr * k;
  };

  /* ---------- Cursor ---------- */
  const canHover = !opts.still && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const pointer = { cx: -1e5, cy: -1e5, x: 0, y: 0, seen: false };
  const cursorMaterial = spriteMaterial(0x4f6bff);
  const cursorGlow = new THREE.Sprite(cursorMaterial);
  pxGroup.add(cursorGlow);
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointer.cx = e.clientX;
    pointer.cy = e.clientY;
  };
  const onLeave = () => {
    pointer.cx = pointer.cy = -1e5;
  };
  if (canHover) {
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
  }
  const trackCursor = (dt: number, reveal: number) => {
    const r = canvas.getBoundingClientRect();
    const x = pointer.cx - r.left;
    const y = pointer.cy - r.top;
    const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
    if (inside && (!pointer.seen || cursor.uHover.value < 0.02)) {
      pointer.x = x;
      pointer.y = y;
    }
    pointer.seen = inside;
    const follow = Math.min(1, dt * 10);
    if (inside) {
      pointer.x += (x - pointer.x) * follow;
      pointer.y += (y - pointer.y) * follow;
    }
    cursor.uHover.value += ((inside ? 1 : 0) - cursor.uHover.value) * Math.min(1, dt * 4);
    cursor.uMouse.value.set(pointer.x, -pointer.y);
    cursorGlow.position.set(pointer.x, -pointer.y, 3);
    cursorGlow.scale.setScalar(cursor.uRadius.value * 2.4);
    cursorMaterial.opacity = 0.24 * cursor.uHover.value * reveal;
  };

  /* ---------- Animation ---------- */
  const start = performance.now();
  let last = start;
  let frameId = 0;
  let running = true;
  const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

  const step = (dt: number) => {
    const tp = travelPos.array as Float32Array;
    const ta = travelAlpha.array as Float32Array;
    travelPlan.forEach((s, k) => {
      travelPhase[k] = (((travelPhase[k] + dt * travelSpeed[k]) % 1) + 1) % 1;
      lutAt(s, travelPhase[k], tp, k * 3);
      ta[k] = s.active ? Math.sin(Math.PI * travelPhase[k]) : 0;
    });
    travelPos.needsUpdate = true;
    travelAlpha.needsUpdate = true;

    const pp = pulsePos.array as Float32Array;
    const pa = pulseAlpha.array as Float32Array;
    for (let p = 0; p < pulseCount; p++) {
      pulsePhase[p] += dt * pulseSpeed[p];
      if (pulsePhase[p] >= 1) {
        pulsePhase[p] = 0;
        pulseCurve[p] = Math.floor(rand() * curveCount);
        pulseBack[p] = rand() < 0.5 ? 1 : 0;
      }
      const c = pulseCurve[p] * 6;
      const t = pulseBack[p] ? 1 - pulsePhase[p] : pulsePhase[p];
      const u = 1 - t;
      pp[p * 3] = u * u * net[c] + 2 * u * t * net[c + 2] + t * t * net[c + 4];
      pp[p * 3 + 1] = u * u * net[c + 1] + 2 * u * t * net[c + 3] + t * t * net[c + 5];
      pp[p * 3 + 2] = 1;
      pa[p] = Math.sin(Math.PI * pulsePhase[p]);
    }
    pulsePos.needsUpdate = true;
    pulseAlpha.needsUpdate = true;
  };

  const draw = (now: number) => {
    const time = (now - start) / 1000;
    // rAF timestamps can be slightly earlier than the scene start; never step backwards.
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const delay = opts.still ? 0 : ((window as unknown as { __introDelay?: number }).__introDelay ?? 0);
    const t = opts.still ? 10 : time - delay;

    // Staged reveal: ideas arrive, the head forms, the brain lights, products leave.
    const inR = ease(t / 1.5);
    const headR = ease((t - 0.3) / 1.5);
    const brainR = ease((t - 0.9) / 1.0);
    const outR = ease((t - 1.6) / 1.4);
    const breathe = 0.85 + 0.15 * Math.sin(time * 1.4);

    for (const s of streams) {
      const r = s.kind === "out" ? outR : inR;
      const strength = s.kind === "background" ? 0.32 : s.kind === "out" ? 0.75 : 0.6;
      s.line.geometry.setDrawRange(0, Math.floor(SAMPLES * r));
      s.halo.geometry.setDrawRange(0, Math.floor(SAMPLES * r));
      s.lineMaterial.opacity = strength * Math.min(1, r * 1.5);
    }
    headMaterial.uniforms.uReveal.value = headR;
    dustMaterial.uniforms.uReveal.value = headR;
    brainMaterial.uniforms.uReveal.value = brainR;
    pulseMaterial.uniforms.uReveal.value = brainR;
    haloMaterial.uniforms.uReveal.value = Math.min(1, inR * 1.2);
    nodeMaterial.uniforms.uReveal.value = Math.min(inR, outR > 0 ? 1 : 0.7);
    travelMaterial.uniforms.uReveal.value = inR * (t > 1.6 ? 1 : 0.6);
    outlineMaterial.opacity = 0.75 * brainR;
    foldMaterial.opacity = 0.6 * brainR;
    networkMaterial.opacity = 0.42 * brainR * breathe;
    auraMaterial.opacity = 0.6 * brainR;
    flareMaterials.cyan.opacity = 0.8 * brainR * (0.75 + 0.25 * Math.sin(time * 2.1));
    flareMaterials.violet.opacity = 0.8 * brainR * (0.75 + 0.25 * Math.sin(time * 1.7 + 1));
    inPorts.m.uniforms.uReveal.value = Math.min(1, inR * 2);
    outPorts.m.uniforms.uReveal.value = smooth((outR - 0.8) / 0.2);
    if (canHover) trackCursor(dt, headR);

    if (!opts.still) {
      for (const m of pointMaterials) m.uniforms.uTime.value = time;
      step(dt);
    }
    renderer.render(scene, camera);
  };

  const loop = (now: number) => {
    frameId = requestAnimationFrame(loop);
    if (!running || document.hidden) {
      last = now;
      return;
    }
    draw(now);
  };

  return {
    layout(W: number, H: number, textTop?: number) {
      layout(W, H, textTop);
      if (opts.still) {
        step(0);
        draw(performance.now());
      }
    },
    isWide: () => wide,
    /** Line ends measured from the pills and cards, in canvas pixels. */
    setAnchors(a: { pills: P[]; cards: P[] }) {
      anchors = a;
      layout(lastW, lastH, lastTextTop);
      if (opts.still) draw(performance.now());
    },
    start() {
      if (opts.still) draw(performance.now());
      else frameId = requestAnimationFrame(loop);
    },
    setVisible(v: boolean) {
      running = v;
    },
    dispose() {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      for (const d of disposables) d.dispose();
      renderer.dispose();
    },
  };
}

export type IdeaFlow = ReturnType<typeof createIdeaFlow>;
