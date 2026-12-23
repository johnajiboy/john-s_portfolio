"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { clients } from "@/lib/content";

/** Section 2: client names drifting sideways. Stops off screen and while hovered or touched. */
export function ClientRow() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      el.dataset.offscreen = String(!e.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mouse: hold while hovering. Touch: hold while the finger is down;
  // pointercancel fires when the touch turns into a scroll, which resumes it.
  const hold = (on: boolean) => () => {
    if (ref.current) ref.current.dataset.held = String(on);
  };
  const onEnter = (e: PointerEvent<HTMLElement>) => e.pointerType === "mouse" && hold(true)();

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-3">
      {clients.map((c) => (
        <li key={c} className="flex items-center whitespace-nowrap">
          <span className="px-6 text-xl font-semibold tracking-tight text-cream/85 md:px-9 md:text-3xl">{c}</span>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-aqua/70" />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      ref={ref}
      onPointerEnter={onEnter}
      onPointerLeave={hold(false)}
      onPointerDown={hold(true)}
      onPointerUp={hold(false)}
      onPointerCancel={hold(false)}
      aria-label="Clients"
      data-marker="Clients"
      className="marquee overflow-hidden border-y border-cream/10 bg-panel/40 py-7 md:py-9"
    >
      <div className="marquee-track flex w-max motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center">
        {row(false)}
        <span className="contents motion-reduce:hidden">{row(true)}</span>
      </div>
    </section>
  );
}
