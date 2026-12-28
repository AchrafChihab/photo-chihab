import type { Metadata, Viewport } from "next";
import { Figtree, Newsreader } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PageLens from "@/components/ui/PageLens";
import { generateMeta, localBusinessSchema } from "@/lib/metadata";

const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-newsreader", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = generateMeta();
export const viewport: Viewport = { themeColor: "#FBF7F2" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr-MA" className={`${newsreader.variable} ${figtree.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
      </head>
      <body>
        <a className="skip" href="#contenu">Aller au contenu</a>
        <Navbar />
        <main id="contenu">{children}</main>
        <Footer />
        <PageLens />
      </body>
    </html>
  );
}
