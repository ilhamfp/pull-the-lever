"use client";
import { useEffect, useState } from "react";
import { loadRoom, roomVersion, type RoomPlayer, type RoomView } from "./room";
import { supabase } from "./supabase";

export function useRoom(view: RoomView = "markers") {
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "offline">("loading");
  const [arrivalId, setArrivalId] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) { setStatus("offline"); return; }
    let active = true, fetching = false, again = false;
    let known: Set<string> | null = null;
    let toastTimer: ReturnType<typeof setTimeout>;
    let version: string | null = null;
    async function refresh(checkVersion = false) {
      if (!active || document.hidden) return;
      if (fetching) {
        if (!checkVersion) again = true;
        return;
      }
      fetching = true;
      try {
        if (checkVersion && version !== null && await roomVersion() === version) return;
        if (!active || document.hidden) return;
        const { players: next, version: nextVersion } = await loadRoom(view);
        if (!active) return;
        version = nextVersion;
        const previous = known;
        const arrival = previous && next.find(p => !previous.has(p.id));
        known = new Set(next.map(p => p.id));
        setPlayers(next); setStatus("ready");
        if (arrival) {
          clearTimeout(toastTimer);
          setArrivalId(arrival.id);
          toastTimer = setTimeout(() => setArrivalId(null), 4000);
        }
      } catch {
        version = null;
        if (active) setStatus("offline");
      } finally {
        fetching = false;
        if (again && active) { again = false; void refresh(); }
      }
    }

    const reload = () => { void refresh(); };
    const checkForChanges = () => { void refresh(true); };
    const channel = supabase.channel("moral-room")
      .on("postgres_changes", { event: "*", schema: "public", table: "players" }, reload)
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, reload)
      .subscribe(state => { if (state === "SUBSCRIBED") checkForChanges(); });
    void refresh();
    const poll = setInterval(checkForChanges, 10_000);
    document.addEventListener("visibilitychange", checkForChanges);
    window.addEventListener("online", checkForChanges);
    return () => {
      active = false;
      clearInterval(poll); clearTimeout(toastTimer);
      document.removeEventListener("visibilitychange", checkForChanges);
      window.removeEventListener("online", checkForChanges);
      void supabase!.removeChannel(channel);
    };
  }, [view]);
  return { players, status, arrival: players.find(p => p.id === arrivalId) };
}
