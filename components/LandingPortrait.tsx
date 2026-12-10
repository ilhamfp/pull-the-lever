"use client";
import Image from "next/image";
import { useState } from "react";

export function LandingPortrait() {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <a href="/photos/jensen-credit.txt" aria-label="Photo credit for Jensen Huang" title="Photo credit for Jensen Huang"
      className="flex w-[clamp(4rem,19vw,5.5rem)] shrink-0 flex-col items-center gap-1">
      <Image src="/photos/jensen.png" alt="Jensen Huang" width={88} height={88} unoptimized
        onError={() => setFailed(true)} />
      <span className="whitespace-nowrap text-xs underline underline-offset-2">Jensen Huang</span>
    </a>
  );
}
