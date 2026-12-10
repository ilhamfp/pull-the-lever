"use client";
import { useEffect, useState } from "react";
import { loadRoom, type RoomPlayer } from "./room";
import { supabase } from "./supabase";

export function useRoom() {
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "offline">("loading");
  const [arrivalId, setArrivalId] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) { setStatus("offline"); return; }
    let active = true, fetching = false, again = false;
    let known: Set<string> | null = null;
    let toastTimer: ReturnType<typeof setTimeout>;
    async function refresh() {
      if (!active) return;
      if (fetching) { again = true; return; }
      fetching = true;
      try {
        const next = await loadRoom();
        if (!active) return;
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
        if (active) setStatus("offline");
      } finally {
        fetching = false;
        if (again && active) { again = false; void refresh(); }
      }
    }

    const channel = supabase.channel("moral-room")
      .on("postgres_changes", { event: "*", schema: "public", table: "players" }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, refresh)
      .subscribe(state => { if (state === "SUBSCRIBED") void refresh(); });
    void refresh();
    const poll = setInterval(refresh, 10_000);
    const visible = () => { if (!document.hidden) void refresh(); };
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("online", refresh);
    return () => {
      active = false;
      clearInterval(poll); clearTimeout(toastTimer);
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("online", refresh);
      void supabase!.removeChannel(channel);
    };
  }, []);
  return { players, status, arrival: players.find(p => p.id === arrivalId) };
}
