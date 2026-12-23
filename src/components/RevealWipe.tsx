"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Wipes its content in when it scrolls into view, while anything inside marked
 * .wipe-zoom settles from a zoom. Content is visible by default; it is only
 * hidden once JavaScript knows it is below the fold.
 */
export function RevealWipe({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
    el.dataset.wipe = "pending";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.wipe = "play";
        io.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} className={`block ${className}`} style={{ "--wipe-delay": `${delay}s` } as CSSProperties}>
      {children}
    </span>
  );
}
