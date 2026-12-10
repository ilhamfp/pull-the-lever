import { QUESTIONS, type Question } from "./questions";
export type Answers = Record<string, number>; // questionId -> option index
export type Pos = { x: number; y: number };   // each in [-1, 1]

export const QUADRANTS = {
  // Hue = Y axis (cool blues: everyone equal, warm earth: my people). Depth = X axis (deeper: rules, brighter: outcomes).
  // All are light enough for near-black ink, so text and 1-bit illustrations never invert. No red/green pair.
  tl: { name: "The Judge", line: "Fair to everyone, and the rules apply to everyone.", color: "#6C86D8", ink: "#1A1A1A" },
  tr: { name: "The Optimizer", line: "Does whatever helps the most people, full stop.", color: "#9AD0EC", ink: "#1A1A1A" },
  bl: { name: "The Guardian", line: "Keeps their word and keeps their people safe.", color: "#D06A48", ink: "#1A1A1A" },
  br: { name: "The Fixer", line: "Gets it done for their people, whatever it takes.", color: "#F2B544", ink: "#1A1A1A" },
  center: { name: "The Diplomat", line: "Sees both sides and judges each case on its own.", color: "#F4F1EA", ink: "#1A1A1A" },
} as const;
const NEUTRAL = "#F4F1EA";

export function position(answers: Answers, qs: Question[] = QUESTIONS): Pos {
  let sx = 0, sy = 0, maxX = 0, minX = 0, maxY = 0, minY = 0;
  for (const q of qs) {
    const xs = q.options.map((o) => o.x), ys = q.options.map((o) => o.y);
    maxX += Math.max(0, ...xs); minX += Math.min(0, ...xs); maxY += Math.max(0, ...ys); minY += Math.min(0, ...ys);
    const i = answers[q.id];
    if (i !== undefined) { sx += q.options[i].x; sy += q.options[i].y; }
  }
  const norm = (v: number, hi: number, lo: number) => (v >= 0 ? v / (hi || 1) : v / (Math.abs(lo) || 1));
  const spread = (v: number) => Math.sign(v) * Math.abs(v) ** 0.7; // push dots away from the center
  return { x: spread(norm(sx, maxX, minX)), y: spread(norm(sy, maxY, minY)) };
}

export function quadrant(p: Pos) {
  if (Math.hypot(p.x, p.y) < 0.2) return QUADRANTS.center;
  return p.y >= 0 ? (p.x < 0 ? QUADRANTS.tl : QUADRANTS.tr) : (p.x < 0 ? QUADRANTS.bl : QUADRANTS.br);
}

// Background: fade from cream toward your quadrant's color as you move away from the center.
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const corner = (p: Pos) => (p.y >= 0 ? (p.x < 0 ? QUADRANTS.tl : QUADRANTS.tr) : (p.x < 0 ? QUADRANTS.bl : QUADRANTS.br));
const strength = (p: Pos) => Math.min(1, Math.hypot(p.x, p.y) / 0.7);
export function bg(p: Pos): string {
  const a = rgb(NEUTRAL), b = rgb(corner(p).color), t = strength(p);
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`; // animate with: transition: background-color 700ms ease
}
export const ink = (p: Pos) => corner(p).ink; // near-black on every color at every blend (WCAG AA)

export function agreement(a: Answers, b: Answers) {
  let same = 0, total = 0;
  for (const q of QUESTIONS) if (a[q.id] !== undefined && b[q.id] !== undefined) { total++; if (a[q.id] === b[q.id]) same++; }
  return { same, total };
}

export type Dot = Pos & { id: string; answers?: Answers };
export function twinAndOpposite<T extends Dot>(me: Dot, others: T[]) {
  const d = others.filter((o) => o.id !== me.id).map((o) => ({ o, d: Math.hypot(o.x - me.x, o.y - me.y) }));
  if (!d.length) return { twin: null, opposite: null };
  d.sort((a, b) => a.d - b.d);
  return { twin: d[0].o, opposite: d.length > 1 ? d[d.length - 1].o : null };
}

// Percent of the room you are more extreme than, in the direction you lean, on one axis.
export function percentile(me: Pos, room: Pos[], axis: "x" | "y") {
  if (!room.length) return null;
  const v = me[axis], beaten = room.filter((r) => (v >= 0 ? r[axis] < v : r[axis] > v)).length;
  return Math.round((beaten / room.length) * 100);
}

export function specialTitle(answers: Answers) {
  const levers = QUESTIONS.filter((q) => q.options.some((o) => o.lever));
  if (levers.some((q) => answers[q.id] === undefined)) return null;
  const picks = levers.map((q) => q.options[answers[q.id]].lever);
  if (picks.every((l) => l === "pull")) return { name: "Lever Addict", line: "You pulled every lever. Something must always be done." };
  if (picks.every((l) => l === "leave")) return { name: "Hands Clean", line: "You never touched a lever. The world happened without you." };
  return null;
}

// Philosopher seeds so the map is never empty and the first player has a twin.
export const SEEDS: Dot[] = [
  { id: "kant", x: -0.85, y: 0.5 }, { id: "bentham", x: 0.8, y: 0.75 }, { id: "singer", x: 0.6, y: 0.95 },
  { id: "confucius", x: -0.55, y: -0.65 }, { id: "machiavelli", x: 0.85, y: -0.7 },
];
