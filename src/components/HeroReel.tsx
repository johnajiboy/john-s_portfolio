"use client";

import { useEffect, useRef, useState } from "react";
import { selectedWork, type Video } from "@/lib/content";
import { VideoModal, YouTubeThumb } from "./VideoPlayer";

// The last video opens and closes the scene: its still is the sharpest at full screen.
const videos = [...selectedWork.videos.slice(-1), ...selectedWork.videos.slice(0, -1)];

/**
 * Opening frame: the Selected work thumbnails, switching with a jump cut every
 * 2.5 seconds. While `cut` is set, scrolling picks the shot instead. Clicking
 * plays the one showing. Reduce Motion shows only the first. Stops while off
 * screen or in a background tab.
 */
export function HeroReel({ cut }: { cut: number | null }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState<Video | null>(null);
  const scrubbed = cut !== null;

  useEffect(() => {
    const el = ref.current;
    if (!el || scrubbed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
  }, [scrubbed]);

  const shown = cut ?? index;
  const current = videos[shown];

  return (
    <>
      <button
        ref={ref}
        type="button"
        onClick={() => setPlaying(current)}
        aria-label={`Play ${current.title}, ${current.type}`}
        className="hero-frame group"
      >
        <span aria-hidden="true" className="hero-media">
          <span className="hero-zoom">
            {videos.map((v, i) => (
              <span
                key={v.id}
                className={`absolute inset-0 ${i === shown ? "animate-[jump-cut_0.18s_ease-out]" : "invisible"}`}
              >
                <YouTubeThumb id={v.id} sizes="100vw" />
              </span>
            ))}
          </span>
        </span>
        <span aria-hidden="true" className="hero-play">
          <span className="grid size-full place-items-center rounded-full bg-button text-panel transition-transform duration-300 group-hover:scale-110">
            <svg viewBox="0 0 10 10" className="ml-[6%] size-[32%] fill-current">
              <path d="M2 1l7 4-7 4z" />
            </svg>
          </span>
        </span>
        <span aria-hidden="true" className="hero-caption">
          <span className="font-bold">{current.title}</span>
          <span className="text-muted">{current.type}</span>
        </span>
      </button>
      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}
