"use client";
import { useRoom } from "@/lib/use-room";
import { ArrivalToast, PlayerDots } from "@/components/PlayerDots";
import { LandingActions } from "@/components/LandingActions";
import { Brand } from "@/components/Brand";
import { MoralMap } from "@/components/MoralMap";

export default function Home() {
  const { players, arrival, status } = useRoom();
  return (
    <main className="landing">
      <div className="phone landing-inner">
        <header className="masthead"><Brand /><span className="color-key" aria-hidden="true"><i/><i/><i/><i/></span></header>
        <div className="landing-chart"><MoralMap landing><PlayerDots players={players}/></MoralMap></div>
        <section className="landing-copy">
          <h1>Where do<br/><em>you</em> stand?</h1>
          <p>12 moral dilemmas. Land on the map.<br/>Meet your moral twin in this room.</p>
        </section>
        <LandingActions count={players.length} status={status}/>
        <ArrivalToast player={arrival}/>
      </div>
    </main>
  );
}
