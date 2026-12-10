"use client";
import { useEffect, useState } from "react";
import type { Question } from "@/lib/questions";
import { roomSplit, saveResponses } from "@/lib/room";

function shortLabel(label: string) {
  return label.split(/[,:]/, 1)[0].trim().split(/\s+/).slice(0, 3).join(" ");
}

export function RoomSplit({ question, pick }: { question: Question; pick: number }) {
  const [split, setSplit] = useState<number[] | null>(null);
  useEffect(() => {
    let current = true;
    async function sync() {
      // A failed sign-in still allows the public, anonymous stats read.
      await saveResponses({ [question.id]: pick }).catch(() => {});
      const result = await roomSplit(question.id);
      if (current) setSplit(result);
    }
    void sync().catch(() => {});
    return () => { current = false; };
  }, [question, pick]);
  return split && <p className="room-split" aria-live="polite">
    {question.options.map(([label], i) => <span key={label}>{i > 0 && " · "}<strong>{split[i]}%</strong> {shortLabel(label)}</span>)}
  </p>;
}
