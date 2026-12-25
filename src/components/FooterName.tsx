"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { footer, type Video } from "@/lib/content";
import type { Shot as ShotType } from "@/lib/shots";
import { Shot } from "./Shot";

// Thumbnails too dark to read through the letters (average brightness under
// 60 of 255 when measured): Teesside Karting, META x AEP, Playstack, Trust The Process.
const DARK = new Set(["eaeRZyb3w98", "RiQ3UHXzP4I", "HmUzOaCy8eU", "dL0_FF3NuM4"]);
const CUT_MS = 1500;

// "John" in Inter ExtraBold at 1000 units. Each letter has a fixed slot (its
// Inter advance, tracked in by 40), so the word fills the width exactly and
// never shifts while the font loads.
const W = 2276;
const H = 744;
const BASE = 734;
const COVER = { x: -24, y: -24, width: W + 48, height: H + 48 };
const LETTERS = [
  { ch: "J", x: -27, adv: 590 },
  { ch: "o", x: 523, adv: 619 },
  { ch: "h", x: 1102, adv: 635 },
  { ch: "n", x: 1697, adv: 635 },
];

/** The word, black: what the mask cuts out of the cover. */
function Word() {
  return (
    <g fill="black" fontSize="1000" fontWeight="800" style={{ fontFamily: "var(--font-inter), sans-serif" }}>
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
 * Giant "John" with John's edits always playing inside the letters, which rise
 * with the last of the scroll. A cover in the page colour with the word cut out
 * (an SVG mask) sits over the film. Until a picture has loaded, the letters are
 * solid cream. Loads when the footer is near, stops while off screen.
 */
export function FooterName({ reel, videos }: { reel: string | null; videos: Video[] }) {
  const ids = videos.map((v) => v.id);
  const bright = ids.filter((id) => !DARK.has(id));
  const shots = (bright.length ? bright : ids).flatMap((id, i): ShotType[] => [
    { id, frame: 0 },
    { id, frame: i % 2 ? 1 : 3 },
  ]);
  const count = shots.length;
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [still, setStill] = useState(false);
  const [cuts, setCuts] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".fj-letter", {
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

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const nearby = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        nearby.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    const inView = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    nearby.observe(el);
    inView.observe(el);
    return () => {
      nearby.disconnect();
      inView.disconnect();
    };
  }, []);

  const running = near && onScreen && !still;

  // Hard cut to the next picture every 1.5 seconds.
  useEffect(() => {
    if (!running || reel || count < 2) return;
    const t = window.setInterval(() => setCuts((c) => c + 1), CUT_MS);
    return () => window.clearInterval(t);
  }, [running, reel, count]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (running) v.play().catch(() => {});
    else v.pause();
  }, [running, near]);

  // The film drifts a little with the cursor.
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || still || !film.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * -2;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -2;
    film.current.style.setProperty("--fx", `${(x * 2.2).toFixed(2)}%`);
    film.current.style.setProperty("--fy", `${(y * 3).toFixed(2)}%`);
  };

  return (
    <div ref={box} onPointerMove={onMove} className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
      <p className="sr-only">{footer.name}</p>

      <div aria-hidden="true">
        <div className="absolute inset-px overflow-hidden bg-cream">
          {near && (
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
                // Only the pictures already shown and the next two are fetched.
                shots.slice(0, still ? 1 : cuts + 3).map((shot, i) => (
                  <div
                    key={`${shot.id}-${shot.frame}`}
                    className={`fj-frame absolute inset-0 ${i === (still ? 0 : cuts % count) ? "is-on" : ""}`}
                    style={{ "--pan": i % 2 ? "-1" : "1" } as CSSProperties}
                  >
                    <Shot shot={shot} />
                  </div>
                ))
              )}
              {/* Lightens the film a little so the name always reads. */}
              <div className="absolute inset-0 bg-cream/15" />
            </div>
          )}
        </div>
        {/* The cover reaches past the film on every side, so its soft edge never lets a line of it through. */}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          <mask id="footer-name-cut" maskUnits="userSpaceOnUse" {...COVER}>
            <rect {...COVER} fill="white" />
            <Word />
          </mask>
          <rect {...COVER} fill="#07131D" mask="url(#footer-name-cut)" />
        </svg>
      </div>
    </div>
  );
}
