"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import s from "./portfolio.module.css";

const FILTERS = ["Tout", "Mariage", "Portrait", "Commercial", "Événements"] as const;
type Filter = (typeof FILTERS)[number];

// Order and column spans follow the rows of the design (each row adds up to 12).
// [file, width, height, span, place in row, category, alt, caption]
const PHOTOS = (
  [
    ["hero/hero-portrait", 1920, 1282, 8, 0, "Mariage", "Des mariés de dos lâchent une grappe de ballons blancs au bord d’une piscine, devant leurs invités et des ballons rouges", "Le lâcher de ballons, au bord de la piscine."],
    ["services/service-mariage", 800, 1200, 4, 1, "Mariage", "Une mariée et son marié marchent en riant sur l’herbe, devant un grand palmier", "Quelques pas à deux, sous le palmier."],
    ["portfolio/gallery-01", 800, 533, 5, 0, "Mariage", "Les mains des mariés, avec leurs alliances, posées sur un bouquet de roses pêche", "Les alliances, sur le bouquet."],
    ["portfolio/gallery-02", 800, 1200, 3, 1, "Mariage", "Des mariés s’embrassent sous une pluie de pétales, entourés de leurs proches", "La sortie sous les pétales."],
    ["portfolio/gallery-09", 800, 534, 4, 2, "Mariage", "Arche en bois drapée d’un voile ivoire et ornée d’un bouquet de roses, devant un ciel couvert", "L’arche, avant la cérémonie."],
    ["portfolio/gallery-03", 1200, 831, 7, 0, "Portrait", "Des enfants sautent pour attraper un ballon dans une allée d’arbres noyée de brume", "Le ballon, entre les arbres."],
    ["services/service-portrait", 800, 1000, 5, 1, "Portrait", "Portrait en studio d’une jeune femme aux cheveux relevés, sur fond rose", "Portrait en studio, fond rose."],
    ["portfolio/gallery-07", 800, 1035, 4, 0, "Mariage", "Une paire d’escarpins de mariée ornés de strass, devant une chapelle blanche", "Les souliers de la mariée."],
    ["hero/hero-main", 1920, 1280, 8, 1, "Mariage", "Une mariée tient un bouquet de fleurs blanches et abricot contre le costume sombre du marié, dans la dernière lumière", "Le bouquet, dans la dernière lumière."],
    ["portfolio/gallery-04", 800, 1200, 4, 0, "Mariage", "Table de réception dressée avec des roses, des bougies allumées, des verres et une tasse en porcelaine", "La table, avant l’arrivée des invités."],
    ["portfolio/gallery-05", 800, 1198, 3, 1, "Commercial", "Pinceaux, poudres et rouges à lèvres alignés sur un fond noir", "Maquillage, composé à plat."],
    ["portfolio/gallery-06", 1200, 800, 5, 2, "Événements", "Un micro en gros plan devant le public flou d’une salle éclairée", "Le micro, avant la prise de parole."],
    ["hero/hero-event", 1920, 1280, 12, 0, "Événements", "Le public d’une conférence, assis dans une salle sombre sous un plafond de points lumineux", "La salle écoute."],
  ] as const
).map(([file, width, height, span, place, category, alt, caption]) => ({
  src: `/images/${file}.jpg`, width, height, span, place, category, alt, caption,
}));

const reduced = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const OUT = "cubic-bezier(.23,1,.32,1)";

export default function Gallery() {
  const [pressed, setPressed] = useState<Filter>("Tout");
  const [filter, setFilter] = useState<Filter>("Tout");
  // Once filtered, photos still waiting to be revealed are forced visible (CSS), so ScrollMotion's classes stay untouched.
  const [touched, setTouched] = useState(false);
  const [view, setView] = useState<{ i: number; dir: number } | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const fading = useRef<Animation | null>(null);
  const downX = useRef<number | null>(null);

  const list = PHOTOS.filter((p) => filter === "Tout" || p.category === filter);
  const portraits = list.filter((p) => p.height > p.width);
  const current = view && list[view.i];

  function choose(next: Filter) {
    setPressed(next);
    fading.current?.cancel();
    const apply = () => flushSync(() => { setFilter(next); setTouched(true); });
    if (next === filter) return;
    if (reduced()) return apply();
    const out = grid.current!.animate({ opacity: [1, 0] }, { duration: 160, fill: "forwards" });
    fading.current = out;
    out.onfinish = () => {
      apply();
      out.cancel();
      grid.current!.querySelectorAll("figure:not([hidden])").forEach((el, i) =>
        el.animate(
          [{ opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1 }],
          { duration: 320, delay: Math.min(i * 30, 240), easing: OUT, fill: "backwards" },
        ),
      );
    };
  }

  function open(i: number, button: HTMLButtonElement) {
    opener.current = button;
    flushSync(() => setView({ i, dir: 0 }));
    dialog.current!.showModal();
    document.body.style.setProperty("overflow", "hidden");
  }

  function close() {
    const d = dialog.current!;
    if (reduced()) return d.close();
    const out = d.animate({ opacity: [1, 0] }, { duration: 180, fill: "forwards" });
    out.onfinish = () => { d.close(); out.cancel(); };
  }

  const step = (dir: number) => setView((v) => v && { i: (v.i + dir + list.length) % list.length, dir });

  const swipe = (e: PointerEvent) => {
    const dx = downX.current === null ? 0 : e.clientX - downX.current;
    downX.current = null;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
  };

  return (
    <section className="wrap" aria-label="Galerie">
      <div className={`entre ${s.filters}`} role="group" aria-label="Filtrer les photos">
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={pressed === f} onClick={() => choose(f)}>{f}</button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {touched ? `${list.length} photo${list.length > 1 ? "s" : ""}` : ""}
      </p>

      <div ref={grid} className={`${s.grid} ${touched ? s.touched : ""}`} data-filtered={filter !== "Tout" || undefined}>
        {PHOTOS.map((p, n) => {
          const i = list.indexOf(p);
          const tall = p.height > p.width;
          return (
            <figure
              key={p.src}
              hidden={i < 0}
              style={{ "--span": p.span } as CSSProperties}
              data-tall={tall || undefined}
              data-right={(tall && portraits.indexOf(p) % 2 === 1) || undefined}
              className={n < 2 ? s.first : undefined}
            >
              <button type="button" aria-label={`Agrandir : ${p.alt}`} onClick={(e) => open(i, e.currentTarget)}>
                <span className="ph" data-r="" style={{ "--d": `${p.place * 0.08}s` } as CSSProperties}>
                  <Image
                    src={p.src}
                    width={p.width}
                    height={p.height}
                    alt={p.alt}
                    sizes={`(max-width: 767px) 100vw, ${Math.round((p.span / 12) * 100)}vw`}
                    {...(n === 0 && { fetchPriority: "high" as const, loading: "eager" as const })}
                  />
                </span>
              </button>
              <figcaption>{p.caption}</figcaption>
            </figure>
          );
        })}
      </div>

      <dialog
        ref={dialog}
        className={`nuit ${s.box}`}
        aria-label="Photo agrandie"
        onCancel={(e) => { e.preventDefault(); close(); }}
        onClose={() => {
          setView(null);
          document.body.style.overflow = "";
          opener.current?.focus();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {view && current && (
          <>
            <button type="button" className={s.close} aria-label="Fermer" onClick={close} autoFocus>
              <X className="icon" />
            </button>
            <figure
              key={view.i}
              data-dir={view.dir}
              style={{ "--w": `${current.width}px`, "--ar": current.width / current.height } as CSSProperties}
              onPointerDown={(e) => (downX.current = e.clientX)}
              onPointerUp={swipe}
              onPointerCancel={() => (downX.current = null)}
            >
              <Image
                src={current.src}
                width={current.width}
                height={current.height}
                alt={current.alt}
                sizes={`(max-width: ${current.width}px) 100vw, ${current.width}px`}
                loading="eager"
                draggable={false}
              />
              <figcaption aria-live="polite">{current.caption}</figcaption>
            </figure>
            {list.length > 1 && (
              <div className={s.arrows}>
                <button type="button" aria-label="Photo précédente" onClick={() => step(-1)}><ArrowLeft className="icon" /></button>
                <button type="button" aria-label="Photo suivante" onClick={() => step(1)}><ArrowRight className="icon" /></button>
              </div>
            )}
          </>
        )}
      </dialog>
    </section>
  );
}
