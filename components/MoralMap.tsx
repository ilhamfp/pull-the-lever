import { QUADRANTS, SEEDS, quadrant } from "@/lib/game";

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
  const nameBand = landing ? 24 : 0;
  const frameTop = EDGE - nameBand;
  const frameHeight = FIELD + 2 * nameBand;
  return (
    <svg className="moral-map" viewBox={`0 ${-nameBand} 342 ${342 + 2 * nameBand}`} role={interactive ? "group" : "img"} aria-label="Moral map, with rules first to the left, outcomes first to the right, my people first below, and everyone equal above.">
      <defs>
        <pattern id="grid" width="14.6" height="14.6" patternUnits="userSpaceOnUse" x="25" y="25">
          <path d="M14.6 0H0v14.6" fill="none" stroke="currentColor" strokeOpacity=".24" strokeWidth=".7"/>
        </pattern>
      </defs>
      {corners.map(q => <rect key={q.name} x={EDGE + q.x * FIELD/2} y={frameTop + q.y * frameHeight/2} width={FIELD/2} height={frameHeight/2} fill={q.color}/>)}
      <rect x={EDGE} y={EDGE} width={FIELD} height={FIELD} fill="url(#grid)" />
      <rect x={EDGE} y={frameTop} width={FIELD} height={frameHeight} fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <path d={`M171 ${frameTop}v${frameHeight}M25 171h292`} stroke="currentColor" strokeWidth="1.4" />
      {landing && <path d="M25 25h292M25 317h292" stroke="currentColor" strokeWidth=".7" />}
      <g className="axis" textAnchor="middle">
        <text x="171" y={16 - nameBand}>EVERYONE EQUAL</text>
        <text x="171" y={334 + nameBand}>MY PEOPLE FIRST</text>
        <text transform="translate(15 171) rotate(-90)">RULES FIRST</text>
        <text transform="translate(327 171) rotate(90)">OUTCOMES FIRST</text>
      </g>
      {corners.map(q => {
        const x = landing ? EDGE + (q.x + .5) * FIELD / 2 : (q.x ? 188 : 39);
        const y = landing ? (q.y ? 335 : 19) : (q.y ? 222 : 128);
        return <text key={q.name} className="map-name" x={x} y={y} textAnchor={landing ? "middle" : "start"} fill={q.ink}>
          {q.name}
        </text>;
      })}
      {landing && children}
      {SEEDS.map(p => {
        const right = p.x > 0;
        return <g key={p.id} className="seed" transform={`translate(${plotX(p.x)} ${plotY(p.y)})`} fill="currentColor">
          <circle r="3.6" fill="none" stroke="currentColor" strokeWidth="1.5"/>
          <text x={right ? -7 : 7} y={landing ? -7 : 3} textAnchor={right ? "end" : "start"}
            stroke={landing ? quadrant(p).color : undefined}>{seedName(p.id)}</text>
        </g>;
      })}
      {!landing && children}
      {landing && <g transform="translate(171 171)">
        <circle className="map-pulse" r="17" fill="none" stroke="currentColor" strokeWidth="2"/>
        <circle r="13" fill={QUADRANTS.center.color} stroke="currentColor" strokeWidth="1.5"/>
        <text textAnchor="middle" y=".37em" className="map-question" fill="currentColor">?</text>
      </g>}
    </svg>
  );
}
