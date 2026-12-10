"use client";

import { useEffect, useRef, useState } from "react";
import { QuestionIllustration } from "@/components/QuestionIllustration";
import { Arrow, Brand, Mark } from "@/components/Brand";
import { RoomSplit } from "@/components/RoomSplit";
import { ResetProgress } from "@/components/ResetProgress";
import { saveResponses } from "@/lib/room";
import { QUESTIONS, type Question } from "@/lib/questions";
import { bg, ink, position, quadrant } from "@/lib/game";
import { readGame, resetGame, writeGame, type Game } from "@/lib/local";

const actTitles = {
  classic: "The classic",
  news: "This actually happened",
  sg: "So Singapore",
  ai: "The machines",
};
const acts = Object.keys(actTitles) as Question["act"][];

function Progress({ index }: { index: number }) {
  return <div className="progress" aria-hidden="true">
    {acts.map(act => <span key={act}>{QUESTIONS.map((q, i) => q.act === act && <i key={q.id} className={i === index ? "current" : i < index ? "past" : ""} />)}</span>)}
  </div>;
}

export default function Play() {
  const [game, setGame] = useState<Game | null>(null);
  const focusTarget = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const saved = readGame();
    if (saved.phase === "done") window.location.replace("/finish");
    else {
      setGame(saved);
      const catchUp = () => { void saveResponses(readGame().answers).catch(() => {}); };
      catchUp();
      window.addEventListener("online", catchUp);
      return () => window.removeEventListener("online", catchUp);
    }
  }, []);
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
  const choice = game.answers[q.id];
  const isReveal = game.phase === "reveal";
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
    if (!following) {
      save({ ...game, phase: "done" });
      window.location.assign("/finish");
      return;
    }
    save({ ...game, index: game.index + 1, phase: following.act !== q.act ? "act" : "question" });
  }

  return (
    <main className="game-bg" style={style}>
      {game.phase === "act" ? <div className="phone act-card" role="status">
        <Mark color={shade.color}/><p className="eyebrow">Act {acts.indexOf(q.act) + 1} / 4</p><h1>{actTitles[q.act]}</h1>
      </div> : <div className="phone play-inner">
        <header className="game-head">
          <Brand color={shade.color}/>
          <ResetProgress onReset={() => setGame(resetGame())}/>
        </header>
        <div className="flex items-center justify-between gap-3">
          <Progress index={game.index}/>
          <span className="counter"><span className="sr-only">Question </span>{String(game.index + 1).padStart(2, "0")} / {QUESTIONS.length}</span>
        </div>
        <div className="question-block">
          <QuestionIllustration key={q.id} id={q.id}/>
          <h1 key={`${q.id}-${game.phase}`} ref={focusTarget} tabIndex={-1}>
            {isReveal ? q.options[choice].outcome : q.prompt}
          </h1>
          {isReveal && <RoomSplit questionId={q.id} pick={choice} />}
        </div>
        {isReveal ? <div className="reveal-actions">
          <details className="dilemma-context">
            <summary>Behind the dilemma</summary>
            <p>{q.reveal}</p>
            {q.sources?.map(url => <a key={url} href={url} target="_blank" rel="noreferrer" className="source-link">
              Source · {new URL(url).hostname.replace(/^www\./, "")}
            </a>)}
          </details>
          <button className="primary" onClick={next}>{game.index === QUESTIONS.length - 1 ? "See my result" : "Next"}<Arrow /></button>
        </div> : game.phase === "question" && <div className="choices">
          {q.options.map(({ label }, i) => <button key={q.id + i} onClick={() => answer(i)} className="choice">
            {label}
          </button>)}
        </div>}
      </div>}
    </main>
  );
}
