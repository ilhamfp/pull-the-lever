import { QUESTIONS } from "./questions";
import type { Answers } from "./game";
import { playerSlot, readPlayerSlot, startNextPlayer } from "./replays";

const GAME_KEY = "pull-the-lever.game.v2";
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
  if (readPlayerSlot() !== playerSlot) return;
  memory = game;
  try { localStorage.setItem(GAME_KEY, JSON.stringify(game)); } catch { /* In-memory play still works. */ }
}

export type Identity = {
  roomId?: string;
  pending?: boolean;
  confirmedPublic?: boolean;
  nickname: string;
  avatar: string | null;
  isPublic: boolean;
};

const IDENTITY_KEY = "pull-the-lever.identity.v2";
export function readIdentity(): Identity | null {
  try {
    const data = JSON.parse(localStorage.getItem(IDENTITY_KEY) ?? "null");
    if (!data || typeof data.nickname !== "string" || !data.nickname.trim() || typeof data.isPublic !== "boolean") return null;
    return {
      confirmedPublic: typeof data.confirmedPublic === "boolean" ? data.confirmedPublic : undefined,
      pending: data.pending === true,
      roomId: typeof data.roomId === "string" ? data.roomId : undefined,
      nickname: data.nickname,
      isPublic: data.isPublic,
      avatar: typeof data.avatar === "string" && data.avatar.startsWith("data:image/png;base64,") ? data.avatar : null,
    };
  } catch { return null; }
}

export function writeIdentity(identity: Identity) {
  if (readPlayerSlot() !== playerSlot) return;
  localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
}

export function resetGame(): Game {
  if (readPlayerSlot() !== playerSlot) {
    window.location.replace("/play");
    return freshGame();
  }
  try { localStorage.removeItem(IDENTITY_KEY); } catch { /* Storage may be unavailable. */ }
  const game = freshGame();
  writeGame(game);
  return game;
}

export function playAgain() {
  if (readPlayerSlot() === playerSlot) {
    try {
      startNextPlayer(readGame().answers, readIdentity());
      localStorage.removeItem(IDENTITY_KEY);
      localStorage.setItem(GAME_KEY, JSON.stringify(freshGame()));
      memory = undefined;
    } catch {
      window.alert("Your device couldn’t start the next game. Check that site storage is available and try again.");
      return;
    }
  }
  window.location.replace("/play");
}
