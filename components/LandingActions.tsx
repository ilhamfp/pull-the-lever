"use client";
import { useEffect, useState } from "react";
import { googleEnabled, signInForResult } from "@/lib/google";
import { Arrow } from "./Brand";
import { playAgain, readGame, readIdentity } from "@/lib/local";

export function LandingActions({ compact = false }: { compact?: boolean }) {
  const [googleMessage, setGoogleMessage] = useState("");
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    const update = () => setFinished(readGame().phase === "done" && !!readIdentity());
    update();
    window.addEventListener("pageshow", update);
    return () => window.removeEventListener("pageshow", update);
  }, []);

  const label = finished ? "See where you stand" : compact ? "Find my place" : "Pull the lever";
  return (
    <div className="landing-actions">
      <a href={finished ? "/me" : "/play"} className={compact ? "room-play" : "landing-play"}>
        {label}<Arrow />
      </a>
      {!compact && <>
        <p className="play-notes">90 seconds <span aria-hidden="true">·</span> Anonymous</p>
        {!finished && googleEnabled && <button className="text-button replay-link" onClick={() => {
          void signInForResult().catch(() => setGoogleMessage("Couldn’t connect to Google. Try again when connected."));
        }}>Load a Google-saved result</button>}
        {googleMessage && <p role="status">{googleMessage}</p>}
        {finished && <button className="text-button" onClick={playAgain}>Play again</button>}
      </>}
    </div>
  );
}
