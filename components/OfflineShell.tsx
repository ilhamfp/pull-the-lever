"use client";
import { useEffect } from "react";
import { pendingSlots, playerSlot, readPlayerSlot } from "@/lib/replays";

export function OfflineShell() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const sync = () => {
      if (navigator.onLine && pendingSlots().length) {
        void import("@/lib/room").then(room => room.syncPreviousPlayers()).catch(() => {});
      }
    };
    const checkPlayer = () => {
      if (readPlayerSlot() !== playerSlot) window.location.reload();
    };
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("pageshow", checkPlayer);
    window.addEventListener("storage", checkPlayer);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("pageshow", checkPlayer);
      window.removeEventListener("storage", checkPlayer);
    };
  }, []);
  return null;
}
