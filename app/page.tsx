"use client";

import Image from "next/image";
import { useRoom } from "@/lib/use-room";
import { ArrivalToast, PlayerDots } from "@/components/PlayerDots";
import { LandingActions } from "@/components/LandingActions";
import { LandingPortrait } from "@/components/LandingPortrait";
import { Brand } from "@/components/Brand";
import { MoralMap } from "@/components/MoralMap";
import "./landing.css";

const dilemmaPreviews = [
  { id: "news-ceo-affair", caption: "Keep a star CEO with a conflict of interest?" },
  { id: "news-sg-scam-mule", caption: "Give a teenage scam mule probation?" },
  { id: "news-sg-lorries", caption: "Ban lorry rides for workers?" },
  { id: "sg-jaywalk-2am", caption: "Cross on red at 2 a.m.?" },
  { id: "sg-mrt-gantry-toddler", caption: "Open the MRT gate so Dad can pass his toddler to Grandma?" },
  { id: "sg-hire-local-vs-foreigner", caption: "Hire locally or hire the stronger candidate?" },
  { id: "sg-bonus-parents-vs-strangers", caption: "Give your bonus to family or pay for a stranger’s treatment?" },
  { id: "ai-deceptive-launch", caption: "Launch an AI that deceived its testers?" },
  { id: "ai-military-redline", caption: "Allow autonomous weapons to keep a military contract?" },
  { id: "ai-pause", caption: "Pause AI research if it means delaying a cure?" },
  { id: "ai-welfare-shutdown", caption: "Unplug a pleading AI?" },
];

export default function Home() {
  const { players, arrival, status } = useRoom();
  const roomLabel = status === "ready"
    ? `${players.length} ${players.length === 1 ? "person" : "people"} mapped`
    : status === "loading" ? "Loading room…" : "Room offline";

  return (
    <main className="landing">
      <header className="landing-masthead">
        <Brand />
        <a className="room-jump" href="#room-map">
          The room map
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="m3 3 10 10m-9 0h9V4" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </a>
      </header>

      <section className="landing-hero" aria-labelledby="game-title">
        <div className="hero-titles">
          <p className="landing-label">
            <span className="quadrant-key" aria-hidden="true"><i/><i/><i/><i/></span>
            12 moral dilemmas
          </p>
          <h1 id="game-title">Moral <em>Twin</em></h1>
        </div>
        <figure className="trolley-print">
          <img src="/illustrations/landing-trolley.webp"
            srcSet="/illustrations/landing-trolley-small.webp 720w, /illustrations/landing-trolley.webp 1440w"
            sizes="(max-width: 740px) 90vw, 55vw" width="1440" height="960" fetchPriority="high"
            alt="A red trolley approaches a fork in the railway, with a hand lever beside the tracks." />
          <figcaption>The trolley problem</figcaption>
        </figure>
        <div className="hero-details">
          <div className="hero-introduction">
            <p className="hero-intro">Meet your moral twin in this room.</p>
            <LandingPortrait />
          </div>
          <LandingActions />
        </div>
      </section>

      <section className="dilemma-previews" id="dilemmas" aria-labelledby="dilemmas-title">
        <h2 id="dilemmas-title">What would <em>you</em> do?</h2>
        {dilemmaPreviews.map(({ id, caption }) => (
          <figure key={id}>
            <Image src={`/illustrations/${id}.png`} alt="" width={160} height={160} unoptimized />
            <figcaption>{caption}</figcaption>
          </figure>
        ))}
      </section>

      <section className="landing-room" id="room-map" aria-labelledby="room-title">
        <div className="room-copy">
          <p className="landing-label">The room map</p>
          <h2 id="room-title">Where do <em>you</em> stand?</h2>
          <p className="room-intro">Rules or outcomes? Your people or everyone? See how your answers line up with the room and five philosophers.</p>
          <p className="room-count" data-status={status}><span aria-hidden="true" />{roomLabel}</p>
        </div>
        <div className="landing-chart">
          <MoralMap landing><PlayerDots players={players}/></MoralMap>
        </div>
        <div className="room-action"><LandingActions compact /></div>
      </section>
      <footer className="portrait-credit">
        Portrait by Peter Dasilva for the European Commission. © European Union, CC BY 4.0. Cropped and dithered.
      </footer>
      <ArrivalToast player={arrival}/>
    </main>
  );
}
