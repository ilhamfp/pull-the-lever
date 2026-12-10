"use client";

import { useEffect, useState } from "react";
import { Brand } from "@/components/Brand";
import { MoralMap } from "@/components/MoralMap";
import { ArrivalToast, PlayerDots } from "@/components/PlayerDots";
import { RoomStats } from "@/components/RoomStats";
import { useRoom } from "@/lib/use-room";

export function Projector({ photos }: { photos: boolean }) {
  const { players, arrival, status } = useRoom();
  const [host, setHost] = useState("");
  useEffect(() => { setHost(window.location.host); }, []);

  return <main className="projector">
    <header className="masthead">
      <Brand/>
      <p>{status === "offline" ? "Room offline" : status === "loading" ? "Loading room…" :
        players.length + (players.length === 1 ? " person mapped" : " people mapped")}</p>
    </header>
    <div className="projector-body">
      <div className="projector-map"><MoralMap><PlayerDots players={players} photos={photos}/></MoralMap></div>
      <section className="projector-details">
        <h1>Where do<br/><em>you</em> stand?</h1>
        <RoomStats players={players}/>
        <div className="projector-url">
          <p className="eyebrow">Play on your phone</p>
          <a href="/">{host || "Pull the Lever"}</a>
        </div>
      </section>
    </div>
    <ArrivalToast player={arrival}/>
  </main>;
}
