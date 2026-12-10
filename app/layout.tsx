import { OfflineShell } from "@/components/OfflineShell";
import { QUADRANTS } from "@/lib/game";
import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const instrument = localFont({
  src: [
    { path: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2", style: "normal" },
    { path: "../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2", style: "italic" },
  ],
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
  metadataBase: new URL("https://" + (process.env.VERCEL_PROJECT_PRODUCTION_URL || "pull-the-lever-eight.vercel.app")),
  title: "Moral Twin",
  icons: {
    icon: { url: "/icon.svg", type: "image/svg+xml" },
    apple: { url: "/brand/apple-icon.png", sizes: "180x180" },
  },
  openGraph: {
    title: "Moral Twin",
    description: "Meet your moral twin in this room.",
    images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: "Moral Twin. A trolley approaches a fork in the tracks." }],
  },
  description: "Meet your moral twin in this room.",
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
