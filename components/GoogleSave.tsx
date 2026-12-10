"use client";
import { useEffect, useState } from "react";
import { linkGoogle } from "@/lib/google";
import { supabase } from "@/lib/supabase";

export function GoogleSave({ roomId }: { roomId: string }) {
  const [available, setAvailable] = useState(false);
  const [linked, setLinked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setAvailable(session?.user.id === roomId);
      setLinked(!!session?.user.identities?.some(identity => identity.provider === "google"));
    });
    const params = new URLSearchParams(location.hash.slice(1));
    const code = new URLSearchParams(location.search).get("error_code") ?? params.get("error_code");
    if (code) setMessage(code === "identity_already_exists"
      ? "That Google account already has a player. This result is still on your phone."
      : "Google save was interrupted. Your result is still on your phone.");
    return () => data.subscription.unsubscribe();
  }, [roomId]);

  async function save() {
    setBusy(true); setMessage("");
    try { await linkGoogle(roomId); }
    catch { setBusy(false); setMessage("Couldn’t connect to Google. Try again when connected."); }
  }

  if (!available) return null;
  return <div>
    {linked ? <p className="room-note">Saved with Google</p> :
      <button className="text-button" onClick={save} disabled={busy}>{busy ? "Opening Google…" : "Save with Google"}</button>}
    {message && <p className="room-note" role="status">{message}</p>}
  </div>;
}
