"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { gsap } from "@/lib/gsap";
import { footer, moreEdits, selectedWork } from "@/lib/content";
import { YouTubeThumb } from "./VideoPlayer";

// Thumbnails too dark to read through the letters (average brightness under
// 60 of 255 when measured): Teesside Karting, META x AEP, Playstack, Trust The Process.
const DARK = new Set(["eaeRZyb3w98", "RiQ3UHXzP4I", "HmUzOaCy8eU", "dL0_FF3NuM4"]);
const FILM = [...selectedWork.videos, ...moreEdits.videos].map((v) => v.id).filter((id) => !DARK.has(id));
const CUT_MS = 1500;

// "John" in Inter ExtraBold at 1000 units. Each letter has a fixed slot (its
// Inter advance, tracked in by 40), so the word fills the width exactly and
// never shifts while the font loads.
const W = 2276;
const H = 744;
const BASE = 734;
const LETTERS = [
  { ch: "J", x: -27, adv: 590 },
  { ch: "o", x: 523, adv: 619 },
  { ch: "h", x: 1102, adv: 635 },
  { ch: "n", x: 1697, adv: 635 },
];

/** Adds the letters rising from behind the bottom edge, J-o-h-n, to the footer's timeline. */
export function revealName(tl: gsap.core.Timeline, scope: HTMLElement | null) {
  if (!scope) return;
  tl.from(scope.querySelectorAll(".fj-letter"), {
    y: H,
    duration: 0.9,
    ease: "power4.out",
    stagger: 0.11,
    onStart: () => scope.querySelector("[data-footer-name]")?.dispatchEvent(new Event("film:start")),
  });
}

/**
 * Giant "John": a cover in the page colour with the word cut out of it (an SVG
 * mask), over a film layer, so the film shows only through the letters.
 */
export function FooterName({ reel }: { reel: string | null }) {
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [still, setStill] = useState(false);
  const [frame, setFrame] = useState(0);

  // Load the film only when the footer is near; know when it is on screen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(reduce.matches);
    const nearIo = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "900px 0px" });
    const seenIo = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    const start = () => setPlaying(true);
    nearIo.observe(el);
    seenIo.observe(el);
    el.addEventListener("film:start", start);
    return () => {
      nearIo.disconnect();
      seenIo.disconnect();
      el.removeEventListener("film:start", start);
    };
  }, []);

  const running = playing && visible && !still;

  // Hard cut to the next thumbnail every 1.5 seconds, only while on screen.
  useEffect(() => {
    if (!running || reel) return;
    const t = window.setInterval(() => setFrame((f) => (f + 1) % FILM.length), CUT_MS);
    return () => window.clearInterval(t);
  }, [running, reel]);

  // The supplied reel plays only while on screen.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (running) v.play().catch(() => {});
    else v.pause();
  }, [running, near]);

  // Desktop: the film drifts a little with the cursor.
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || still || !film.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * -2;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -2;
    film.current.style.setProperty("--fx", `${(x * 2.2).toFixed(2)}%`);
    film.current.style.setProperty("--fy", `${(y * 3).toFixed(2)}%`);
  };
  const onLeave = () => {
    film.current?.style.setProperty("--fx", "0%");
    film.current?.style.setProperty("--fy", "0%");
  };

  return (
    <div
      ref={box}
      data-footer-name
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative w-full"
      style={{ aspectRatio: `${W} / ${H}` }}
    >
      <p className="sr-only">{footer.name}</p>

      {/* Film, inset by a pixel so no edge peeks out around the cover. */}
      <div aria-hidden="true" className="absolute inset-px overflow-hidden bg-raised">
        <div ref={film} className="fj-film absolute inset-0" data-running={running || undefined}>
          {near && reel && !still ? (
            <video
              ref={video}
              src={reel}
              muted
              loop
              playsInline
              preload="auto"
              disablePictureInPicture
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            near &&
            (still ? FILM.slice(0, 1) : FILM).map((id, i) => (
              <div
                key={id}
                className={`fj-frame absolute inset-0 ${i === frame ? "is-on" : ""}`}
                style={{ "--pan": i % 2 ? "-1" : "1" } as CSSProperties}
              >
                <YouTubeThumb id={id} sizes="(min-width: 1152px) 1088px, 100vw" />
              </div>
            ))
          )}
        </div>
        {/* Lightens the film a little so the name always reads. */}
        <div className="absolute inset-0 bg-cream/15" />
      </div>

      <svg
        aria-hidden="true"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          <mask id="footer-name-cut" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <rect width={W} height={H} fill="white" />
            <g fill="black" fontSize="1000" fontWeight="800" style={{ fontFamily: "var(--font-inter), sans-serif" }}>
              {LETTERS.map((l) => (
                <g key={l.ch} className="fj-letter">
                  <text x={l.x} y={BASE} textLength={l.adv} lengthAdjust="spacingAndGlyphs">
                    {l.ch}
                  </text>
                </g>
              ))}
            </g>
          </mask>
        </defs>
        <rect width={W} height={H} fill="#07131D" mask="url(#footer-name-cut)" />
      </svg>
    </div>
  );
}
