"use client";

import { useEffect, useRef, useState } from "react";
import { selectedWork, type Video } from "@/lib/content";
import { VideoModal, YouTubeThumb } from "./VideoPlayer";

const videos = selectedWork.videos;

/**
 * Opening frame: the Selected work thumbnails, switching with a jump cut
 * every 2.5 seconds. Clicking plays the one showing. Reduce Motion shows
 * only the first. Stops while off screen or in a background tab.
 */
export function HeroReel() {
  const ref = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState<Video | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let visible = true;
    const run = () => {
      window.clearInterval(timer);
      if (visible && !document.hidden) {
        timer = window.setInterval(() => setIndex((i) => (i + 1) % videos.length), 2500);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", run);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
    };
  }, []);

  const current = videos[index];

  return (
    <>
      <button
        ref={ref}
        type="button"
        onClick={() => setPlaying(current)}
        aria-label={`Play ${current.title}, ${current.type}`}
        className="group relative block aspect-video w-full overflow-hidden rounded-[var(--radius-card)] border border-cream/10 bg-panel shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)]"
      >
        {videos.map((v, i) => (
          <span
            key={v.id}
            aria-hidden="true"
            className={`absolute inset-0 ${i === index ? "animate-[jump-cut_0.18s_ease-out]" : "invisible"}`}
          >
            <YouTubeThumb id={v.id} sizes="(min-width: 768px) 55vw, 100vw" />
          </span>
        ))}
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/10 to-transparent" />
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-button/90 text-panel shadow-lg transition-transform duration-300 group-hover:scale-110 md:size-20"
        >
          <svg viewBox="0 0 10 10" className="ml-1 size-5 fill-current md:size-6">
            <path d="M2 1l7 4-7 4z" />
          </svg>
        </span>
        <span aria-hidden="true" className="absolute bottom-4 left-5 flex flex-wrap items-baseline gap-x-2 text-left md:bottom-6 md:left-7">
          <span className="text-sm font-bold md:text-base">{current.title}</span>
          <span className="text-xs text-muted md:text-sm">{current.type}</span>
        </span>
      </button>
      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}
