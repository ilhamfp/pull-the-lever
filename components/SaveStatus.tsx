"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Answers } from "@/lib/game";
import { type Identity, writeIdentity } from "@/lib/local";
import { saveResult } from "@/lib/room";

export function SaveStatus({ answers, identity }: { answers: Answers; identity: Identity }) {
  const [state, setState] = useState(identity.roomId ? "saved" : "pending");
  const busy = useRef(false);
  const retry = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setState("saving");
    try {
      const roomId = await saveResult(answers, identity);
      writeIdentity({ ...identity, roomId });
      setState("saved");
    } catch { setState("pending"); }
    finally { busy.current = false; }
  }, [answers, identity]);
  useEffect(() => {
    if (state !== "pending") return;
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [state, retry]);
  if (state === "saved") return null;
  return <div className="save-status">
    <p role="status">{state === "saving" ? "Saving to the room…" : "Saved on this phone. Room save pending."}</p>
    <button className="text-button" disabled={state === "saving"} onClick={retry}>Retry</button>
  </div>;
}
