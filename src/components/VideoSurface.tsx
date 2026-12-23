"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

type Props = {
  /** Real video file. Leave empty to show a marked placeholder. */
  src?: string;
  /** Still image shown before playback and if autoplay is blocked. */
  poster?: string;
  label: string;
  note?: string;
  /** Run the placeholder's motion and timecode while on screen. */
  animated?: boolean;
  tone?: number;
  className?: string;
};

export function VideoSurface({ src, poster, label, note, animated = false, tone = 0, className = "" }: Props) {
  if (src) return <AutoplayVideo src={src} poster={poster} label={label} className={className} />;
  return <PlaceholderVideo label={label} note={note} animated={animated} tone={tone} className={className} />;
}

/** Silent, inline, looping video that only plays while on screen. */
function AutoplayVideo({ src, poster, label, className }: { src: string; poster?: string; label: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => setBlocked(true));
      else video.pause();
    });
    io.observe(video);
    return () => io.disconnect();
  }, []);

  if (blocked && poster) {
    return (
      <div className={`relative ${className}`}>
        <Image src={poster} alt={label} fill sizes="100vw" className="object-cover" />
      </div>
    );
  }
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
      className={`object-cover ${className}`}
    />
  );
}

const TONES: [string, string][] = [
  ["#123c3a", "#1f5f5a"],
  ["#2a2620", "#3d3528"],
  ["#14303b", "#1d4b52"],
  ["#2b1f24", "#123c3a"],
  ["#1b2a22", "#2a3d33"],
];

function formatTimecode(frames: number) {
  const fps = 25;
  const f = frames % fps;
  const s = Math.floor(frames / fps);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f)}`;
}

/** PLACEHOLDER: stands in for a real clip until videos are added in the admin. */
function PlaceholderVideo({ label, note, animated, tone, className }: { label: string; note?: string; animated: boolean; tone: number; className: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const [a, b] = TONES[tone % TONES.length];

  useEffect(() => {
    const root = rootRef.current;
    const out = tcRef.current;
    if (!animated || !root || !out) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let last = 0;
    let elapsed = 0;
    const frame = (t: number) => {
      if (last) elapsed += Math.min(t - last, 100);
      last = t;
      out.textContent = formatTimecode(Math.floor(elapsed / 40) % (15 * 25));
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      root.dataset.playing = String(entry.isIntersecting);
      if (entry.isIntersecting) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(root);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [animated]);

  return (
    <div
      ref={rootRef}
      data-playing="false"
      role="img"
      aria-label={`Placeholder video: ${label}`}
      className={`relative isolate overflow-hidden bg-panel ${className}`}
      style={{ "--tone": a, "--tone-2": b } as CSSProperties}
    >
      <div className="pv-drift absolute inset-y-0 left-0 w-[200%] opacity-80" />
      <div className="pv-stripes absolute inset-0" />
      <div className="absolute inset-3 rounded-sm border border-cream/10 md:inset-5" />
      <div className="absolute inset-0 grid place-items-center p-6 text-center">
        <div className="flex flex-col items-center gap-2">
          <span className="placeholder-tag">Placeholder video</span>
          <span className="font-mono text-xs tracking-wide text-cream/60">{label}</span>
          {note && <span className="max-w-xs text-xs text-cream/45">{note}</span>}
        </div>
      </div>
      <div className="absolute right-4 bottom-3 flex items-center gap-2 font-mono text-[0.65rem] tracking-wider text-cream/55 md:right-6 md:bottom-4">
        {animated && <span className="size-1.5 rounded-full bg-[#ff5a4e]" />}
        <span ref={tcRef}>00:00:00:00</span>
      </div>
    </div>
  );
}
