import { Figtree, Newsreader } from "next/font/google";
import "@/app/globals.css";
import Footer from "./Footer";
import Navbar from "./Navbar";
import PageLens from "@/components/ui/PageLens";
import { dict, type Lang } from "@/i18n";
import { localBusinessSchema } from "@/lib/metadata";

const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-newsreader", display: "swap" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });

interface ShellProps {
  lang: Lang;
  /** Font variables that only this language needs. */
  fonts?: string;
  /** The 404 page has no translation of its own: its language links go to the home pages. */
  lost?: boolean;
  children: React.ReactNode;
}

/** The whole document around a page. Each language has its own root layout, all made of this. */
export default function Shell({ lang, fonts = "", lost, children }: ShellProps) {
  const t = dict(lang);
  return (
    <html lang={t.htmlLang} dir={t.dir} className={`${newsreader.variable} ${figtree.variable} ${fonts}`}>
      {/* eslint-disable-next-line @next/next/no-head-element -- part of a root layout, which the rule does not see here */}
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema(lang)) }}
        />
      </head>
      <body>
        <a className="skip" href="#contenu">{t.skip}</a>
        <Navbar lang={lang} t={t.nav} book={t.book} lost={lost} />
        <main id="contenu">{children}</main>
        <Footer lang={lang} />
        <PageLens />
      </body>
    </html>
  );
}
