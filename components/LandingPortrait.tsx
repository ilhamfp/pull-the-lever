"use client";
import Image from "next/image";
import { useState } from "react";

export function LandingPortrait() {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return <Image src="/photos/jensen.png" alt="Jensen Huang" width={88} height={88} unoptimized
    className="h-auto w-[clamp(4rem,19vw,5.5rem)] shrink-0"
    onError={() => setFailed(true)} />;
}
