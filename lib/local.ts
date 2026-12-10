import { QUESTIONS } from "./questions";
import type { Answers } from "./game";

const GAME_KEY = "pull-the-lever.game.v1";
export type Phase = "question" | "reveal" | "act" | "done";
export type Game = { index: number; phase: Phase; answers: Answers };
export const freshGame = (): Game => ({ index: 0, phase: "question", answers: {} });

let memory: Game | undefined;

export function readGame(): Game {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    if (!raw) return memory ?? freshGame();
    const saved = JSON.parse(raw) as Game;
    if (!Number.isInteger(saved.index) || saved.index < 0 || saved.index >= QUESTIONS.length) return freshGame();
    if (!["question", "act", "reveal", "done"].includes(saved.phase)) return freshGame();
    const count = saved.index + Number(saved.phase === "reveal" || saved.phase === "done");
    if (saved.phase === "done" && count !== QUESTIONS.length) return freshGame();
    const answers: Answers = {};
    for (const q of QUESTIONS.slice(0, count)) {
      const pick = saved.answers[q.id];
      if (pick !== 0 && pick !== 1) return freshGame();
      answers[q.id] = pick;
    }
    return { index: saved.index, phase: saved.phase, answers };
  } catch {
    return memory ?? freshGame();
  }
}

export function writeGame(game: Game) {
  memory = game;
  try { localStorage.setItem(GAME_KEY, JSON.stringify(game)); } catch { /* In-memory play still works. */ }
}
