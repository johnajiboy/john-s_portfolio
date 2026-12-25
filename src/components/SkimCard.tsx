"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { Video } from "@/lib/content";
import { framesOf, type Shot as ShotType } from "@/lib/shots";
import { PlayDot, usePlayer } from "./Player";
import { RevealWipe } from "./RevealWipe";
import { Reel } from "./Shot";
import { useCuts } from "./useCuts";

type Props = {
  video: Video;
  all: Video[];
  large?: boolean;
  delay?: number;
  /** Phones: the card in the middle of the swipe row plays through its frames by itself. */
  centred?: boolean;
};

/**
 * A video card that can be skimmed, the way editors skim a clip: moving the
 * mouse across it runs through frames from inside the video, with a playhead
 * under the cursor. Clicking plays the video.
 */
export function SkimCard({ video, all, large = false, delay = 0, centred = false }: Props) {
  const picture = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const play = usePlayer();
  const [skim, setSkim] = useState<number | null>(null); // 0 to 2 while the mouse is over the picture
  const [touched, setTouched] = useState(false); // frames are only fetched once they are needed
  const cuts = useCuts(picture, 1200, { paused: !centred });

  const cover: ShotType = { id: video.id, frame: 0 };
  const shots = touched || centred ? [cover, ...framesOf(video.id)] : [cover];
  const at = skim !== null ? skim + 1 : centred ? cuts % 4 : 0;

  const move = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !picture.current) return;
    const r = picture.current.getBoundingClientRect();
    const x = Math.min(0.999, Math.max(0, (e.clientX - r.left) / r.width));
    if (line.current) line.current.style.transform = `translateX(${x * 100}%)`;
    setTouched(true);
    setSkim(Math.floor(x * 3));
  };

  return (
    <button
      type="button"
      onClick={() => play(all, video, picture.current)}
      onPointerMove={move}
      onPointerLeave={() => setSkim(null)}
      aria-label={`Play ${video.title}, ${video.type}`}
      className="group flex h-full w-full flex-col text-left"
    >
      <RevealWipe
        delay={delay}
        className={`relative aspect-video w-full overflow-hidden rounded-[var(--radius-card)] bg-panel ${large ? "md:aspect-auto md:flex-1" : ""}`}
      >
        <span ref={picture} aria-hidden="true" className="wipe-zoom absolute inset-0">
          <Reel shots={shots} at={Math.min(at, shots.length - 1)} size={large ? "large" : "medium"} all />
        </span>
        <span aria-hidden="true" className="sk-track" data-on={skim !== null || undefined}>
          <span ref={line} className="sk-line" />
        </span>
        <PlayDot className="absolute right-3 bottom-3 z-[2] size-11 md:right-4 md:bottom-4 md:size-12" />
      </RevealWipe>
      <span className={`flex flex-col gap-x-6 gap-y-0.5 pt-3.5 leading-snug ${large ? "md:flex-row md:items-baseline md:justify-between" : ""}`}>
        <span className="me-name">{video.title}</span>
        <span className="text-[0.9375rem] text-muted">{video.type}</span>
      </span>
    </button>
  );
}
