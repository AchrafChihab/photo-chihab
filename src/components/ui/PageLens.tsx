"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Logo from "./Logo";

// Same durations as .obturateur in globals.css.
const CLOSE_MS = 400;
const OPEN_MS = 550;
const INTRO_MS = 2500;
// If the new page is still not there, open on the current one rather than block the screen.
const MAX_WAIT_MS = 4000;

// Pen stroke along a blade: a fine tip in the centre, then wide enough to read across the whole screen.
const BLADE_EDGE = "M0 0L0.1 0.06C-0.85 1.82 -3.22 6.22 -5.64 10.6C-8.05 14.98 -10.45 19.37 -14.38 26.34C-18.3 33.31 -22.53 40.88 -29.18 52.44C-35.82 63.99 -45.08 79.82 -54.24 95.7C-63.41 111.57 -43.35 76.97 -84.18 147.69C-125 218.42 -263.34 458.01 -299.18 520.08L-300 519.6Z";

type Phase = "intro" | "closing" | "opening";

/**
 * Closes a lens over the screen when an internal link is clicked, then opens it on the new page. data-plein: a link that leaves for another document (language, client galleries), which opens its own lens.
 * On arrival it is already closed: the logo draws itself, then the lens opens. That part is CSS only, so it never waits for JS.
 */
export default function PageLens() {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase | null>("intro");
  const busy = useRef(false);
  const timer = useRef(0);
  const shown = useRef(pathname);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
      // Next's Link leaves the navigation to us once the default is prevented.
      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      setPhase("closing");
      timer.current = window.setTimeout(() => {
        if (link.dataset.plein !== undefined) location.assign(url);
        else router.push(url.pathname + url.search + url.hash);
        timer.current = window.setTimeout(() => setPhase("opening"), MAX_WAIT_MS);
      }, CLOSE_MS);
    };
    // Back from another document: the browser may show this page as it was left, closed.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      clearTimeout(timer.current);
      setPhase((p) => p && "opening");
    };
    document.addEventListener("click", onClick, true);
    addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("click", onClick, true);
      removeEventListener("pageshow", onShow);
      clearTimeout(timer.current);
    };
  }, [router]);

  useLayoutEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    document.documentElement.dataset.vu = "";
    clearTimeout(timer.current);
    setPhase((p) => p && "opening");
  }, [pathname]);

  useEffect(() => {
    if (phase !== "opening" && phase !== "intro") return;
    const done = window.setTimeout(() => {
      busy.current = false;
      setPhase(null);
    }, phase === "intro" ? INTRO_MS : OPEN_MS);
    return () => clearTimeout(done);
  }, [phase]);

  if (!phase) return null;
  return (
    <div className="obturateur" data-phase={phase} aria-hidden="true">
      <svg viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <g className="lame">
              <path className="fond-lame" d="M0 0L300 519.6H-300Z" />
              <path className="bord-lame" d={BLADE_EDGE} />
            </g>
          </g>
        ))}
      </svg>
      {phase !== "opening" && <div className="marque"><Logo /></div>}
    </div>
  );
}
