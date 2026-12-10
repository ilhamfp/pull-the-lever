import { quadrant } from "@/lib/game";
import type { RoomPlayer } from "@/lib/room";
import { plotX, plotY } from "./MoralMap";

export function initials(name: string) {
  const names = name.trim().split(/\s+/);
  return [names[0], ...(names.length > 1 ? [names[names.length - 1]] : [])]
    .map(word => Array.from(word)[0]).join("").toUpperCase();
}

export function PlayerDots({ players, onSelect, photos = true }: {
  players: RoomPlayer[];
  onSelect?: (id: string) => void;
  photos?: boolean;
}) {
  return players.map(p => {
    const q = quadrant(p), profile = p.profile;
    const label = profile ? `${profile.nickname}, ${p.archetype}` : "Anonymous player";
    const interactive = !!profile && !!onSelect;
    return <g key={p.id} className="room-marker" data-player={p.id} transform={`translate(${plotX(p.x)} ${plotY(p.y)})`}
      role={interactive ? "button" : "img"} aria-label={label} tabIndex={interactive ? 0 : undefined}
      onClick={interactive ? () => onSelect(p.id) : undefined}
      onKeyDown={interactive ? e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(p.id); }
      } : undefined}>
      {interactive && <circle r="27" fill="transparent"/>}
      <g className="appearing-dot">
        {profile ? <>
          <circle r="9" fill={profile.avatar_url && photos ? "#f4f1ea" : q.color} stroke="#fff" strokeWidth="2"/>
          <circle r="9" fill="none" stroke="#1a1a1a" strokeWidth="1"/>
          {profile.avatar_url && photos ? <image href={profile.avatar_url} x="-7" y="-7" width="14" height="14"/>
            : <text textAnchor="middle" y="3" fontWeight="700" fontSize="8" fill={q.ink}>{initials(profile.nickname)}</text>}
        </> : <circle className="hollow" r="4" fill="none" stroke="#1a1a1a" strokeWidth="1.5"/>}
      </g>
    </g>;
  });
}

export function ArrivalToast({ player }: {player?: RoomPlayer}) {
  return <div className="toast-slot" role="status" aria-live="polite">{player && <p className="arrival-toast">
    {player.profile?.nickname ?? "Someone"} just landed in {player.archetype}
  </p>}</div>;
}
