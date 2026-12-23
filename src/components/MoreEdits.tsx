"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { moreEdits, type Video } from "@/lib/content";
import { MaskHeading } from "./MaskHeading";
import { VideoModal, YouTubeThumb } from "./VideoPlayer";

type Filter = (typeof moreEdits.filters)[number];

/**
 * Desktop grid spans (6-column grid): the first card is 2x2 "cards" wide and
 * tall, and the last row is stretched so the grid never has a hole.
 */
function spanFor(i: number, n: number) {
  if (n === 1) return "md:col-span-6 md:aspect-video";
  if (n === 2) return i === 0 ? "md:col-span-4 md:aspect-video" : "md:col-span-2";
  if (i === 0) return "md:col-span-4 md:row-span-2";
  if (i <= 2) return "md:col-span-2 md:aspect-video";
  const rest = n - 3;
  const lastRow = rest % 3;
  if (lastRow && i >= n - lastRow) return lastRow === 2 ? "md:col-span-3 md:aspect-video" : "md:col-span-6 md:aspect-video";
  return "md:col-span-2 md:aspect-video";
}

/** Section 4: filtered grid (desktop) / swipe row (phones) of the other edits. */
export function MoreEdits() {
  const root = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [playing, setPlaying] = useState<Video | null>(null);

  const videos = filter === "All" ? moreEdits.videos : moreEdits.videos.filter((v) => v.filter === filter);
  const filters = moreEdits.filters.filter((f) => f === "All" || moreEdits.videos.some((v) => v.filter === f));

  // Scrolling in: each card cuts in with a fast wipe from alternating sides,
  // an aqua playhead sweeps across it, and the thumbnail settles from a zoom.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const cards = Array.from(root.current?.querySelectorAll<HTMLElement>(".me-card") ?? []);
        const tl = gsap.timeline({ scrollTrigger: { trigger: listRef.current, start: "top 85%", once: true } });
        cards.forEach((card, i) => {
          const fromLeft = i % 2 === 0;
          const at = i * 0.09;
          tl.fromTo(
            card,
            { clipPath: fromLeft ? "inset(0% 100% 0% 0% round 36px)" : "inset(0% 0% 0% 100% round 36px)" },
            { clipPath: "inset(0% 0% 0% 0% round 36px)", duration: 0.45, ease: "power3.out", clearProps: "clipPath" },
            at,
          )
            .fromTo(card.querySelector(".me-thumb"), { scale: 1.18 }, { scale: 1, duration: 0.8, ease: "power2.out", clearProps: "transform" }, at)
            .fromTo(
              card.querySelector(".me-playhead"),
              { xPercent: fromLeft ? -100 : 100, opacity: 1 },
              { xPercent: 0, duration: 0.45, ease: "power3.out" },
              at,
            )
            .to(card.querySelector(".me-playhead"), { opacity: 0, duration: 0.2 }, at + 0.4);
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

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

  // Desktop hover: tilt towards the cursor.
  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
  };
  const untilt = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.transform = "";
  };

  const choose = (f: Filter) => {
    setFilter(f);
    listRef.current?.scrollTo({ left: 0 });
  };

  return (
    <section id="more-edits" ref={root} data-marker={moreEdits.heading} aria-labelledby="more-edits-title" className="container-site">
      <div id="more-edits-title" className="heading-gap">
        <MaskHeading
          text={moreEdits.heading}
          className="text-[clamp(2.5rem,7vw,5.5rem)] leading-none font-extrabold tracking-[-0.05em]"
        />
      </div>

      <MotionConfig reducedMotion="user">
        <div
          role="group"
          aria-label={moreEdits.heading}
          className="-mx-5 mb-6 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:mb-8 md:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => choose(f)}
              className="relative min-h-11 shrink-0 rounded-full px-5 text-sm font-semibold text-muted transition-colors hover:text-cream aria-pressed:text-panel"
            >
              {filter === f && (
                <motion.span
                  layoutId="more-edits-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-aqua"
                />
              )}
              <span className="relative">{f}</span>
            </button>
          ))}
        </div>

        <ul
          ref={listRef}
          className="relative -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:snap-none md:grid-cols-6 md:gap-4 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {videos.map((v, i) => (
              <motion.li
                key={v.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 300, damping: 32, opacity: { duration: 0.25 } }}
                className={`w-[82%] shrink-0 snap-center md:w-auto ${spanFor(i, videos.length)}`}
              >
                <div className="me-focus h-full origin-center transition-[transform,opacity] duration-150 ease-out">
                  <button
                    type="button"
                    onClick={() => setPlaying(v)}
                    onPointerMove={tilt}
                    onPointerLeave={untilt}
                    aria-label={`Play ${v.title}, ${v.type}`}
                    className="me-card group relative block aspect-video h-full w-full overflow-hidden rounded-[var(--radius-card)] border border-cream/10 bg-panel text-left transition-transform duration-300 ease-out md:aspect-auto"
                  >
                    <span aria-hidden="true" className="absolute inset-0 overflow-hidden">
                      <span className="me-thumb absolute inset-0 block transition-transform duration-500 ease-out group-hover:scale-[1.06]">
                        <YouTubeThumb id={v.id} sizes={i === 0 ? "(min-width: 768px) 66vw, 82vw" : "(min-width: 768px) 33vw, 82vw"} />
                      </span>
                    </span>
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/25 to-transparent" />
                    <span aria-hidden="true" className="me-playhead pointer-events-none absolute inset-0 opacity-0">
                      <span className="absolute inset-y-0 right-0 w-0.5 bg-aqua shadow-[0_0_14px_var(--color-aqua)]" />
                    </span>
                    <span
                      aria-hidden="true"
                      className={`absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-button/90 text-panel shadow-lg transition-transform duration-300 group-hover:scale-[1.18] md:top-4 md:right-4 md:size-12 ${
                        // The large desktop card has room for a centred button.
                        i === 0 ? "md:top-1/2 md:right-auto md:left-1/2 md:size-20 md:-translate-x-1/2 md:-translate-y-1/2 md:group-hover:scale-[1.18]" : ""
                      }`}
                    >
                      <svg viewBox="0 0 10 10" className="ml-0.5 size-4 fill-current md:size-5">
                        <path d="M2 1l7 4-7 4z" />
                      </svg>
                    </span>
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 md:p-5">
                      <span className={`leading-tight font-bold tracking-tight ${i === 0 ? "text-lg md:text-3xl" : "text-base"}`}>
                        {v.title}
                      </span>
                      <span className="text-xs text-muted md:text-sm">{v.type}</span>
                    </span>
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </MotionConfig>

      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </section>
  );
}
