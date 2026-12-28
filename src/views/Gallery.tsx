"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { Dict } from "@/i18n";
import { PHOTOS } from "@/lib/photos";
import s from "./portfolio.module.css";

const FILTERS = ["all", "wedding", "portrait", "commercial", "event"] as const;
type Filter = (typeof FILTERS)[number];

const reduced = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const OUT = "cubic-bezier(.23,1,.32,1)";

export default function Gallery({ t, texts, rtl }: { t: Dict["portfolio"]["ui"]; texts: string[][]; rtl: boolean }) {
  const [pressed, setPressed] = useState<Filter>("all");
  const [filter, setFilter] = useState<Filter>("all");
  // Once filtered, photos still waiting to be revealed are forced visible (CSS), so ScrollMotion's classes stay untouched.
  const [touched, setTouched] = useState(false);
  const [view, setView] = useState<{ i: number; dir: number } | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const fading = useRef<Animation | null>(null);
  const downX = useRef<number | null>(null);

  const list = PHOTOS.filter((p) => filter === "all" || p.category === filter);
  const portraits = list.filter((p) => p.height > p.width);
  const current = view && list[view.i];
  const text = (p: (typeof PHOTOS)[number]) => texts[PHOTOS.indexOf(p)];
  // In Arabic the next photo is on the left.
  const right = rtl ? -1 : 1;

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
    if (Math.abs(dx) > 40) step(dx < 0 ? right : -right);
  };

  return (
    <section className="wrap" aria-label={t.gallery}>
      <div className={`entre ${s.filters}`} role="group" aria-label={t.filter}>
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={pressed === f} onClick={() => choose(f)}>{t.filters[f]}</button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {touched ? `${t.count} ${list.length}` : ""}
      </p>

      <div ref={grid} className={`${s.grid} ${touched ? s.touched : ""}`} data-filtered={filter !== "all" || undefined}>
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
              <button type="button" aria-label={`${t.enlarge} ${text(p)[0]}`} onClick={(e) => open(i, e.currentTarget)}>
                <span className="ph" data-r="" style={{ "--d": `${p.place * 0.08}s` } as CSSProperties}>
                  <Image
                    src={p.src}
                    width={p.width}
                    height={p.height}
                    alt={text(p)[0]}
                    sizes={`(max-width: 767px) 100vw, ${Math.round((p.span / 12) * 100)}vw`}
                    {...(n === 0 && { fetchPriority: "high" as const, loading: "eager" as const })}
                  />
                </span>
              </button>
              <figcaption>{text(p)[1]}</figcaption>
            </figure>
          );
        })}
      </div>

      <dialog
        ref={dialog}
        className={`nuit ${s.box}`}
        aria-label={t.enlarged}
        onCancel={(e) => { e.preventDefault(); close(); }}
        onClose={() => {
          setView(null);
          document.body.style.overflow = "";
          opener.current?.focus();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(right);
          if (e.key === "ArrowLeft") step(-right);
        }}
      >
        {view && current && (
          <>
            <button type="button" className={s.close} aria-label={t.close} onClick={close} autoFocus>
              <X className="icon" />
            </button>
            <figure
              key={view.i}
              data-dir={view.dir * right}
              style={{ "--w": `${current.width}px`, "--ar": current.width / current.height } as CSSProperties}
              onPointerDown={(e) => (downX.current = e.clientX)}
              onPointerUp={swipe}
              onPointerCancel={() => (downX.current = null)}
            >
              <Image
                src={current.src}
                width={current.width}
                height={current.height}
                alt={text(current)[0]}
                sizes={`(max-width: ${current.width}px) 100vw, ${current.width}px`}
                loading="eager"
                draggable={false}
              />
              <figcaption aria-live="polite">{text(current)[1]}</figcaption>
            </figure>
            {list.length > 1 && (
              <div className={s.arrows}>
                <button type="button" aria-label={t.previous} onClick={() => step(-1)}><ArrowLeft className="icon" /></button>
                <button type="button" aria-label={t.next} onClick={() => step(1)}><ArrowRight className="icon" /></button>
              </div>
            )}
          </>
        )}
      </dialog>
    </section>
  );
}
