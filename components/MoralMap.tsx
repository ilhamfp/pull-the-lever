import { QUADRANTS, SEEDS } from "@/lib/game";

const FIELD = 292;
const EDGE = 25;
export const plotX = (x: number) => EDGE + FIELD * (0.5 + x * 0.46);
export const plotY = (y: number) => EDGE + FIELD * (0.5 - y * 0.46);
export const seedName = (id: string) => id[0].toUpperCase() + id.slice(1);

const corners = [
  { ...QUADRANTS.tl, x: 0, y: 0 },
  { ...QUADRANTS.tr, x: 1, y: 0 },
  { ...QUADRANTS.bl, x: 0, y: 1 },
  { ...QUADRANTS.br, x: 1, y: 1 },
];

export function MoralMap({ landing = false, interactive = false, children }: {
  landing?: boolean;
  interactive?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <svg className="moral-map" viewBox="0 0 342 342" role={interactive ? "group" : "img"} aria-label="Moral map, with rules first to the left, outcomes first to the right, my people first below, and everyone equal above.">
      <defs>
        <pattern id="grid" width="14.6" height="14.6" patternUnits="userSpaceOnUse" x="25" y="25">
          <path d="M14.6 0H0v14.6" fill="none" stroke="currentColor" strokeOpacity=".24" strokeWidth=".7"/>
        </pattern>
      </defs>
      {corners.map(q => <rect key={q.name} x={EDGE + q.x * FIELD/2} y={EDGE + q.y * FIELD/2} width={FIELD/2} height={FIELD/2} fill={q.color}/>)}
      <rect x={EDGE} y={EDGE} width={FIELD} height={FIELD} fill="url(#grid)" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M171 25v292M25 171h292" stroke="currentColor" strokeWidth="1.4" />
      <g className="axis" textAnchor="middle">
        <text x="171" y="16">EVERYONE EQUAL</text>
        <text x="171" y="334">MY PEOPLE FIRST</text>
        <text transform="translate(15 171) rotate(-90)">RULES FIRST</text>
        <text transform="translate(327 171) rotate(90)">OUTCOMES FIRST</text>
      </g>
      {corners.map(q => {
        const x = q.x ? 188 : 39;
        const y = q.y ? 222 : 128;
        return <text key={q.name} className="map-name" x={x} y={y} fill={q.ink}>
          {q.name}
        </text>;
      })}
      {SEEDS.map(p => {
        const right = p.x > 0;
        return <g key={p.id} className="seed" transform={`translate(${plotX(p.x)} ${plotY(p.y)})`} fill="currentColor">
          <circle r="3.6" fill="none" stroke="currentColor" strokeWidth="1.5"/>
          <text x={right ? -7 : 7} y="3" textAnchor={right ? "end" : "start"}>{seedName(p.id)}</text>
        </g>;
      })}
      {children}
      {landing && <g transform="translate(171 171)">
        <circle className="map-pulse" r="17" fill="none" stroke="currentColor" strokeWidth="2"/>
        <circle r="13" fill={QUADRANTS.center.color} stroke="currentColor" strokeWidth="1.5"/>
        <text textAnchor="middle" y="6" className="map-question" fill="currentColor">?</text>
        <rect x="-28" y="15" width="56" height="14" fill={QUADRANTS.center.color} stroke="currentColor" rx="2"/>
        <text textAnchor="middle" y="25" fontSize="8" fontWeight="600" fill="currentColor">This is you</text>
      </g>}
    </svg>
  );
}
