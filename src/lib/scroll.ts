"use client";

import type Lenis from "lenis";

let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

function navOffset() {
  const nav = document.querySelector<HTMLElement>("[data-site-nav]");
  return nav ? nav.offsetHeight : 0;
}

/**
 * Scrolls to the top (null) or to a section id, using Lenis on desktop and
 * the browser's own scrolling everywhere else. Moves focus to the section so
 * keyboard and screen reader users land in the right place.
 */
export function scrollToSection(id: string | null) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const target = id ? document.getElementById(id) : null;
  if (id && !target) return false;

  if (lenis) {
    lenis.scrollTo(target ?? 0, { offset: target ? -navOffset() : 0 });
  } else if (target) {
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  } else {
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  history.replaceState(null, "", id ? `/#${id}` : "/");
  if (target) {
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }
  return true;
}

/** Stops desktop smooth scrolling behind a pop-up. */
export function setScrollLocked(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
}

/** Scrolls to an exact page position (used by the timeline layer list). */
export function scrollToY(y: number) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (lenis) lenis.scrollTo(y);
  else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
}
