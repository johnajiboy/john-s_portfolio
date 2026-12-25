"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from "@/lib/gsap";
import type { SiteContent, Video } from "@/lib/content";
import { framesOf } from "@/lib/shots";
import { usePlayer } from "./Player";
import { Reel } from "./Shot";

/**
 * Section 2: large client names drifting sideways under a still label, faster
 * while the page is scrolling. With a mouse, pointing at a name shows frames from
 * that client's video beside the cursor; clicking opens it. Stops off screen,
 * while hovered or touched, and while a name has keyboard focus.
 */
export function ClientRow({ clients }: { clients: SiteContent["clients"] }) {
  const row = useRef<HTMLDivElement>(null);
  const stops = useRef({ away: true, held: false, focus: false });
  const drift = useRef<gsap.core.Tween | null>(null);
  const play = usePlayer();
  const [peek, setPeek] = useState<Video | null>(null);
  const videos = clients.names.flatMap((c) => c.video ?? []);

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
  const release = () => {
    stop("held", false);
    setPeek(null);
  };

  const names = (copy: boolean) => (
    <ul
      aria-hidden={copy || undefined}
      className="flex shrink-0 items-center motion-reduce:shrink motion-reduce:flex-wrap"
    >
      {clients.names.map((c) => (
        <li key={c.name}>
          {c.video ? (
            <button
              type="button"
              tabIndex={copy ? -1 : undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(c.video)}
              onPointerLeave={() => setPeek(null)}
              onClick={(e) => {
                play(videos, c.video!, e.detail ? document.querySelector(".cr-peek[data-on]") : null);
                setPeek(null);
              }}
              className="cr-name"
            >
              {c.name}
            </button>
          ) : (
            <span className="cr-name">{c.name}</span>
          )}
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
      <Peek video={peek} />
    </section>
  );
}

/** Frames from a client's video, cutting quickly beside the cursor. Desktop with a mouse only. */
function Peek({ video }: { video: Video | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const [last, setLast] = useState(video); // stays while it fades out
  const [at, setAt] = useState(0);
  if (video && video !== last) {
    setLast(video);
    setAt(0);
  }

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glide = { duration: still ? 0 : 0.45, ease: "power3.out" };
    const x = gsap.quickTo(el, "x", glide);
    const y = gsap.quickTo(el, "y", glide);
    const move = (e: globalThis.PointerEvent) => {
      // Above the cursor, and never past the sides of the screen.
      x(gsap.utils.clamp(16, window.innerWidth - el.offsetWidth - 16, e.clientX - el.offsetWidth / 2));
      y(Math.max(96, e.clientY - el.offsetHeight - 44));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      gsap.killTweensOf(el);
    };
  }, []);

  useEffect(() => {
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setAt((i) => (i + 1) % 3), 480);
    return () => window.clearInterval(t);
  }, [video]);

  return (
    <div ref={ref} aria-hidden="true" className="cr-peek" data-on={video ? true : undefined}>
      <div className="cr-peek-frame">{last && <Reel key={last.id} shots={framesOf(last.id)} at={at} size="medium" all />}</div>
    </div>
  );
}
