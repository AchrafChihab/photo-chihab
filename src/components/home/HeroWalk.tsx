"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { BLADE_EDGE, BLADES } from "@/components/ui/Camera";
import type { Dict } from "@/i18n";
import { href, type Lang } from "@/i18n/lang";
import { PHOTOS } from "@/lib/photos";

// Places in PHOTOS, in walking order, with the part of the photo to keep in an upright frame.
const WALK = [
  { photo: 1, at: "50% 35%" },
  { photo: 6, at: "50% 25%" },
  { photo: 9, at: "50% 50%" },
  { photo: 12, at: "68% 40%" },
  { photo: 5, at: "50% 45%" },
  { photo: 8, at: "68% 35%" },
];

interface HeroWalkProps {
  lang: Lang;
  t: Dict["hero"];
  portfolio: Dict["portfolio"];
  book: string;
}

export default function HeroWalk({ lang, t, portfolio, book }: HeroWalkProps) {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [stopped, setStopped] = useState(false);
  const next = () => setStep((s) => s + 1);

  useEffect(() => {
    const el = root.current!;
    const onScreen = new IntersectionObserver(([e]) => el.toggleAttribute("data-hors", !e.isIntersecting), { threshold: 0.3 });
    onScreen.observe(el);
    return () => onScreen.disconnect();
  }, []);

  return (
    <section className="hero" aria-label={t.label} ref={root} data-stop={stopped || undefined}>
      {/* The lens of the logo, very large, turns one notch with each photo. */}
      <svg className="grand-objectif" viewBox="-60 -60 120 120" aria-hidden="true">
        <clipPath id="grand-objectif"><circle r="55" /></clipPath>
        <circle className="disque" r="60" />
        <circle className="bague" r="57" />
        <g clipPath="url(#grand-objectif)">
          <g className="cran" style={{ transform: `rotate(${step * 30}deg)` }}>
            <path className="jour" d="M50 0L25 43.3H-25L-50 0L-25-43.3H25Z" transform="scale(.66)" />
            {BLADES.map((a) => <path key={a} d={BLADE_EDGE} transform={`rotate(${a}) translate(33) rotate(30) scale(.4 1) rotate(-30)`} />)}
          </g>
        </g>
      </svg>
      <div className="copy">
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
      <div className="defile">
        {/* Touching the photos also calls the next one; the keyboard has the button. */}
        <div className="file" onClick={next}>
          {WALK.map(({ photo, at }, i) => {
            // 0 stands in front, 1 to 4 wait behind, 5 has just walked past.
            const place = (((i - step) % WALK.length) + WALK.length) % WALK.length;
            return (
              <div key={photo} className="tirage" data-place={place} style={{ "--i": i } as CSSProperties}>
                <Image
                  src={PHOTOS[photo].src}
                  alt={portfolio.photos[photo][0]}
                  fill
                  sizes="(max-width: 1023px) 60vw, 32vw"
                  style={{ objectPosition: at }}
                  loading="eager"
                  fetchPriority={i === 0 ? "high" : "low"}
                />
              </div>
            );
          })}
        </div>
        <div className="commandes">
          <p key={step}>{portfolio.photos[WALK[step % WALK.length].photo][1]}</p>
          <button type="button" className="pause" aria-label={stopped ? t.play : t.pause} onClick={() => setStopped(!stopped)}>
            {stopped ? <Play className="icon" /> : <Pause className="icon" />}
          </button>
          <button type="button" className="suivante" aria-label={portfolio.ui.next} onClick={next}>
            {/* The ring is the clock: once it is full, the next photo walks in. */}
            <svg key={step} viewBox="0 0 60 60" aria-hidden="true" className={step ? undefined : "premiere"} onAnimationEnd={next}>
              <circle cx="30" cy="30" r="29" pathLength="1" />
            </svg>
            <ArrowRight className="icon" />
          </button>
        </div>
      </div>
    </section>
  );
}
