"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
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

function Word({ fill }: { fill: string }) {
  return (
    <g fill={fill} fontSize="1000" fontWeight="800" style={{ fontFamily: "var(--font-inter), sans-serif" }}>
      {LETTERS.map((l) => (
        <g key={l.ch} className="fj-letter">
          <text x={l.x} y={BASE} textLength={l.adv} lengthAdjust="spacingAndGlyphs">
            {l.ch}
          </text>
        </g>
      ))}
    </g>
  );
}

/**
 * Giant "John" in solid type, rising with the last of the scroll. With a mouse
 * moving over it the solid letters clear and John's edits play inside them: a cover in
 * the page colour with the word cut out (an SVG mask) sits over the film.
 */
export function FooterName({ reel }: { reel: string | null }) {
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [still, setStill] = useState(false);
  const [live, setLive] = useState(false);
  const [frame, setFrame] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".fj-solid .fj-letter", {
          y: H,
          ease: "power2.out",
          stagger: 0.16,
          scrollTrigger: { trigger: box.current, start: "top bottom", end: "bottom bottom", scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: box },
  );

  // Only a mouse can play the film, so only then is it loaded, once the footer is near.
  useEffect(() => {
    const el = box.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = live && !still;

  // Hard cut to the next thumbnail every 1.5 seconds.
  useEffect(() => {
    if (!running || reel) return;
    const t = window.setInterval(() => setFrame((f) => (f + 1) % FILM.length), CUT_MS);
    return () => window.clearInterval(t);
  }, [running, reel]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (running) v.play().catch(() => {});
    else v.pause();
  }, [running, near]);

  // The film drifts a little with the cursor.
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    // The mouse itself has to move: scrolling the name under it does not count.
    if (e.pointerType !== "mouse" || !near || (!live && !e.movementX && !e.movementY)) return;
    setLive(true);
    if (still || !film.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * -2;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -2;
    film.current.style.setProperty("--fx", `${(x * 2.2).toFixed(2)}%`);
    film.current.style.setProperty("--fy", `${(y * 3).toFixed(2)}%`);
  };

  return (
    <div
      ref={box}
      data-live={live || undefined}
      onPointerLeave={() => setLive(false)}
      onPointerMove={onMove}
      className="fj relative w-full"
      style={{ aspectRatio: `${W} / ${H}` }}
    >
      <p className="sr-only">{footer.name}</p>

      {near && (
        <div aria-hidden="true" className="fj-screen absolute inset-0">
          {/* Inset by a pixel so no edge peeks out around the cover. */}
          <div className="absolute inset-px overflow-hidden bg-raised">
            <div ref={film} className="fj-film absolute inset-0" data-running={running || undefined}>
              {reel && !still ? (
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
                (still ? FILM.slice(0, 1) : FILM).map((id, i) => (
                  <div
                    key={id}
                    className={`fj-frame absolute inset-0 ${i === frame ? "is-on" : ""}`}
                    style={{ "--pan": i % 2 ? "-1" : "1" } as CSSProperties}
                  >
                    <YouTubeThumb id={id} sizes="100vw" />
                  </div>
                ))
              )}
            </div>
            {/* Lightens the film a little so the name always reads. */}
            <div className="absolute inset-0 bg-cream/15" />
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full">
            <mask id="footer-name-cut" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
              <rect width={W} height={H} fill="white" />
              <Word fill="black" />
            </mask>
            <rect width={W} height={H} fill="#07131D" mask="url(#footer-name-cut)" />
          </svg>
        </div>
      )}

      <svg
        aria-hidden="true"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="fj-solid absolute inset-0 size-full overflow-hidden"
      >
        <Word fill="var(--color-cream)" />
      </svg>
    </div>
  );
}
