"use client";

import { SEEDS } from "@/lib/game";
import { useRoom } from "@/lib/use-room";
import { ArrivalToast, PlayerDots } from "./PlayerDots";
import { MoralMap } from "./MoralMap";

export function LandingRoom() {
  const { players, arrival, status } = useRoom();
  const roomLabel = status === "ready"
    ? `${players.length} ${players.length === 1 ? "player" : "players"}`
    : status === "loading" ? "Loading room…" : "Room offline";

  return (
    <>
      <section className="landing-room" id="room-map" aria-labelledby="room-title">
        <div className="room-copy">
          <h2 id="room-title">Room <em>map</em></h2>
          <p className="room-count" data-status={status}><span aria-hidden="true" />{roomLabel} · {SEEDS.length} philosophers</p>
        </div>
        <div className="landing-chart">
          <MoralMap landing><PlayerDots players={players} /></MoralMap>
        </div>
      </section>
      <ArrivalToast player={arrival} />
    </>
  );
}
