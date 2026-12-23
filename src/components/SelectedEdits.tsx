"use client";

import { useRef, useState, type CSSProperties } from "react";
import { gsap, ScrollTrigger, useGSAP, DESKTOP_MOTION } from "@/lib/gsap";
import { scrollToY } from "@/lib/scroll";
import { selectedWork, type Video } from "@/lib/content";
import { MaskHeading } from "./MaskHeading";
import { VideoModal, YouTubeThumb } from "./VideoPlayer";

const projects = selectedWork.videos;
const n = projects.length;
/** Where the stack pins on desktop: just under the floating menu. */
const STICK_TOP = 96;

/**
 * Section 3. Desktop: the section holds (CSS sticky) while projects stack
 * over each other like layers on a timeline, with a track list and playhead.
 * Phones: a simpler native sticky stack. Reduce Motion: a plain list.
 */
export function SelectedEdits() {
  const root = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [playing, setPlaying] = useState<Video | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP_MOTION, () => {
        const el = root.current;
        if (!el) return;
        const cards = Array.from(el.querySelectorAll<HTMLElement>(".edit-card"));
        const tracks = Array.from(el.querySelectorAll<HTMLElement>(".edit-track"));
        const playhead = el.querySelector<HTMLElement>(".edit-playhead");
        const timecode = el.querySelector<HTMLElement>(".edit-timecode");

        let active = -1;
        const setActive = (i: number) => {
          if (i === active) return;
          active = i;
          tracks.forEach((t, k) => t.toggleAttribute("data-active", k === i));
        };
        setActive(0);

        gsap.set(cards.slice(1), { yPercent: 115 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stackRef.current,
            start: `top top+=${STICK_TOP}`,
            // Ends when the pinned stage lets go (bottom of the stack area).
            end: () => `bottom top+=${STICK_TOP + (el.querySelector<HTMLElement>(".edit-stage")?.offsetHeight ?? 0)}`,
            invalidateOnRefresh: true,
            scrub: 0.5,
            onUpdate: (self) => {
              setActive(Math.min(n - 1, Math.round(self.progress * (n - 1))));
              if (playhead) playhead.style.transform = `translateX(${self.progress * 100}%)`;
              if (timecode) timecode.textContent = `00:00:${String(Math.round(self.progress * 59)).padStart(2, "0")}:00`;
            },
          },
        });
        triggerRef.current = tl.scrollTrigger ?? null;

        for (let i = 1; i < n; i++) {
          tl.to(cards[i], { yPercent: 0, duration: 1 }, i - 1);
          tl.to(
            cards.slice(0, i),
            {
              scale: (k: number) => 1 - (i - k) * 0.05,
              yPercent: (k: number) => -(i - k) * 5,
              opacity: (k: number) => Math.max(0.25, 1 - (i - k) * 0.35),
              duration: 1,
            },
            i - 1,
          );
        }
        return () => {
          triggerRef.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  /** Track list and keyboard focus move the timeline to that project. */
  const seek = (i: number) => {
    const st = triggerRef.current;
    if (!st) return false;
    scrollToY(st.start + ((st.end - st.start) * i) / (n - 1) + 1);
    return true;
  };

  return (
    <section
      id="work"
      ref={root}
      data-marker={selectedWork.heading}
      aria-labelledby="work-title"
      className="relative"
    >
      <header className="container-site heading-gap">
        <div id="work-title">
          <MaskHeading
            text={selectedWork.heading}
            className="text-[clamp(2.5rem,7vw,5.5rem)] leading-none font-extrabold tracking-[-0.05em]"
          />
        </div>
      </header>

      {/* Desktop: the stage pins under the menu while the spacer below it
          scrolls past, so there is no empty space above or after the cards. */}
      <div ref={stackRef} className="relative">
        <div className="edit-stage md:motion-safe:sticky" style={{ top: STICK_TOP }}>
          <div className="container-site grid gap-8 md:motion-safe:grid-cols-[minmax(13rem,1fr)_3fr] md:motion-safe:items-center">
            {/* Timeline track list (desktop scene only) */}
            <div className="hidden md:motion-safe:block" aria-hidden="true">
              <div className="mb-3 flex justify-end font-mono text-[0.65rem] tracking-widest">
                <span className="edit-timecode text-aqua">00:00:00:00</span>
              </div>
              <div className="relative mb-4 h-6 border-b border-cream/15 bg-[repeating-linear-gradient(90deg,rgb(243_248_249/0.2)_0_1px,transparent_1px_12px)] bg-[length:100%_40%] bg-bottom bg-no-repeat">
                <div className="edit-playhead absolute inset-y-0 left-0 w-full">
                  <span className="absolute -top-1 bottom-0 left-0 w-0.5 -translate-x-1/2 bg-aqua shadow-[0_0_10px_var(--color-aqua)]" />
                </div>
              </div>
              <ol className="flex flex-col-reverse gap-1.5">
                {projects.map((p, i) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => seek(i)}
                      className="edit-track group flex w-full items-center gap-3 rounded-full border border-cream/10 bg-panel/60 px-4 py-2 text-left text-xs text-muted transition-colors data-[active]:border-aqua/60 data-[active]:bg-aqua/10 data-[active]:text-cream"
                    >
                      <span className="font-mono text-cream/40 group-data-[active]:text-aqua">V{i + 1}</span>
                      <span className="truncate">{p.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            {/* Card stack */}
            <ul className="relative flex flex-col gap-6 md:motion-safe:mx-auto md:motion-safe:block md:motion-safe:aspect-video md:motion-safe:w-[min(100%,calc(62svh*16/9))]">
              {projects.map((p, i) => (
                <li
                  key={p.id}
                  className="edit-card origin-top will-change-transform max-md:motion-safe:sticky max-md:motion-safe:top-[calc(5rem+env(safe-area-inset-top)+var(--i)*0.75rem)] md:motion-safe:absolute md:motion-safe:inset-0"
                  style={{ "--i": i, zIndex: i + 1 } as CSSProperties}
                >
                  <button
                    type="button"
                    onClick={() => setPlaying(p)}
                    onFocus={() => seek(i)}
                    aria-label={`Play ${p.title}, ${p.type}`}
                    className="group relative block w-full overflow-hidden rounded-[var(--radius-card)] border border-cream/10 bg-panel text-left shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.7)]"
                  >
                    <div className="relative aspect-video">
                      <YouTubeThumb id={p.id} sizes="(min-width: 768px) 70vw, 100vw" />
                      <span
                        aria-hidden="true"
                        className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-button/90 text-panel shadow-lg transition-transform duration-300 group-hover:scale-110 md:size-20"
                      >
                        <svg viewBox="0 0 10 10" className="ml-1 size-5 fill-current md:size-6">
                          <path d="M2 1l7 4-7 4z" />
                        </svg>
                      </span>
                    </div>
                    <div className="flex flex-col items-start gap-1.5 border-t border-cream/10 px-5 py-4 md:absolute md:flex-row md:items-center md:justify-between md:gap-3 md:inset-x-0 md:bottom-0 md:border-0 md:bg-gradient-to-t md:from-ink/95 md:to-transparent md:px-8 md:pt-16 md:pb-7">
                      <span className="min-w-0 text-base leading-snug font-bold tracking-tight md:truncate md:text-2xl">{p.title}</span>
                      <span className="shrink-0 rounded-full bg-raised/80 px-3 py-1.5 text-xs text-muted backdrop-blur">{p.type}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {/* Scroll distance for the stacking scene (desktop only). */}
        <div aria-hidden="true" className="hidden md:motion-safe:block" style={{ height: `${(n - 1) * 70}svh` }} />
      </div>

      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </section>
  );
}
