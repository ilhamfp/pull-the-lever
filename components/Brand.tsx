import { QUADRANTS } from "@/lib/game";

export function Mark({ color = QUADRANTS.br.color }: { color?: string }) {
  return (
    <svg viewBox="0 0 48 48" width="39" height="39" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill={QUADRANTS.center.color} stroke={QUADRANTS.center.ink} strokeWidth="2" />
      <g stroke={QUADRANTS.center.ink} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 39V27L10 16m17 23V27l10-12M22 23l-8-10m9 11 10-12M18 31h10m-10 5h10" />
        <path d="m26 29 10-6" />
      </g>
      <circle cx="37" cy="22" r="3.6" fill={color} stroke={QUADRANTS.center.ink} strokeWidth="1.8" />
    </svg>
  );
}

export function Brand({ color }: { color?: string }) {
  return <div className="brand"><Mark color={color} /><span>Pull the Lever</span></div>;
}

export function Arrow() {
  return <svg width="28" height="24" viewBox="0 0 28 24" fill="none" aria-hidden="true"><path d="M2 12h23M16 3l9 9-9 9" stroke="currentColor" strokeWidth="2" /></svg>;
}

export function LeverIcon() {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 13h11M5 12l5-8" stroke="currentColor" strokeWidth="2"/><circle cx="11" cy="3" r="2.5" fill="currentColor"/></svg>;
}
