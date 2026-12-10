"use client";
import { useEffect, useState } from "react";
import { googleEnabled, signInForResult } from "@/lib/google";
import { Arrow } from "./Brand";
import { playAgain, readGame, readIdentity } from "@/lib/local";

export function LandingActions({ placement = "hero" }: { placement?: "hero" | "gallery" }) {
  const startLabel = placement === "gallery" ? "Pull the lever" : "Start game";
  const [googleMessage, setGoogleMessage] = useState("");
  const [action, setAction] = useState({ label: startLabel, href: "/play" });
  useEffect(() => {
    const update = () => {
      const game = readGame();
      if (game.phase === "done") {
        setAction({ label: "View my result", href: readIdentity() ? "/me" : "/finish" });
      } else {
        setAction({ label: Object.keys(game.answers).length ? "Continue game" : startLabel, href: "/play" });
      }
    };
    update();
    window.addEventListener("pageshow", update);
    return () => window.removeEventListener("pageshow", update);
  }, [startLabel]);

  const playLink = <a href={action.href} className="landing-play">{action.label}<Arrow /></a>;
  if (placement === "gallery") return playLink;
  const finished = action.href !== "/play";
  return (
    <div className="landing-actions">
      {playLink}
      {!finished && googleEnabled && <button className="text-button replay-link" onClick={() => {
        void signInForResult().catch(() => setGoogleMessage("Couldn’t connect to Google. Try again when connected."));
      }}>Load a Google-saved result</button>}
      {googleMessage && <p role="status">{googleMessage}</p>}
      {finished && <button className="text-button" onClick={playAgain}>Play again</button>}
    </div>
  );
}
