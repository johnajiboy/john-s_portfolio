"use client";

import { useEffect, useRef, useState } from "react";

type Marker = { label: string; pos: number };

/** Thin aqua line along the top that tracks scroll, with a tick per section. */
export function Playhead() {
  const barRef = useRef<HTMLDivElement>(null);
  const [markers, setMarkers] = useState<Marker[]>([]);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let frame = 0;

    const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    const update = () => {
      frame = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll()));
      bar.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      const max = maxScroll();
      const found = Array.from(document.querySelectorAll<HTMLElement>("[data-marker]")).map((el) => ({
        label: el.dataset.marker ?? "",
        pos: Math.min(1, (el.getBoundingClientRect().top + window.scrollY) / max),
      }));
      setMarkers(found);
      update();
    };

    const ro = new ResizeObserver(() => requestAnimationFrame(measure));
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div className="absolute inset-0 bg-cream/10" />
      <div ref={barRef} className="absolute inset-0 origin-left scale-x-0 bg-aqua" />
      {markers.map((m) => (
        <span
          key={m.label}
          className="absolute top-0 h-[7px] w-px bg-aqua/70"
          style={{ left: `${m.pos * 100}%` }}
        />
      ))}
    </div>
  );
}
