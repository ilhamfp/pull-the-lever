"use client";
import { useEffect, useRef, useState } from "react";
import { googleEnabled, restoreGoogleResult } from "@/lib/google";
import { GoogleSave } from "@/components/GoogleSave";
import { Arrow, Brand } from "@/components/Brand";
import { ResultMap } from "@/components/ResultMap";
import { Percentiles } from "@/components/Percentiles";
import { RoomStats } from "@/components/RoomStats";
import { ArrivalToast } from "@/components/PlayerDots";
import { seedName } from "@/components/MoralMap";
import { SEEDS, agreement, position, quadrant, specialTitle, twinAndOpposite, type Answers, type Dot } from "@/lib/game";
import { playAgain, readGame, readIdentity, writeIdentity, type Game, type Identity } from "@/lib/local";
import { saveResult, type RoomPlayer } from "@/lib/room";
import { useRoom } from "@/lib/use-room";

function matchRoom(me: Dot, others: RoomPlayer[]) {
  const real = twinAndOpposite(me, others);
  if (real.twin && real.opposite) return real;
  const philosophers = twinAndOpposite(me, SEEDS);
  return { twin: real.twin ?? philosophers.twin, opposite: philosophers.opposite };
}

function MatchCard({ dot, label, answers }: { dot: Dot | null; label: string; answers: Answers }) {
  if (!dot) return null;
  const real = "profile" in dot ? dot as RoomPlayer : null;
  const name = real ? real.profile?.nickname ?? "Anonymous player" : seedName(dot.id);
  const match = dot.answers && agreement(answers, dot.answers);
  return <section className="match">
    <p className="eyebrow">{label}</p><h2>{name}</h2><p>{quadrant(dot).name}</p>
    <small>{match ? `Agreed on ${match.same}/${match.total}` : "Philosopher"}</small>
  </section>;
}

export function MyMap() {
  const [result, setResult] = useState<{ game: Game; identity: Identity } | null>(null);
  const [restoreMessage, setRestoreMessage] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const { players, arrival, status } = useRoom("matches");
  const [shareMessage, setShareMessage] = useState("");
  useEffect(() => {
    if (googleEnabled && new URLSearchParams(location.search).get("restore") === "1") {
      let active = true;
      void restoreGoogleResult().then(found => {
        if (!active) return;
        if (found) location.replace("/me");
        else setRestoreMessage("This Google account has no completed game yet.");
      }).catch(() => { if (active) setRestoreMessage("Couldn’t load your Google-saved result."); });
      return () => { active = false; };
    }
    const game = readGame(), identity = readIdentity();
    if (game.phase !== "done") window.location.replace("/play");
    else if (!identity) window.location.replace("/finish");
    else setResult({ game, identity });
  }, []);

  async function sync(game: Game, identity: Identity) {
    if (busy.current) return;
    busy.current = true; setSaving(true);
    try {
      const roomId = await saveResult(game.answers, identity);
      const saved = { ...identity, roomId, pending: false, confirmedPublic: identity.isPublic };
      writeIdentity(saved);
      setResult({ game, identity: saved });
    } catch { /* Local result remains available for retry. */ }
    finally { busy.current = false; setSaving(false); }
  }

  const pending = result && (!result.identity.roomId || result.identity.pending);
  useEffect(() => {
    if (!result || !pending) return;
    const retry = () => { void sync(result.game, result.identity); };
    if (navigator.onLine) retry();
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [result, pending]);

  if (restoreMessage) return <main className="phone recovery"><Brand/><h1>{restoreMessage}</h1>
    <button className="primary" onClick={() => location.reload()}>Try again</button>
    <a className="text-button" href="/">Back to the map</a>
  </main>;
  if (!result) return <main className="phone" aria-busy="true"><Brand/></main>;
  const {game, identity} = result;
  const me = { ...position(game.answers), id: identity.roomId ?? "me" };
  const q = quadrant(me), title = specialTitle(game.answers);
  const others = players.filter(p => p.id !== me.id);
  const { twin, opposite } = matchRoom(me, others);
  const tapped = others.find(p => p.id === selected && p.profile);
  const agreed = tapped?.answers && agreement(game.answers, tapped.answers);
  const confirmedPublic = pending ? identity.confirmedPublic : identity.isPublic;
  let visibilityLabel = confirmedPublic ? "Visible to the room" : "Hidden";
  if (pending) {
    visibilityLabel = identity.isPublic ? "Waiting to show in the room" : "Hiding when connected";
    if (saving) visibilityLabel = identity.isPublic ? "Making visible…" : "Hiding…";
  }
  function toggleVisibility() {
    if (busy.current) return;
    const updated = { ...identity, isPublic: !identity.isPublic, confirmedPublic, pending: true };
    writeIdentity(updated);
    setResult({ game, identity: updated });
  }
  async function share() {
    const text = `My archetype in Moral Twin is ${q.name}.${title ? ` I earned the ${title.name} badge.` : ""}`;
    const message = `${text} ${location.origin}`;
    const payload = { title: "Moral Twin", text, url: location.origin };
    if (navigator.share && (!navigator.canShare || navigator.canShare(payload))) {
      try {
        await navigator.share(payload);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(message);
      setShareMessage("Result copied.");
    } catch {
      setShareMessage(message);
    }
  }

  return <main><div className="phone me-inner">
    <header className="masthead"><Brand color={q.color}/></header>
    <section className="my-result">
      {title && <p className="title-badge">{title.name}</p>}
      <p className="eyebrow">{identity.nickname}</p><h1>{q.name}</h1><p>{q.line}</p>
    </section>
    <a className="primary" href="https://supabase.com/builderday/city/singapore/p/moral-twin"
      target="_blank" rel="noopener noreferrer">
      <span>
        <span className="eyebrow block">Supabase Builder Day · Singapore</span>
        Vote for Moral Twin<span className="sr-only"> (opens in a new tab)</span>
      </span>
      <Arrow/>
    </a>
    {pending && <div className="save-status">
      <p role="status">{saving ? "Saving to the room…" : "Saved on this phone. Room save pending."}</p>
      <button className="text-button" disabled={saving} onClick={() => void sync(game, identity)}>Retry</button>
    </div>}
    <div className="my-chart"><ResultMap me={me} identity={identity} twin={twin} opposite={opposite} players={others} onSelect={setSelected}/></div>
    {tapped?.profile && agreed && <section className="dot-info" aria-live="polite">
      <div><h2>{tapped.profile.nickname}</h2><p>{quadrant(tapped).name}</p><p>You agreed on {agreed.same}/{agreed.total}</p></div>
      <button className="text-button" onClick={() => setSelected(null)}>Close</button>
    </section>}
    <div className="match-pair">
      <MatchCard label="Moral twin" dot={twin} answers={game.answers}/>
      <MatchCard label="Moral opposite" dot={opposite} answers={game.answers}/>
    </div>
    <Percentiles me={me} room={status === "offline" && !others.length ? SEEDS : others} reference={status === "offline" && !others.length ? "the philosophers" : "the room"}/>
    {status === "ready" && !others.length && <p className="room-note">Your room percentiles appear when another player lands.</p>}
    {status === "offline" && <p className="room-note">Room updates will resume when connected.</p>}
    <RoomStats players={players}/>
    <button className="visibility-chip" role={confirmedPublic === undefined ? undefined : "switch"} aria-label="Show my name and photo on the room map" aria-describedby="visibility-status" aria-checked={confirmedPublic} disabled={saving} onClick={toggleVisibility}>
      <span aria-hidden="true">{confirmedPublic ? "●" : "○"}</span><span id="visibility-status" aria-live="polite">{visibilityLabel}</span>
    </button>
    {googleEnabled && identity.roomId && !pending && <GoogleSave roomId={identity.roomId}/>}
    <div className="map-actions"><button className="text-button" onClick={share}>Share</button><button className="text-button" disabled={saving} onClick={playAgain}>Play again</button></div>
    {shareMessage && <p role="status">{shareMessage}</p>}
    <ArrivalToast player={arrival?.id === me.id ? undefined : arrival}/>
  </div></main>;
}
