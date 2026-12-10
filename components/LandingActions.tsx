"use client";
import { useEffect, useState } from "react";
import { googleEnabled, signInForResult } from "@/lib/google";
import { Arrow } from "./Brand";
import { playAgain, readGame, readIdentity } from "@/lib/local";

export function LandingActions({ count, status }: { count: number; status: string }) {
  const [googleMessage, setGoogleMessage] = useState("");
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    const update = () => setFinished(readGame().phase === "done" && !!readIdentity());
    update();
    window.addEventListener("pageshow", update);
    return () => window.removeEventListener("pageshow", update);
  }, []);
  return <footer className="landing-actions">
    <a href={finished ? "/me" : "/play"} className="primary"><span>{finished ? "See where you stand" : "Pull the lever"}</span><Arrow /></a>
    <p className="fineprint">90 seconds · anonymous · {status === "offline" ? "room offline" : status === "loading" ? "loading room…" : count + (count === 1 ? " person mapped" : " people mapped")}</p>
    {!finished && googleEnabled && <button className="text-button replay-link" onClick={() => {
      void signInForResult().catch(() => setGoogleMessage("Couldn’t connect to Google. Try again when connected."));
    }}>Load a Google-saved result</button>}
    {googleMessage && <p role="status" className="fineprint">{googleMessage}</p>}
    {finished && <button className="text-button replay-link" onClick={playAgain}>Play again</button>}
  </footer>;
}
