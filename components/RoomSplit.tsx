"use client";
import { useEffect, useState } from "react";
import { roomSplit, saveResponses } from "@/lib/room";

export function RoomSplit({ questionId, pick }: { questionId: string; pick: number }) {
  const [split, setSplit] = useState<number[] | null>(null);
  useEffect(() => {
    let current = true;
    async function sync() {
      // A failed sign-in still allows the public, anonymous stats read.
      await saveResponses({ [questionId]: pick }).catch(() => {});
      const result = await roomSplit(questionId);
      if (current) setSplit(result);
    }
    void sync().catch(() => {});
    return () => { current = false; };
  }, [questionId, pick]);
  return <p className="room-split" aria-live="polite">
    {split && <><strong>{split[pick]}%</strong> of the room chose this too.</>}
  </p>;
}
