"use client";

import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { gsap, ScrollTrigger, useGSAP, DESKTOP_MOTION } from "@/lib/gsap";
import { scrollToY } from "@/lib/scroll";
import { placeholderProjects as projects } from "@/lib/placeholder-projects";
import { MaskHeading } from "./MaskHeading";
import { VideoSurface } from "./VideoSurface";

const n = projects.length;

/**
 * Section 3. Desktop: the section holds (CSS sticky) while projects stack
 * over each other like layers on a timeline, with a track list and playhead.
 * Phones: a simpler native sticky stack. Reduce Motion: a plain list.
 */
export function SelectedEdits() {
  const root = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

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
            start: "top top",
            end: "bottom bottom",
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
      id="selected-edits"
      ref={root}
      data-marker="Selected edits"
      aria-labelledby="selected-edits-title"
      className="relative bg-ink"
    >
      <header className="mx-auto flex max-w-7xl flex-col gap-3 px-5 pt-24 pb-10 md:px-8 md:pt-32">
        <p className="font-mono text-xs tracking-widest text-aqua">03 · SELECTED EDITS</p>
        <div id="selected-edits-title">
          <MaskHeading
            text="Selected edits"
            className="text-[clamp(2.25rem,6vw,5rem)] leading-none font-semibold tracking-[-0.03em]"
          />
        </div>
        <p className="text-sm text-cream/60">
          Four to six featured projects. <span className="placeholder-tag">Placeholder projects</span>
        </p>
      </header>

      <div
        ref={stackRef}
        className="md:motion-safe:h-[calc(var(--n)*85svh)]"
        style={{ "--n": n } as CSSProperties}
      >
        <div className="md:motion-safe:sticky md:motion-safe:top-0 md:motion-safe:flex md:motion-safe:h-svh md:motion-safe:items-center">
          <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 md:px-8 md:motion-safe:grid-cols-[minmax(13rem,1fr)_3fr] md:motion-safe:items-center">
            {/* Timeline track list (desktop scene only) */}
            <div className="hidden md:motion-safe:block" aria-hidden="true">
              <div className="mb-3 flex justify-between font-mono text-[0.65rem] tracking-widest text-cream/40">
                <span>TIMELINE</span>
                <span className="edit-timecode text-aqua">00:00:00:00</span>
              </div>
              <div className="relative mb-4 h-6 border-b border-cream/15 bg-[repeating-linear-gradient(90deg,rgb(245_235_215/0.2)_0_1px,transparent_1px_12px)] bg-[length:100%_40%] bg-bottom bg-no-repeat">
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
                      className="edit-track group flex w-full items-center gap-3 rounded-md border border-cream/10 bg-panel/60 px-3 py-2 text-left text-xs text-cream/50 transition-colors data-[active]:border-aqua/60 data-[active]:bg-aqua/10 data-[active]:text-cream"
                    >
                      <span className="font-mono text-cream/40 group-data-[active]:text-aqua">V{i + 1}</span>
                      <span className="truncate">{p.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            {/* Card stack */}
            <ul className="relative flex flex-col gap-6 md:motion-safe:mx-auto md:motion-safe:block md:motion-safe:aspect-video md:motion-safe:w-[min(100%,calc(68svh*16/9))]">
              {projects.map((p, i) => (
                <li
                  key={p.id}
                  className="edit-card origin-top will-change-transform max-md:motion-safe:sticky max-md:motion-safe:top-[calc(5rem+env(safe-area-inset-top)+var(--i)*0.75rem)] md:motion-safe:absolute md:motion-safe:inset-0"
                  style={{ "--i": i, zIndex: i + 1 } as CSSProperties}
                >
                  <Link
                    href="/work"
                    onFocus={() => seek(i)}
                    className="group relative block overflow-hidden rounded-2xl border border-cream/10 bg-panel shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.8)]"
                  >
                    <div className="relative aspect-video">
                      {p.aspect === "9:16" ? (
                        <div className="absolute inset-0 grid place-items-center bg-[#0e1314]">
                          <VideoSurface label={`${p.title} (9:16)`} tone={i} className="h-full aspect-[9/16]" />
                        </div>
                      ) : (
                        <VideoSurface label={`${p.title} (16:9)`} tone={i} className="absolute inset-0" />
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-cream/10 px-4 py-3 md:absolute md:inset-x-0 md:bottom-0 md:border-0 md:bg-gradient-to-t md:from-ink/95 md:to-transparent md:px-6 md:pt-16 md:pb-5">
                      <div className="flex min-w-0 items-baseline gap-3">
                        <span className="font-mono text-xs text-aqua">{String(i + 1).padStart(2, "0")}</span>
                        <span className="truncate text-base font-medium md:text-xl">{p.title}</span>
                      </div>
                      <span className="shrink-0 rounded-full border border-cream/20 px-2.5 py-1 text-[0.7rem] text-cream/70">
                        {p.category} <span className="text-[#ffcf8a]">(placeholder)</span>
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl justify-center px-5 py-16 md:px-8 md:py-24">
        <Link href="/work" className="btn btn-ghost">
          See all work <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
