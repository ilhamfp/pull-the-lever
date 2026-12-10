import { QUADRANTS, quadrant } from "@/lib/game";
import type { RoomPlayer } from "@/lib/room";
import { plotX, plotY } from "./MoralMap";

export function initials(name: string) {
  const names = name.trim().split(/\s+/);
  return [names[0], ...(names.length > 1 ? [names[names.length - 1]] : [])]
    .map(word => Array.from(word)[0]).join("").toUpperCase();
}

function markerGroups(players: RoomPlayer[], interactive: boolean) {
  const groups = new Map<string, RoomPlayer[]>();
  for (const player of players) {
    const key = interactive && player.profile ? `${player.x},${player.y}` : player.id;
    const group = groups.get(key);
    if (group) group.push(player);
    else groups.set(key, [player]);
  }
  return groups;
}

export function PlayerDots({ players, onSelect, photos = true }: {
  players: RoomPlayer[];
  onSelect?: (group: RoomPlayer[]) => void;
  photos?: boolean;
}) {
  return Array.from(markerGroups(players, !!onSelect), ([key, group]) => {
    const p = group[0];
    const q = quadrant(p), profile = p.profile;
    const label = group.length > 1 ? `Choose from ${group.length} players at this position` : profile ? `${profile.nickname}, ${q.name}` : "Anonymous player";
    const interactive = !!profile && !!onSelect;
    return <g key={key} className="room-marker" data-player={p.id} pointerEvents={interactive ? "auto" : "none"} transform={`translate(${plotX(p.x)} ${plotY(p.y)})`}
      role={interactive ? "button" : "img"} aria-label={label} tabIndex={interactive ? 0 : undefined}
      onClick={interactive ? () => onSelect(group) : undefined}
      onKeyDown={interactive ? e => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(group); }
      } : undefined}>
      {interactive && <circle r="27" fill="transparent"/>}
      <g className="appearing-dot">
        {profile ? <>
          <circle r="9" fill={profile.avatar_url && photos ? QUADRANTS.center.color : q.color} stroke="currentColor" strokeWidth="1.5"/>
          {profile.avatar_url && photos ? <image href={profile.avatar_url} x="-7" y="-7" width="14" height="14"/>
            : <text textAnchor="middle" y="3" fontWeight="700" fontSize="8" fill={q.ink}>{initials(profile.nickname)}</text>}
        </> : <circle className="hollow" r="4" fill="none" stroke="currentColor" strokeWidth="1.5"/>}
        {group.length > 1 && <g transform="translate(11 -11)" aria-hidden="true">
          <circle r="8" fill={QUADRANTS.center.color} stroke="currentColor"/>
          <text textAnchor="middle" y="3" fontSize="8" fontWeight="700" fill="currentColor">{group.length > 99 ? "99+" : group.length}</text>
        </g>}
      </g>
    </g>;
  });
}

export function ArrivalToast({ player }: {player?: RoomPlayer}) {
  return <div className="toast-slot" role="status" aria-live="polite">{player && <p className="arrival-toast">
    {player.profile?.nickname ?? "Someone"} just landed in {quadrant(player).name}
  </p>}</div>;
}
