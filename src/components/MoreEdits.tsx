"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { moreEdits, type FilteredVideo } from "@/lib/content";
import { MaskHeading } from "./MaskHeading";
import { SkimCard } from "./SkimCard";

const ALL = moreEdits.filters[0];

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

/** Section 4: the other edits, filtered. A grid on desktop and a swipe row on phones; every card can be skimmed. */
export function MoreEdits({ videos: every, filters: names }: { videos: FilteredVideo[]; filters: string[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [filter, setFilter] = useState(ALL);
  const [centre, setCentre] = useState(-1); // phones: the card in the middle of the row

  const videos = filter === ALL ? every : every.filter((v) => v.filter === filter);
  const countOf = (f: string) => (f === ALL ? every.length : every.filter((v) => v.filter === f).length);
  const filters = [ALL, ...names.filter(countOf)];

  // Phones: the centre card is full size and bright, its neighbours smaller and dimmer.
  useEffect(() => {
    const ul = listRef.current;
    if (!ul) return;
    const mq = window.matchMedia("(max-width: 767px)");
    let raf = 0;
    const update = () => {
      raf = 0;
      const items = ul.querySelectorAll<HTMLElement>(".me-focus");
      const middle = ul.scrollLeft + ul.clientWidth / 2;
      let nearest = -1;
      let best = Infinity;
      items.forEach((el, i) => {
        if (!mq.matches) {
          el.style.transform = "";
          el.style.opacity = "";
          return;
        }
        const li = el.parentElement as HTMLElement;
        const away = Math.abs(li.offsetLeft + li.offsetWidth / 2 - middle);
        if (away < best) [best, nearest] = [away, i];
        const d = Math.min(1, away / li.offsetWidth);
        el.style.transform = `scale(${1 - 0.08 * d})`;
        el.style.opacity = String(1 - 0.45 * d);
      });
      setCentre(nearest);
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

  const choose = (f: string) => {
    setFilter(f);
    listRef.current?.scrollTo({ left: 0 });
  };

  return (
    <section id="more-edits" data-marker={moreEdits.heading} aria-labelledby="more-edits-title" className="container-full">
      <MotionConfig reducedMotion="user">
        <div className="mb-[var(--h2-gap)] flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <MaskHeading id="more-edits-title" lines={[moreEdits.heading]} />
          <div
            role="group"
            aria-label={moreEdits.heading}
            className="seg -mx-5 max-w-[100vw] px-5 md:mx-0 md:px-0"
          >
            <div className="seg-track">
              {filters.map((f) => (
                <button key={f} type="button" aria-pressed={filter === f} onClick={() => choose(f)} className="seg-item">
                  {filter === f && (
                    <motion.span layoutId="more-edits-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} className="seg-pill" />
                  )}
                  <span className="relative">{f}</span>
                  <span className="seg-count">{countOf(f)}</span>
                </button>
              ))}
            </div>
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
                  <h3 className="me-focus h-full origin-center">
                    <SkimCard video={v} all={videos} large={large} delay={(i % 3) * 0.08} centred={i === centre} />
                  </h3>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </MotionConfig>
    </section>
  );
}
