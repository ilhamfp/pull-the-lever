import { MoralMap, plotX, plotY } from "./MoralMap";
import { PlayerDots, initials } from "./PlayerDots";
import type { RoomPlayer } from "@/lib/room";
import type { Pos } from "@/lib/game";
import type { Identity } from "@/lib/local";

export function ResultMap({ me, identity, twin, opposite, reveal = false, players = [], onSelect }: {
  players?: RoomPlayer[];
  onSelect?: (id: string) => void;
  me: Pos;
  identity?: Identity;
  twin?: Pos | null;
  opposite?: Pos | null;
  reveal?: boolean;
}) {
  const x = plotX(me.x), y = plotY(me.y);
  return <MoralMap interactive={!!onSelect}>
    {[twin, opposite].map((other, i) => other && <g key={i} strokeDasharray={i ? "4 3" : undefined}>
      <line x1={x} y1={y} x2={plotX(other.x)} y2={plotY(other.y)} stroke="white" strokeWidth="3.5"/>
      <line x1={x} y1={y} x2={plotX(other.x)} y2={plotY(other.y)} stroke="#1a1a1a" strokeWidth="1.5"/>
    </g>)}
    <PlayerDots players={players} onSelect={onSelect}/>
    <g pointerEvents="none" className={reveal ? "arriving-dot" : ""} style={{ transform: `translate(${x}px, ${y}px)` }}>
      <circle className="map-pulse" r="13" fill="none" stroke="white" strokeWidth="2"/>
      <circle r="12" fill="#f4f1ea" stroke="#1a1a1a" strokeWidth="1.8"/>
      {identity?.avatar && identity.isPublic ? <image href={identity.avatar} x="-9" y="-9" width="18" height="18" />
        : <text textAnchor="middle" y="3.5" fill="#1a1a1a" fontWeight="700" fontSize="9">{identity ? initials(identity.nickname) : "You"}</text>}
    </g>
  </MoralMap>;
}
