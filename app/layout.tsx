import { OfflineShell } from "@/components/OfflineShell";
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
  description: "Figure out your moral compass. Find your moral twin in this room.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#F4F1EA" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${instrument.variable} ${inter.variable}`}>
      <body><OfflineShell />{children}</body>
    </html>
  );
}
