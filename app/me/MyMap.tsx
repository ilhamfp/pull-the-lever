"use client";
import { useEffect, useState } from "react";
import { SaveStatus } from "@/components/SaveStatus";
import { Brand } from "@/components/Brand";
import { ResultMap } from "@/components/ResultMap";
import { Percentiles } from "@/components/Percentiles";
import { seedName } from "@/components/MoralMap";
import { SEEDS, position, quadrant, specialTitle, twinAndOpposite } from "@/lib/game";
import { playAgain, readGame, readIdentity, type Game, type Identity } from "@/lib/local";

export function MyMap() {
  const [result, setResult] = useState<{ game: Game; identity: Identity } | null>(null);
  useEffect(() => {
    const game = readGame(), identity = readIdentity();
    if (game.phase !== "done") window.location.replace("/play");
    else if (!identity) window.location.replace("/finish");
    else setResult({ game, identity });
  }, []);
  if (!result) return <main className="phone" aria-busy="true"><Brand/></main>;
  const {game, identity} = result;
  const me = { ...position(game.answers), id: "me" };
  const q = quadrant(me), title = specialTitle(game.answers);
  const { twin, opposite } = twinAndOpposite(me, SEEDS);
  return <main><div className="phone me-inner">
    <header className="masthead"><Brand color={q.color}/></header>
    <section className="my-result">
      {title && <p className="title-badge">{title.name}</p>}
      <p className="eyebrow">{identity.nickname}</p><h1>{q.name}</h1><p>{q.line}</p>
    </section>
    <SaveStatus answers={game.answers} identity={identity}/>
    <div className="my-chart"><ResultMap me={me} identity={identity} twin={twin} opposite={opposite}/></div>
    <div className="match-pair">
      {[twin, opposite].map((dot, i) => dot && <section key={dot.id} className="match">
        <p className="eyebrow">{i ? "Moral opposite" : "Moral twin"}</p>
        <h2>{seedName(dot.id)}</h2><p>{quadrant(dot).name}</p><small>Philosopher</small>
      </section>)}
    </div>
    <Percentiles me={me} room={SEEDS} reference="the philosophers"/>
    <button className="text-button" onClick={playAgain}>Play again</button>
  </div></main>;
}
