import { LandingActions } from "@/components/LandingActions";
import { Brand } from "@/components/Brand";
import { MoralMap } from "@/components/MoralMap";

export default function Home() {
  return (
    <main className="landing">
      <div className="phone landing-inner">
        <header className="masthead"><Brand /><span className="color-key" aria-hidden="true"><i/><i/><i/><i/></span></header>
        <div className="landing-chart"><MoralMap landing /></div>
        <section className="landing-copy">
          <h1>Where do<br/><em>you</em> stand?</h1>
          <p>12 moral dilemmas. Land on the map.<br/>Meet your moral twin in this room.</p>
        </section>
        <LandingActions />
      </div>
    </main>
  );
}
