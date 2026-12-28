"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import Logo from "@/components/ui/Logo";

const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/pricing", label: "Formules" },
  { href: "/about", label: "À propos" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const home = pathname === "/";
  const [overHero, setOverHero] = useState(true);
  const menuRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const hero = document.querySelector(".hero");
    if (!home || !hero) return;
    const seen = new IntersectionObserver(([e]) => setOverHero(e.isIntersecting), { rootMargin: "-72px 0px 0px 0px" });
    seen.observe(hero);
    return () => seen.disconnect();
  }, [home]);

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
    <header className={`top${home ? " accueil" : ""}${home && overHero && !open ? " sur" : ""}`}>
      <div className="wrap">
        <Link className="logo" href="/" onClick={() => setOpen(false)}><Logo key={pathname} /></Link>
        <button
          ref={menuRef}
          className="menu"
          aria-expanded={open}
          aria-controls="nav"
          aria-label="Menu"
          onClick={() => setOpen(!open)}
        >
          <Menu className="icon m" />
          <X className="icon x" />
        </button>
        <nav id="nav" className={open ? "open" : undefined} aria-label="Navigation principale">
          <ul>
            {NAV_LINKS.map((link, i) => (
              <li key={link.href} style={{ "--i": i } as CSSProperties}>
                <Link
                  href={link.href}
                  aria-current={pathname === link.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li style={{ "--i": NAV_LINKS.length } as CSSProperties}>
              <Link className="btn" href="/contact" onClick={() => setOpen(false)}>Réserver une date</Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
