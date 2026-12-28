"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import type { Dict } from "@/i18n";
import { href, type Lang } from "@/i18n/lang";

type Photo = { src: string; at?: string; dim?: boolean };

// Alternative texts: hero.alts in src/i18n, in the same order. Pairs stand side by side; phones show only the first photo of a pair.
const VIEWS: Photo[][] = [
  [
    { src: "/images/team/photographer-main.jpg", at: "28% 50%", dim: true },
    { src: "/images/portfolio/gallery-02.jpg", at: "50% 45%" },
  ],
  [{ src: "/images/hero/hero-main.jpg", at: "62% 40%" }],
  [{ src: "/images/hero/hero-event.jpg", at: "50% 60%" }],
  [{ src: "/images/hero/hero-portrait.jpg", at: "58% 60%" }],
];

const ORDER = VIEWS.flat().map((p) => p.src);

const WAIT_MS = 6000;
const TICK_MS = 250;

export default function HeroWalk({ lang, t, book }: { lang: Lang; t: Dict["hero"]; book: string }) {
  const root = useRef<HTMLElement>(null);
  const [{ current, leaving }, setView] = useState<{ current: number; leaving: number | null }>({ current: 0, leaving: null });
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    // Only the browser knows this setting, so it cannot be the initial state of the prerendered page.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) setStopped(true);
  }, []);

  useEffect(() => {
    if (stopped) return;
    let idle = 0;
    let visible = true;
    const onScreen = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.3 });
    onScreen.observe(root.current!);
    const timer = setInterval(() => {
      // main is inert while the mobile menu is open
      if (!visible || document.hidden || root.current?.closest("[inert]")) return;
      idle += TICK_MS;
      if (idle < WAIT_MS) return;
      idle = 0;
      setView((v) => ({ current: (v.current + 1) % VIEWS.length, leaving: v.current }));
    }, TICK_MS);
    return () => {
      clearInterval(timer);
      onScreen.disconnect();
    };
  }, [stopped]);

  const state = (i: number) => (i === current ? (leaving === null ? "la" : "vient") : i === leaving ? "part" : "");

  return (
    <section className="hero nuit" aria-label={t.label} ref={root}>
      {VIEWS.map((photos, i) => (
        <div
          key={photos[0].src}
          className={`vue ${photos.length === 1 ? "seule" : ""} ${state(i)}`}
          onAnimationEnd={i === current ? () => setView((v) => ({ ...v, leaving: null })) : undefined}
        >
          {photos.map((p) => {
            // The one photo every screen size shows first.
            const first = i === 0 && p === photos[0];
            return (
              <div key={p.src}>
                <Image
                  src={p.src}
                  alt={t.alts[ORDER.indexOf(p.src)]}
                  fill
                  sizes={photos.length === 1 ? "(max-width: 767px) 100vh, 100vw" : "(max-width: 767px) 67vh, 50vw"}
                  style={{ objectPosition: p.at, filter: p.dim ? "brightness(.72) sepia(.22)" : undefined }}
                  loading={first ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "low"}
                />
              </div>
            );
          })}
        </div>
      ))}
      <div className="voile" />
      <div className="copy wrap">
        <h1>
          <span>{t.title[0]} </span>
          <span><em>{t.title[1]}</em></span>
        </h1>
        <p className="sub">{t.sub}</p>
        <div className="acts">
          <Link className="btn" href={href(lang, "/contact")}>{book}</Link>
          <Link className="btn line" href={href(lang, "/portfolio")}>{t.portfolio}</Link>
        </div>
      </div>
      <button
        type="button"
        className="pause"
        aria-label={stopped ? t.play : t.pause}
        onClick={() => setStopped(!stopped)}
      >
        {stopped ? <Play className="icon" /> : <Pause className="icon" />}
      </button>
    </section>
  );
}
