"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { moreEdits, type Video } from "@/lib/content";
import { MaskHeading } from "./MaskHeading";
import { RevealWipe } from "./RevealWipe";
import { VideoModal, YouTubeThumb } from "./VideoPlayer";

type Filter = (typeof moreEdits.filters)[number];

/**
 * Desktop grid spans (6-column grid): the first card is 2x2 "cards" wide and
 * tall, and the last row is stretched so the grid never has a hole.
 */
function spanFor(i: number, n: number) {
  if (n === 1) return "md:col-span-6";
  if (n === 2) return "md:col-span-3";
  if (i === 0) return "md:col-span-4 md:row-span-2";
  const lastRow = (n - 3) % 3;
  if (i > 2 && lastRow && i >= n - lastRow) return lastRow === 2 ? "md:col-span-3" : "md:col-span-6";
  return "md:col-span-2";
}

/** Section 4: filtered grid (desktop) / swipe row (phones) of the other edits. */
export function MoreEdits() {
  const listRef = useRef<HTMLUListElement>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [playing, setPlaying] = useState<Video | null>(null);

  const videos = filter === "All" ? moreEdits.videos : moreEdits.videos.filter((v) => v.filter === filter);
  const filters = moreEdits.filters.filter((f) => f === "All" || moreEdits.videos.some((v) => v.filter === f));

  // Phones: the centre card is full size and bright, its neighbours smaller and dimmer.
  useEffect(() => {
    const ul = listRef.current;
    if (!ul) return;
    const mq = window.matchMedia("(max-width: 767px)");
    let raf = 0;
    const update = () => {
      raf = 0;
      const items = ul.querySelectorAll<HTMLElement>(".me-focus");
      const centre = ul.scrollLeft + ul.clientWidth / 2;
      items.forEach((el) => {
        if (!mq.matches) {
          el.style.transform = "";
          el.style.opacity = "";
          return;
        }
        const li = el.parentElement as HTMLElement;
        const d = Math.min(1, Math.abs(li.offsetLeft + li.offsetWidth / 2 - centre) / li.offsetWidth);
        el.style.transform = `scale(${1 - 0.08 * d})`;
        el.style.opacity = String(1 - 0.45 * d);
      });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    schedule();
    const settle = window.setTimeout(schedule, 450); // after the filter glide
    ul.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    mq.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      ul.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mq.removeEventListener("change", schedule);
    };
  }, [filter]);

  const choose = (f: Filter) => {
    setFilter(f);
    listRef.current?.scrollTo({ left: 0 });
  };

  return (
    <section id="more-edits" data-marker={moreEdits.heading} aria-labelledby="more-edits-title" className="container-full">
      <MotionConfig reducedMotion="user">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 md:mb-12">
          <MaskHeading id="more-edits-title" lines={[moreEdits.heading]} className="text-[clamp(4rem,12.5vw,18rem)]" />
          <div
            role="group"
            aria-label={moreEdits.heading}
            className="-mx-5 flex max-w-[100vw] gap-1 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0 md:pb-2 [&::-webkit-scrollbar]:hidden"
          >
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => choose(f)}
                className="relative min-h-11 shrink-0 rounded-full px-4 font-semibold text-muted transition-colors hover:text-cream aria-pressed:text-panel md:px-5"
              >
                {filter === f && (
                  <motion.span
                    layoutId="more-edits-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 38 }}
                    className="absolute inset-0 rounded-full bg-button"
                  />
                )}
                <span className="relative">{f}</span>
              </button>
            ))}
          </div>
        </div>

        <ul
          ref={listRef}
          className="relative -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:snap-none md:grid-cols-6 md:gap-x-4 md:gap-y-8 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {videos.map((v, i) => {
              const large = i === 0 && videos.length > 2;
              return (
                <motion.li
                  key={v.id}
                  layout
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 260, damping: 34, opacity: { duration: 0.25 } }}
                  className={`w-[82%] shrink-0 snap-center md:w-auto ${spanFor(i, videos.length)}`}
                >
                  <div className="me-focus h-full origin-center">
                    <button
                      type="button"
                      onClick={() => setPlaying(v)}
                      aria-label={`Play ${v.title}, ${v.type}`}
                      className="group flex h-full w-full flex-col text-left"
                    >
                      <RevealWipe
                        delay={(i % 3) * 0.08}
                        className={`relative aspect-video w-full overflow-hidden rounded-[var(--radius-card)] bg-panel ${large ? "md:aspect-auto md:flex-1" : ""}`}
                      >
                        <span className="wipe-zoom absolute inset-0">
                          <span className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
                            <YouTubeThumb id={v.id} sizes={large ? "(min-width: 768px) 66vw, 82vw" : "(min-width: 768px) 50vw, 82vw"} />
                          </span>
                        </span>
                        <span aria-hidden="true" className="play-dot absolute right-3 bottom-3 size-11 md:right-4 md:bottom-4 md:size-12">
                          <svg viewBox="0 0 10 10">
                            <path d="M2 1l7 4-7 4z" />
                          </svg>
                        </span>
                      </RevealWipe>
                      <span
                        className={`flex flex-col gap-x-6 gap-y-0.5 pt-3.5 leading-snug md:pt-4 ${large ? "md:flex-row md:items-baseline md:justify-between" : ""}`}
                      >
                        <span className={`font-bold tracking-[-0.02em] ${large ? "text-lg md:text-3xl" : "text-lg"}`}>{v.title}</span>
                        <span className="text-[0.9375rem] text-muted">{v.type}</span>
                      </span>
                    </button>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </MotionConfig>

      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </section>
  );
}
