"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Arrow, Brand } from "@/components/Brand";
import { ResultMap } from "@/components/ResultMap";
import { ResetProgress } from "@/components/ResetProgress";
import { Percentiles } from "@/components/Percentiles";
import { SEEDS, position, quadrant, specialTitle } from "@/lib/game";
import { playAgain, readGame, readIdentity, writeIdentity, type Game } from "@/lib/local";
import { useRoom } from "@/lib/use-room";
import { supabase } from "@/lib/supabase";
import { saveResult } from "@/lib/room";
import { ditherSelfie } from "@/lib/avatar";

export function Finish() {
  const { players, status } = useRoom();
  const [myId, setMyId] = useState<string>();
  useEffect(() => { void supabase?.auth.getSession().then(({data}) => setMyId(data.session?.user.id)); }, []);
  const [game, setGame] = useState<Game | null>(null);
  const [showSheet, setShowSheet] = useState(false);
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [isPublic, setPublic] = useState(true);
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [placing, setPlacing] = useState(false);
  const photoRequest = useRef(0);
  const nameInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const saved = readGame();
    if (saved.phase !== "done") { window.location.replace("/play"); return; }
    if (readIdentity()) { window.location.replace("/me"); return; }
    setGame(saved);
    const timer = setTimeout(() => setShowSheet(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  async function choosePhoto(file?: File) {
    if (!file) return;
    const request = ++photoRequest.current;
    setPhotoError(""); setProcessing(true);
    try {
      const png = await ditherSelfie(file);
      if (request === photoRequest.current) setAvatar(png);
    } catch {
      if (request === photoRequest.current) setPhotoError("Couldn’t read that photo. Try another or continue without it.");
    } finally {
      if (request === photoRequest.current) setProcessing(false);
    }
  }

  async function place(event: FormEvent) {
    event.preventDefault();
    if (!game || placing) return;
    const name = nickname.trim();
    if (!name || Array.from(name).length > 20) {
      setError("Enter a name between 1 and 20 characters.");
      nameInput.current?.focus(); return;
    }
    try {
      const identity = { nickname: name, avatar, isPublic };
      writeIdentity(identity);
      setPlacing(true);
      const timeout = AbortSignal.timeout(4000);
      const roomId = await Promise.race([
        saveResult(game.answers, identity).catch(() => null),
        new Promise<null>(resolve => timeout.addEventListener("abort", () => resolve(null), { once: true })),
      ]);
      if (roomId) writeIdentity({ ...identity, roomId });
      window.location.replace("/me");
    } catch { setPlacing(false); setError("Your phone couldn’t save your result. Allow site storage and try again."); }
  }
  if (!game) return <main className="phone" aria-busy="true"><Brand/></main>;
  const me = position(game.answers), q = quadrant(me), title = specialTitle(game.answers);
  return <main className="result-bg" style={{ backgroundColor: q.color, color: q.ink }}>
    <div className="phone result-inner">
      <header className="masthead">
        <Brand color={q.color}/>
        <ResetProgress onReset={playAgain} disabled={placing}/>
      </header>
      {!showSheet ? <section className="result-intro">
        <ResultMap me={me} reveal/>
        {title && <p className="title-badge">{title.name}</p>}
        <h1 className="type-in">{q.name}</h1>
        <Percentiles me={me} room={status === "ready" ? players.filter(p => p.id !== myId) : SEEDS} reference={status === "ready" ? "the room" : "the philosophers"}/>
      </section> : <section className="identity-wrap">
        {title && <p className="title-badge">{title.name}</p>}
        <p className="result-name">{q.name}</p>
        <form className="identity-sheet" onSubmit={place} noValidate>
          <h1>Put yourself on the map</h1>
          <label htmlFor="nickname">Name</label>
          <input disabled={placing} ref={nameInput} id="nickname" value={nickname} required maxLength={20} autoComplete="nickname" aria-invalid={!!error} aria-describedby={error ? "name-error" : undefined} onChange={e => {setNickname(e.target.value);setError("");}}/>
          {error && <p id="name-error" role="alert">{error}</p>}
          <label className="photo-label" htmlFor="selfie">
            {avatar ? <img src={avatar} width="48" height="48" alt="Dithered selfie preview"/> : <span className="photo-plus" aria-hidden="true">+</span>}
            <span>{processing ? "Processing selfie…" : avatar ? "Change selfie" : "Add a selfie"} <small>Optional</small></span>
            <input disabled={placing} type="file" id="selfie" accept="image/*" capture="user" onChange={e => void choosePhoto(e.target.files?.[0])}/>
          </label>
          {photoError && <p role="alert">{photoError}</p>}
          <label className="toggle-row"><input disabled={placing} type="checkbox" checked={isPublic} onChange={e=>setPublic(e.target.checked)}/><span>Show my name and photo on the room map</span></label>
          <button disabled={processing || placing} className="primary">{placing ? "Placing…" : "Place me on the map"}<Arrow/></button>
        </form>
      </section>}
    </div>
  </main>;
}
