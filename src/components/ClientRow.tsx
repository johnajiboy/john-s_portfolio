"use client";

import { useRef, useState, type PointerEvent } from "react";
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from "@/lib/gsap";
import { clients, moreEdits, selectedWork, type Video } from "@/lib/content";
import { VideoModal } from "./VideoPlayer";

const ALL: Video[] = [...selectedWork.videos, ...moreEdits.videos];
const videoFor = (c: { name: string; id: string }): Video =>
  ALL.find((v) => v.id === c.id) ?? { title: c.name, type: "", id: c.id };

/**
 * Section 2: large client names drifting sideways under a still label, faster
 * while the page is scrolling. Each name opens that client's video. Stops off
 * screen, while hovered or touched, and while a name has keyboard focus.
 */
export function ClientRow() {
  const row = useRef<HTMLDivElement>(null);
  const stops = useRef({ away: true, held: false, focus: false });
  const drift = useRef<gsap.core.Tween | null>(null);
  const [open, setOpen] = useState<Video | null>(null);

  const stop = (why: keyof typeof stops.current, on: boolean) => {
    stops.current[why] = on;
    drift.current?.paused(Object.values(stops.current).some(Boolean));
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tween = gsap.to(".cr-track", { xPercent: -50, duration: 70, ease: "none", repeat: -1, paused: true });
        drift.current = tween;
        ScrollTrigger.create({
          trigger: row.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => stop("away", !self.isActive),
          onUpdate: (self) => {
            tween.timeScale(Math.max(tween.timeScale(), 1 + Math.min(5, Math.abs(self.getVelocity()) / 400)));
            gsap.to(tween, { timeScale: 1, duration: 1.2, ease: "power2.out", overwrite: true });
          },
        });
        return () => {
          drift.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: row },
  );

  // Mouse: hold while hovering. Touch: hold while the finger is down;
  // pointercancel fires when the touch turns into a scroll, which resumes it.
  const onEnter = (e: PointerEvent<HTMLElement>) => e.pointerType === "mouse" && stop("held", true);
  const release = () => stop("held", false);

  const names = (copy: boolean) => (
    <ul
      aria-hidden={copy || undefined}
      className="flex shrink-0 items-center motion-reduce:shrink motion-reduce:flex-wrap"
    >
      {clients.names.map((c) => (
        <li key={c.id}>
          <button
            type="button"
            tabIndex={copy ? -1 : undefined}
            onClick={() => setOpen(videoFor(c))}
            className="cr-name"
          >
            {c.name}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-labelledby="clients-label" data-marker="Clients">
      <p id="clients-label" className="container-full mb-4 text-muted md:mb-6 md:text-lg">
        {clients.label}
      </p>
      <div
        ref={row}
        onPointerEnter={onEnter}
        onPointerLeave={release}
        onPointerDown={() => stop("held", true)}
        onPointerUp={(e) => e.pointerType !== "mouse" && release()}
        onPointerCancel={release}
        onFocus={(e) => e.target.matches(":focus-visible") && stop("focus", true)}
        onBlur={(e) => {
          if (e.currentTarget.contains(e.relatedTarget as Node)) return;
          stop("focus", false);
          // A keyboard user may have moved the row to reach a name; put it back.
          e.currentTarget.scrollLeft = 0;
        }}
        className="group/row overflow-hidden"
      >
        <div className="cr-track flex w-max motion-reduce:w-full">
          {names(false)}
          <span className="contents motion-reduce:hidden">{names(true)}</span>
        </div>
      </div>
      <VideoModal video={open} onClose={() => setOpen(null)} />
    </section>
  );
}
