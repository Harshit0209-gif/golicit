/**
 * Layout of the hero visual, measured on the design "Neon Neural Network Hero Section" (1672 x 941).
 * All positions below are in that design's pixels (x right, y down). The scene stretches them across the hero,
 * so the composition is spread evenly whatever the screen's shape.
 */

export const REF = { w: 1672, h: 941 };

export type IconName = "bulb" | "chart" | "users" | "gear" | "rocket" | "web" | "mobile" | "cloud" | "code" | "cube";

/** Idea pills at the top left: left edge, vertical centre and approximate width in the design. */
export const IDEAS: { label: string; icon: IconName; x: number; y: number; w: number }[] = [
  { label: "Big Ideas", icon: "bulb", x: 272, y: 143, w: 126 },
  { label: "Business Goals", icon: "chart", x: 228, y: 199, w: 162 },
  { label: "User Needs", icon: "users", x: 236, y: 255, w: 142 },
  { label: "Technical Possibilities", icon: "gear", x: 236, y: 311, w: 200 },
  { label: "Innovation", icon: "rocket", x: 280, y: 365, w: 132 },
];

/** Deliverable cards on the right: box in the design and the slight 3D tilt each one has. */
export const CARDS: { label: string; icon: IconName; x: number; y: number; w: number; h: number; tilt: string }[] = [
  { label: "Web Applications", icon: "web", x: 1300, y: 128, w: 212, h: 100, tilt: "rotateY(-18deg) rotateZ(-7deg)" },
  { label: "Mobile Apps", icon: "mobile", x: 1410, y: 230, w: 196, h: 92, tilt: "rotateY(-14deg) rotateZ(-2deg)" },
  { label: "SaaS Products", icon: "cloud", x: 1325, y: 345, w: 220, h: 86, tilt: "rotateY(-10deg) rotateZ(1deg)" },
  { label: "Custom Software", icon: "code", x: 1393, y: 452, w: 212, h: 86, tilt: "rotateY(-12deg) rotateZ(2deg)" },
  { label: "Digital Solutions", icon: "cube", x: 1325, y: 545, w: 207, h: 96, tilt: "rotateY(-14deg) rotateZ(5deg)" },
];

/**
 * How the neural-head SVG (698 x 838) sits in the design: drawn at HEAD.scale of the design's size,
 * with SVG point (380, 300) landing at design point (HEAD.x, HEAD.y). Crown and nose then match the design.
 */
export const HEAD = { scale: 0.87, x: 922, y: 272 };

/** A seeded random generator, so the scene looks the same on every visit. */
export function rng(seed = 7) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
