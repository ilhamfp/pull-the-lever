import { OfflineShell } from "@/components/OfflineShell";
import { QUADRANTS } from "@/lib/game";
import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const instrument = localFont({
  src: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
  variable: "--instrument",
  display: "swap",
});

const inter = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--inter",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pull the Lever: find your moral twin",
  icons: { icon: { url: "/icon.svg", type: "image/svg+xml" } },
  description: "Figure out your moral compass. Find your moral twin in this room.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: QUADRANTS.center.color };

const palette = {
  "--paper": QUADRANTS.center.color,
  "--ink": QUADRANTS.center.ink,
  "--quadrant-tl": QUADRANTS.tl.color,
  "--quadrant-tr": QUADRANTS.tr.color,
  "--quadrant-bl": QUADRANTS.bl.color,
  "--quadrant-br": QUADRANTS.br.color,
} as CSSProperties;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={palette} className={`${instrument.variable} ${inter.variable}`}>
      <body><OfflineShell />{children}</body>
    </html>
  );
}
