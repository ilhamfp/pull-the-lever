import { QUADRANTS, quadrant, type Pos } from "@/lib/game";

export function RoomStats({ players }: { players: Pos[] }) {
  const counts = new Map<string, number>();
  for (const player of players) {
    const name = quadrant(player).name;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const corners = [QUADRANTS.tl, QUADRANTS.tr, QUADRANTS.bl, QUADRANTS.br];
  return <section className="room-stats">
    <h2 className="eyebrow">Room by quadrant</h2>
    <div className="quadrant-bar" aria-hidden="true">{corners.map(q =>
      <span key={q.name} style={{flexGrow: counts.get(q.name) ?? 0, background: q.color}}/>
    )}</div>
    <ul>{corners.map(q => <li key={q.name}><i style={{background: q.color}}/>{q.name}<strong>{counts.get(q.name) ?? 0}</strong></li>)}</ul>
    {counts.has(QUADRANTS.center.name) && <p>{counts.get(QUADRANTS.center.name)} in {QUADRANTS.center.name}</p>}
  </section>;
}
