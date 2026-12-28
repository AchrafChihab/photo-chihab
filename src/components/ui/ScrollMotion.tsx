"use client";

import { useEffect } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Scroll motion for the whole page, driven by attributes in the markup:
 * [data-r] reveals once, [data-par="n"] drifts up by n %.
 * Hidden states are only added here, to elements still below the screen, so nothing is hidden without JS.
 */
export default function ScrollMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const timers: number[] = [];
    let raf = 0;

    // A fully clipped .ph never intersects, so its parent is observed instead.
    const targets = new Map<Element, Element[]>();
    const reveal = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          reveal.unobserve(e.target);
          targets.get(e.target)?.forEach((el) => {
            el.classList.add("pose");
            el.classList.remove("attend");
            timers.push(window.setTimeout(() => el.classList.remove("pose"), 2800));
          });
        }),
      { rootMargin: "0px 0px -14% 0px", threshold: 0.08 },
    );
    const hidden = [...document.querySelectorAll("[data-r]")].filter(
      (el) => el.getBoundingClientRect().top >= innerHeight * 0.96,
    );
    hidden.forEach((el) => {
      const seen = el.matches(".ph") ? el.parentElement! : el;
      targets.set(seen, [...(targets.get(seen) ?? []), el]);
      el.classList.add("attend");
      reveal.observe(seen);
    });

    const active = new Set<HTMLElement>();
    const follow = () => {
      active.forEach((el) => {
        const box = el.parentElement!.getBoundingClientRect();
        el.style.translate = `0 ${(-Number(el.dataset.par) * clamp((innerHeight - box.top) / (innerHeight + box.height))).toFixed(2)}%`;
      });
      raf = active.size ? requestAnimationFrame(follow) : 0;
    };
    const scrolled = new Map<Element, HTMLElement>();
    const zone = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        const el = scrolled.get(e.target)!;
        if (e.isIntersecting) {
          active.add(el);
          if (!raf) raf = requestAnimationFrame(follow);
        } else active.delete(el);
      }),
    );
    document.querySelectorAll<HTMLElement>("[data-par]").forEach((el) => {
      const seen = el.parentElement!;
      scrolled.set(seen, el);
      zone.observe(seen);
    });

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      reveal.disconnect();
      zone.disconnect();
      hidden.forEach((el) => el.classList.remove("attend", "pose"));
    };
  }, []);

  return null;
}
