"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/ui/Logo";
import type { Dict } from "@/i18n";
import { barePath, href, LANG_NAMES, LANGS, type Lang } from "@/i18n/lang";

const PAGES = ["services", "portfolio", "pricing", "about", "blog", "contact"] as const;

interface NavbarProps {
  lang: Lang;
  t: Dict["nav"];
  book: string;
  /** On the 404 page, languages lead to their home page. */
  lost?: boolean;
}

export default function Navbar({ lang, t, book, lost }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      menuRef.current?.focus();
    };
    const desktop = matchMedia("(min-width:1024px)");
    const outside = document.querySelectorAll<HTMLElement>("main, footer");
    outside.forEach((el) => (el.inert = true));
    document.body.style.overflow = "hidden";
    addEventListener("keydown", onKey);
    desktop.addEventListener("change", close);
    return () => {
      outside.forEach((el) => (el.inert = false));
      document.body.style.overflow = "";
      removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header className={`top${open ? " ouvert" : ""}`}>
      {/* Phones: the page stays in sight under the menu, and touching it closes the menu. */}
      <div className={`fond-menu${open ? " open" : ""}`} onClick={() => setOpen(false)} />
      <div className="wrap">
        <Link className="logo" dir="ltr" href={href(lang, "/")} onClick={() => setOpen(false)}><Logo key={pathname} /></Link>
        <button
          ref={menuRef}
          className="menu"
          aria-expanded={open}
          aria-controls="nav"
          aria-label={t.menu}
          onClick={() => setOpen(!open)}
        >
          <span className="barres" />
        </button>
        <nav id="nav" className={open ? "open" : undefined} aria-label={t.label}>
          <ul>
            {PAGES.map((page, i) => (
              <li key={page} style={{ "--i": i } as CSSProperties}>
                <Link
                  href={href(lang, `/${page}`)}
                  aria-current={pathname === href(lang, `/${page}`) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {t[page]}
                </Link>
              </li>
            ))}
            <li className="langues" style={{ "--i": PAGES.length } as CSSProperties}>
              <ul aria-label={t.languages}>
                {LANGS.filter((l) => l !== lang).map((l) => (
                  // A plain link: each language is a separate document, with its own fonts and direction.
                  <li key={l}><a href={href(l, lost ? "/" : barePath(pathname))} hrefLang={l} lang={l} aria-label={`${LANG_NAMES[l].short}, ${LANG_NAMES[l].name}`} data-plein="">{LANG_NAMES[l].short}</a></li>
                ))}
              </ul>
            </li>
            <li className="acces" style={{ "--i": PAGES.length + 1 } as CSSProperties}>
              {/* A PHP program, not pages of this site: plain links. */}
              {([["/galerie", t.clients], ["/galerie/admin", t.admin]] as const).map(([url, [long, short]]) => (
                <a key={url} className="btn line" href={url} aria-label={long} data-plein=""><span className="long">{long}</span><span className="court">{short}</span></a>
              ))}
            </li>
            <li style={{ "--i": PAGES.length + 2 } as CSSProperties}>
              <Link className="btn" href={href(lang, "/contact")} onClick={() => setOpen(false)}>{book}</Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
