import { MoralMap, plotX, plotY } from "./MoralMap";
import type { Pos } from "@/lib/game";
import type { Identity } from "@/lib/local";

export function ResultMap({ me, identity, twin, opposite, reveal = false }: {
  me: Pos;
  identity?: Identity;
  twin?: Pos | null;
  opposite?: Pos | null;
  reveal?: boolean;
}) {
  const x = plotX(me.x), y = plotY(me.y);
  const initials = identity?.nickname.trim().split(/\s+/).map(word => Array.from(word)[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join("").toUpperCase();
  return <MoralMap>
    {[twin, opposite].map((other, i) => other && <g key={i} strokeDasharray={i ? "4 3" : undefined}>
      <line x1={x} y1={y} x2={plotX(other.x)} y2={plotY(other.y)} stroke="white" strokeWidth="3.5"/>
      <line x1={x} y1={y} x2={plotX(other.x)} y2={plotY(other.y)} stroke="#1a1a1a" strokeWidth="1.5"/>
    </g>)}
    <g className={reveal ? "arriving-dot" : ""} style={{ transform: `translate(${x}px, ${y}px)` }}>
      <circle className="map-pulse" r="13" fill="none" stroke="white" strokeWidth="2"/>
      <circle r="12" fill="#f4f1ea" stroke="#1a1a1a" strokeWidth="1.8"/>
      {identity?.avatar && identity.isPublic ? <image href={identity.avatar} x="-9" y="-9" width="18" height="18" />
        : <text textAnchor="middle" y="3.5" fill="#1a1a1a" fontWeight="700" fontSize="9">{initials ?? "You"}</text>}
    </g>
  </MoralMap>;
}
