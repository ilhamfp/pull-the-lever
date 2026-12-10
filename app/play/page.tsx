"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow, Brand, LeverIcon, Mark } from "@/components/Brand";
import { QUESTIONS, type Question } from "@/lib/questions";
import { bg, ink, position, quadrant } from "@/lib/game";
import { freshGame, readGame, writeGame, type Game } from "@/lib/local";

const actTitles = {
  classic: "The classic",
  news: "This actually happened",
  sg: "So Singapore",
  ai: "The machines",
};
const acts = Object.keys(actTitles) as Question["act"][];

function Progress({ index }: { index: number }) {
  return <div className="progress" aria-label={`Question ${index + 1} of ${QUESTIONS.length}`}>
    {acts.map(act => <span key={act}>{QUESTIONS.map((q, i) => q.act === act && <i key={q.id} className={i === index ? "current" : i < index ? "past" : ""} />)}</span>)}
  </div>;
}

export default function Play() {
  const [game, setGame] = useState<Game | null>(null);
  const focusTarget = useRef<HTMLHeadingElement>(null);
  useEffect(() => { setGame(readGame()); }, []);
  useEffect(() => {
    if (!game || game.phase !== "act") return;
    const timer = window.setTimeout(() => {
      const next = { ...game, phase: "question" } as const;
      writeGame(next);
      setGame(next);
    }, 1000);
    return () => clearTimeout(timer);
  }, [game]);
  useEffect(() => { focusTarget.current?.focus({ preventScroll: true }); }, [game]);

  function save(next: Game) { writeGame(next); setGame(next); }
  if (!game) return <main className="phone" aria-busy="true"><Brand /></main>;
  const q = QUESTIONS[game.index];
  const pos = position(game.answers);
  const shade = quadrant(pos);
  const style = { backgroundColor: bg(pos), color: ink(pos) };

  function answer(choice: number) {
    if (!game || game.phase !== "question") return;
    save({ ...game, answers: { ...game.answers, [q.id]: choice }, phase: "reveal" });
    navigator.vibrate?.(15);
  }

  function next() {
    if (!game || game.phase !== "reveal") return;
    const following = QUESTIONS[game.index + 1];
    if (!following) return save({ ...game, phase: "done" });
    save({ ...game, index: game.index + 1, phase: following.act !== q.act ? "act" : "question" });
  }

  if (game.phase === "done") return (
    <main className="game-bg" style={style}><div className="phone act-card">
      <Mark color={shade.color}/><h1>{shade.name}</h1><p>{shade.line}</p>
      <button className="primary" onClick={() => save(freshGame())}>Play again<Arrow/></button>
    </div></main>
  );
  return (
    <main className="game-bg" style={style}>
      {game.phase === "act" ? <div className="phone act-card" role="status">
        <Mark color={shade.color}/><p className="eyebrow">Act {acts.indexOf(q.act) + 1} / 4</p><h1>{actTitles[q.act]}</h1>
      </div> : <div className="phone play-inner">
        <header className="game-head"><Brand color={shade.color}/><span className="counter">{String(game.index + 1).padStart(2, "0")} / 12</span></header>
        <Progress index={game.index}/>
        <div className="question-block">
          <p className="eyebrow">Act {acts.indexOf(q.act) + 1} · {actTitles[q.act]}</p>
          <h1 ref={game.phase === "question" ? focusTarget : undefined} tabIndex={-1}>{q.prompt}</h1>
        </div>
        {game.phase === "question" ? <div className="choices">
          {q.options.map(([label,,, lever], i) => <button key={q.id + i} onClick={() => answer(i)} className="choice">
            {lever && <span className="kicker">{lever === "pull" && <LeverIcon/>}{lever === "pull" ? "Pull" : "Leave it"}</span>}
            {label}
          </button>)}
        </div> : <section className="reveal-sheet" aria-label="Answer reveal">
          <h2 ref={focusTarget} tabIndex={-1} className="eyebrow">You chose</h2>
          <p className="choice-summary">{q.options[game.answers[q.id]][0]}</p>
          <p className="reveal-copy">{q.reveal}</p>
          <button className="primary" onClick={next}>Next<Arrow /></button>
        </section>}
      </div>}
    </main>
  );
}
