import type { Answers } from "./game";
import type { Identity } from "./local";

const SLOT_KEY = "pull-the-lever.player-slot";
const PENDING_PREFIX = "pull-the-lever.pending-result.";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

export function readPlayerSlot() {
  try { return localStorage.getItem(SLOT_KEY) ?? "original"; }
  catch { return "original"; }
}

// Keep each open page attached to the player who opened it.
export const playerSlot = readPlayerSlot();

export function authStorageKey(slot: string) {
  if (!url) return undefined;
  // The original slot uses the SDK's default key to keep existing players signed in.
  const original = `sb-${new URL(url).hostname.split(".")[0]}-auth-token`;
  return slot === "original" ? original : `${original}-${slot}`;
}

function forgetSession(slot: string) {
  const key = authStorageKey(slot);
  if (!key) return;
  for (const suffix of ["", "-user", "-code-verifier"]) localStorage.removeItem(key + suffix);
}

export type PendingResult = { answers: Answers; identity: Identity };

export function startNextPlayer(answers: Answers, identity: Identity | null) {
  const pending = url && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
    identity && (!identity.roomId || identity.pending);
  if (pending) localStorage.setItem(PENDING_PREFIX + playerSlot, JSON.stringify({ answers, identity }));
  localStorage.setItem(SLOT_KEY, crypto.randomUUID());
  if (!pending) forgetSession(playerSlot);
}

export function pendingSlots(): string[] {
  try {
    return Object.keys(localStorage).filter(key => key.startsWith(PENDING_PREFIX))
      .map(key => key.slice(PENDING_PREFIX.length)).filter(slot => slot !== readPlayerSlot());
  } catch { return []; }
}

export function readPendingResult(slot: string): PendingResult | null {
  return JSON.parse(localStorage.getItem(PENDING_PREFIX + slot) ?? "null");
}

export function finishPendingResult(slot: string) {
  localStorage.removeItem(PENDING_PREFIX + slot);
  forgetSession(slot);
}
