"use client";

import Image from "next/image";
import { Brand } from "@/components/Brand";
import { MoralMap } from "@/components/MoralMap";
import { ArrivalToast, PlayerDots } from "@/components/PlayerDots";
import { RoomStats } from "@/components/RoomStats";
import { useRoom } from "@/lib/use-room";

// This is the destination encoded in /brand/play-qr.png.
const playUrl = new URL("https://pull-the-lever-eight.vercel.app/");

export function Projector({ photos }: { photos: boolean }) {
  const { players, arrival, status } = useRoom();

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
        <div className="projector-url grid grid-cols-[auto_minmax(0,1fr)] items-center gap-[clamp(12px,1.5vw,28px)]">
          <Image src="/brand/play-qr.png" alt="Scan to open Moral Twin on your phone" width={369} height={369}
            unoptimized loading="eager" className="h-auto w-[clamp(8rem,min(18vw,28vh),23rem)] [image-rendering:pixelated]" />
          <div>
            <p className="font-serif text-[clamp(26px,2.8vw,56px)] leading-none">Scan to play</p>
            <a href={playUrl.href}>
              <span className="font-sans text-[clamp(15px,1.25vw,26px)] leading-snug underline underline-offset-4">{playUrl.host}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
    <ArrivalToast player={arrival}/>
  </main>;
}
