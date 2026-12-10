import { percentile, type Pos } from "@/lib/game";

export function Percentiles({ me, room, reference = "the room" }: { me: Pos; room: Pos[]; reference?: string }) {
  return <div className="percentiles">{(["x", "y"] as const).map(axis => {
    const score = percentile(me, room, axis);
    if (score === null) return null;
    const lean = axis === "x" ? (me.x < 0 ? "rules-first" : "outcomes-first") : (me.y < 0 ? "my-people-first" : "everyone-equal");
    return <p key={axis}>More {lean} than <strong>{score}%</strong> of {reference}.</p>;
  })}</div>;
}
