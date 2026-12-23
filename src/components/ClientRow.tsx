"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { clients, moreEdits, selectedWork, type Video } from "@/lib/content";
import { VideoModal } from "./VideoPlayer";

const ALL: Video[] = [...selectedWork.videos, ...moreEdits.videos];
const videoFor = (c: { name: string; id: string }): Video =>
  ALL.find((v) => v.id === c.id) ?? { title: c.name, type: "", id: c.id };

/**
 * Section 2: client names drifting sideways under a still label. Each name
 * opens that client's video. Stops off screen, while hovered or touched, and
 * while a name has keyboard focus.
 */
export function ClientRow() {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Video | null>(null);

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

  const row = (copy: boolean) => (
    <ul aria-hidden={copy || undefined} className="flex shrink-0 items-center motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-1">
      {clients.names.map((c) => (
        <li key={c.id} className="flex items-center whitespace-nowrap">
          <button
            type="button"
            tabIndex={copy ? -1 : undefined}
            onClick={() => setOpen(videoFor(c))}
            className="group/name flex min-h-11 items-center gap-2 rounded-full px-5 text-xl font-semibold tracking-tight text-cream/85 transition-[opacity,color] duration-200 group-has-[button:hover]/row:opacity-40 group-has-[button:focus-visible]/row:opacity-40 hover:text-aqua hover:!opacity-100 focus-visible:text-aqua focus-visible:!opacity-100 md:px-8 md:text-3xl"
          >
            {c.name}
            {/* Space is always kept for the icon, so nothing shifts on hover. */}
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-4 scale-50 opacity-0 transition duration-200 group-hover/name:scale-100 group-hover/name:opacity-100 group-focus-visible/name:scale-100 group-focus-visible/name:opacity-100 md:size-5"
            >
              <path d="M4.5 2.8v10.4l8.6-5.2Z" fill="currentColor" />
            </svg>
          </button>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-aqua/70" />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-labelledby="clients-label" data-marker="Clients" className="border-y border-cream/10 bg-panel/40 py-6 md:py-8">
      <p id="clients-label" className="container-site mb-3 text-sm text-muted md:mb-4">
        {clients.label}
      </p>
      <div
        ref={ref}
        onPointerEnter={onEnter}
        onPointerLeave={hold(false)}
        onPointerDown={hold(true)}
        onPointerUp={hold(false)}
        onPointerCancel={hold(false)}
        onBlur={(e) => {
          // A keyboard user may have moved the row to reach a name; put it back.
          if (!e.currentTarget.contains(e.relatedTarget as Node)) e.currentTarget.scrollLeft = 0;
        }}
        className="marquee group/row overflow-hidden"
      >
        <div className="marquee-track flex w-max [animation-duration:52s]! focus-within:[animation-play-state:paused]! motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center">
          {row(false)}
          <span className="contents motion-reduce:hidden">{row(true)}</span>
        </div>
      </div>
      <VideoModal video={open} onClose={() => setOpen(null)} />
    </section>
  );
}
