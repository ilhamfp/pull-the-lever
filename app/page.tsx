import Image from "next/image";
import { Brand } from "@/components/Brand";
import { LandingActions } from "@/components/LandingActions";
import { LandingPortrait } from "@/components/LandingPortrait";
import { LandingRoom } from "@/components/LandingRoom";
import "./landing.css";

const moreDilemmas = [
  { id: "news-sg-scam-mule", caption: "Give a teenage scam mule probation?" },
  { id: "news-sg-lorries", caption: "Ban lorry rides for workers?" },
  { id: "sg-jaywalk-2am", caption: "Cross on red at 2 a.m.?" },
  { id: "sg-mrt-gantry-toddler", caption: "Open the MRT gate so Dad can pass his toddler to Grandma?" },
  { id: "sg-hire-local-vs-foreigner", caption: "Hire locally or hire the stronger candidate?" },
  { id: "sg-bonus-parents-vs-strangers", caption: "Give your bonus to family or pay for a stranger’s treatment?" },
  { id: "ai-deceptive-launch", caption: "Launch an AI that deceived its testers?" },
  { id: "ai-military-redline", caption: "Allow autonomous weapons to keep a military contract?" },
  { id: "ai-pause", caption: "Pause AI research if it means delaying a cure?" },
];

export default function Home() {
  return (
    <main className="landing">
      <header className="landing-masthead">
        <Brand />
        <a className="room-jump" href="#room-map">
          Room map
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="m3 3 10 10m-9 0h9V4" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </a>
      </header>

      <section className="landing-hero" aria-labelledby="game-title">
        <div className="hero-copy">
          <h1 id="game-title">Find your <em>moral twin.</em></h1>
          <p className="hero-intro">Answer 12 dilemmas to map your values and find your closest match in the room.</p>
          <LandingActions />
        </div>
        <img className="map-print" src="/illustrations/preference-map.webp"
          srcSet="/illustrations/preference-map-small.webp 640w, /illustrations/preference-map.webp 1280w"
          sizes="(max-width: 680px) 90vw, (max-width: 1400px) 50vw, 700px"
          width="1280" height="853" fetchPriority="high"
          alt="An example preference map. Two nearby pins mark you and your twin. One axis weighs rules against outcomes, the other weighs your own people against everyone equally." />
      </section>

      <section className="dilemma-section" id="dilemmas" aria-labelledby="dilemmas-title">
        <h2 id="dilemmas-title">What would <em>you</em> do?</h2>
        <div className="featured-dilemmas">
          <figure>
            <div className="dilemma-art trolley-art">
              <Image src="/illustrations/landing-trolley-small.webp" alt="" width={720} height={480} unoptimized />
            </div>
            <figcaption>Sacrifice one life to save five?</figcaption>
          </figure>
          <figure>
            <div className="dilemma-art ceo-art"><LandingPortrait /></div>
            <figcaption>Keep a CEO with a conflict of interest?</figcaption>
          </figure>
          <figure>
            <div className="dilemma-art ai-art">
              <Image src="/illustrations/ai-welfare-shutdown.png" alt="" width={768} height={768} unoptimized />
            </div>
            <figcaption>Unplug an AI that begs to stay online?</figcaption>
          </figure>
        </div>
        <details className="preview-disclosure">
          <summary>More dilemmas</summary>
          <div className="dilemma-previews">
            {moreDilemmas.map(({ id, caption }) => (
              <figure key={id}>
                <Image src={`/illustrations/${id}.png`} alt="" width={160} height={160} unoptimized />
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
          <LandingActions placement="gallery" />
        </details>
        <a className="portrait-credit" href="/photos/jensen-credit.txt">Jensen portrait credit</a>
      </section>
      <LandingRoom />
    </main>
  );
}
