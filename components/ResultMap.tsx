"use client";
import { useEffect, useRef, useState } from "react";
import { MoralMap, plotX, plotY } from "./MoralMap";
import { PlayerDots, initials } from "./PlayerDots";
import type { RoomPlayer } from "@/lib/room";
import { QUADRANTS, type Pos } from "@/lib/game";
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
  const dialog = useRef<HTMLDialogElement>(null);
  const [spot, setSpot] = useState<Pos | null>(null);
  const choices = spot ? players.filter(p => p.profile && p.x === spot.x && p.y === spot.y) : [];
  useEffect(() => {
    const picker = dialog.current;
    if (!picker) return;
    if (choices.length && !picker.open) picker.showModal();
    else if (!choices.length && picker.open) picker.close();
  }, [choices.length]);

  function selectMarker(group: RoomPlayer[]) {
    if (group.length === 1) onSelect?.(group[0].id);
    else setSpot({ x: group[0].x, y: group[0].y });
  }

  return <><MoralMap interactive={!!onSelect}>
    {[twin, opposite].map((other, i) => other && <g key={i} strokeDasharray={i ? "4 3" : undefined}>
      <line x1={x} y1={y} x2={plotX(other.x)} y2={plotY(other.y)} stroke="currentColor" strokeWidth="1.5"/>
    </g>)}
    <PlayerDots players={players} onSelect={onSelect && selectMarker}/>
    <g pointerEvents="none" className={reveal ? "arriving-dot" : ""} style={{ transform: `translate(${x}px, ${y}px)` }}>
      <circle className="map-pulse" r="13" fill="none" stroke="currentColor" strokeWidth="2"/>
      <circle r="12" fill={QUADRANTS.center.color} stroke="currentColor" strokeWidth="1.8"/>
      {identity?.avatar && (identity.confirmedPublic ?? identity.isPublic) ? <image href={identity.avatar} x="-9" y="-9" width="18" height="18" />
        : <text textAnchor="middle" y="3.5" fill="currentColor" fontWeight="700" fontSize="9">{identity ? initials(identity.nickname) : "You"}</text>}
    </g>
  </MoralMap>
    {onSelect && <dialog className="player-picker" ref={dialog} aria-labelledby="player-picker-title" onClose={() => setSpot(null)}>
      <h2 id="player-picker-title">Choose a player</h2>
      <ul>{choices.map(p => <li key={p.id}>
        <button onClick={() => { dialog.current?.close(); onSelect(p.id); }}>{p.profile?.nickname}</button>
      </li>)}</ul>
      <button className="text-button" onClick={() => dialog.current?.close()}>Cancel</button>
    </dialog>}
  </>;
}
