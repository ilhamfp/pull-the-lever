import { QUADRANTS } from "@/lib/game";

export const dynamic = "force-static";

export function GET() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
  <circle cx="24" cy="24" r="22" fill="${QUADRANTS.center.color}" stroke="${QUADRANTS.center.ink}" stroke-width="2"/>
  <g fill="none" stroke="${QUADRANTS.center.ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M19 39V27L10 16m17 23V27l10-12M22 23l-8-10m9 11 10-12M18 31h10m-10 5h10"/>
    <path d="m26 29 10-6"/>
  </g>
  <circle cx="37" cy="22" r="3.6" fill="${QUADRANTS.br.color}" stroke="${QUADRANTS.center.ink}" stroke-width="1.8"/>
</svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
