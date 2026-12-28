import type { Viewport } from "next";
import { El_Messiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import Shell from "@/components/layout/Shell";

// Arabic letters only: Latin words (the name, brands) keep the fonts of the other languages.
const display = El_Messiri({ subsets: ["arabic"], variable: "--font-ar-display", display: "swap", adjustFontFallback: false });
const text = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500"], variable: "--font-ar-text", display: "swap", adjustFontFallback: false });

export const viewport: Viewport = { themeColor: "#FBF7F2" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell lang="ar" fonts={`${display.variable} ${text.variable}`}>{children}</Shell>;
}
