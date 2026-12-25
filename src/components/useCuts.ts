"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Counts up while the element is on screen: one step for each cut. Stops off
 * screen, in a background tab, while `paused`, and with Reduce Motion.
 */
export function useCuts(ref: RefObject<Element | null>, every: number, { paused = false, margin = "0px" } = {}) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let visible = false;
    const run = () => {
      window.clearInterval(timer);
      if (visible && !document.hidden) timer = window.setInterval(() => setCount((c) => c + 1), every);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        run();
      },
      { rootMargin: margin },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", run);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
    };
  }, [ref, every, paused, margin]);
  return count;
}
