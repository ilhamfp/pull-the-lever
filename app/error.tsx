"use client";
import { Brand } from "@/components/Brand";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <main className="phone recovery">
    <Brand/><h1>The game couldn’t load.</h1>
    <button onClick={reset} className="primary">Try again</button>
    <a className="text-button" href="/">Back to the map</a>
  </main>;
}
