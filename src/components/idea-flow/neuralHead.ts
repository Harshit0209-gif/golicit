/**
 * Reads public/brand/neural-head.svg and turns it into plain data for the three.js scene.
 * Everything stays in the SVG's own coordinates (698 x 838, y down); the scene maps it into design space.
 *
 * The SVG is expected to keep its current structure:
 *   <g> light streams   <path> face edge light   <g> particles (h0 dots, one path per layer)
 *   <g> brain (network curves, outline, folds, node dots)   <g> synapse flares (circles)
 */

export type Layer = { color: string; width: number; opacity: number; pts: Float32Array };

export type NeuralHead = {
  layers: Layer[];
  /** Network connections as quadratic curves: x0 y0 cx cy x1 y1 per curve. */
  network: Float32Array;
  outline: Float32Array[];
  folds: Float32Array[];
  face: Float32Array[];
  nodes: Float32Array;
  flares: { x: number; y: number; r: number; violet: boolean }[];
  /** Where the SVG's incoming light streams meet the brain. */
  inEnds: [number, number][];
  /** Where the SVG's outgoing light streams leave the brain. */
  outStarts: [number, number][];
};

const DOT = /M(-?[\d.]+)[ ,](-?[\d.]+)h0/g;
const QUAD = /M(-?[\d.]+)[ ,](-?[\d.]+)Q(-?[\d.]+)[ ,](-?[\d.]+)[ ,](-?[\d.]+)[ ,](-?[\d.]+)/g;

function dots(d: string) {
  const out: number[] = [];
  for (const m of d.matchAll(DOT)) out.push(+m[1], +m[2]);
  return new Float32Array(out);
}

/** Samples absolute M, L, H, V, C, Q and Z commands into polylines. */
function polylines(d: string, steps = 8): Float32Array[] {
  const tokens = d.match(/[MLHVCQZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
  const lines: number[][] = [];
  let line: number[] = [];
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let cmd = "";
  let i = 0;
  const n = () => parseFloat(tokens[i++]);
  const push = () => line.length >= 4 && lines.push(line);

  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i])) cmd = tokens[i++].toUpperCase();
    switch (cmd) {
      case "M":
        push();
        x = sx = n();
        y = sy = n();
        line = [x, y];
        cmd = "L";
        break;
      case "L":
        x = n();
        y = n();
        line.push(x, y);
        break;
      case "H":
        x = n();
        line.push(x, y);
        break;
      case "V":
        y = n();
        line.push(x, y);
        break;
      case "C": {
        const [x1, y1, x2, y2, x3, y3] = [n(), n(), n(), n(), n(), n()];
        for (let k = 1; k <= steps; k++) {
          const t = k / steps;
          const u = 1 - t;
          line.push(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3);
        }
        x = x3;
        y = y3;
        break;
      }
      case "Q": {
        const [x1, y1, x2, y2] = [n(), n(), n(), n()];
        for (let k = 1; k <= steps; k++) {
          const t = k / steps;
          const u = 1 - t;
          line.push(u * u * x + 2 * u * t * x1 + t * t * x2, u * u * y + 2 * u * t * y1 + t * t * y2);
        }
        x = x2;
        y = y2;
        break;
      }
      case "Z":
        line.push(sx, sy);
        x = sx;
        y = sy;
        break;
      default:
        i++; // unknown token: skip it rather than loop forever
    }
  }
  push();
  return lines.map((l) => new Float32Array(l));
}

export async function loadNeuralHead(url = "/brand/neural-head.svg"): Promise<NeuralHead> {
  const text = await fetch(url).then((r) => {
    if (!r.ok) throw new Error(`neural head ${r.status}`);
    return r.text();
  });
  const svg = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
  const children = [...svg.children];
  const groups = children.filter((e) => e.tagName === "g");
  const [streamsG, particlesG, brainG, flaresG] = groups;
  const d = (el: Element) => el.getAttribute("d") ?? "";

  const layers: Layer[] = [...particlesG.querySelectorAll("path")].map((p) => ({
    color: p.getAttribute("stroke") ?? "#7fa8ff",
    width: parseFloat(p.getAttribute("stroke-width") ?? "1.6"),
    opacity: parseFloat(p.getAttribute("opacity") ?? "0.8"),
    pts: dots(d(p)),
  }));

  let network = new Float32Array();
  let nodes = new Float32Array();
  const shapes: Float32Array[][] = [];
  for (const p of brainG.querySelectorAll("path")) {
    const data = d(p);
    if (data.includes("Q")) {
      const q: number[] = [];
      for (const m of data.matchAll(QUAD)) q.push(+m[1], +m[2], +m[3], +m[4], +m[5], +m[6]);
      network = new Float32Array(q);
    } else if (data.includes("h0")) {
      nodes = dots(data);
    } else {
      shapes.push(polylines(data));
    }
  }

  const flares = [...flaresG.querySelectorAll("circle")]
    .filter((c) => (c.getAttribute("fill") ?? "").startsWith("url("))
    .map((c) => ({
      x: +(c.getAttribute("cx") ?? 0),
      y: +(c.getAttribute("cy") ?? 0),
      r: +(c.getAttribute("r") ?? 20),
      violet: (c.getAttribute("fill") ?? "").includes("violet"),
    }));

  const inEnds: [number, number][] = [];
  const outStarts: [number, number][] = [];
  for (const p of streamsG.querySelectorAll("path")) {
    const nums = (d(p).match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (nums.length < 4) continue;
    if (nums[0] < 100) inEnds.push([nums[nums.length - 2], nums[nums.length - 1]]);
    else outStarts.push([nums[0], nums[1]]);
  }

  const facePath = children.find((e) => e.tagName === "path");

  return {
    layers,
    network,
    outline: shapes[0] ?? [],
    folds: shapes[1] ?? [],
    face: facePath ? polylines(d(facePath), 10) : [],
    nodes,
    flares,
    inEnds,
    outStarts,
  };
}
