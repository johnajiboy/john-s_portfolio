"use client";

import { useRef } from "react";
import type { Video } from "@/lib/content";
import { shotsOf } from "@/lib/shots";
import { PlayDot, usePlayer } from "./Player";
import { Reel } from "./Shot";
import { useCuts } from "./useCuts";

/** The shots the opening cuts between: the cover and two frames from each Selected work video. */
export function heroShots(videos: Video[]) {
  // The last video opens and closes the scene: its picture is the sharpest at full screen.
  return [...videos.slice(-1), ...videos.slice(0, -1)].flatMap((video) => shotsOf(video.id).map((shot) => ({ video, shot })));
}

/**
 * The opening's monitor, sitting on the playhead. It jump-cuts through John's
 * footage. While `cut` is set, scrolling picks the shot instead. Clicking plays
 * the video showing. Reduce Motion shows only the first.
 */
export function HeroReel({ videos, cut }: { videos: Video[]; cut: number | null }) {
  const ref = useRef<HTMLButtonElement>(null);
  const play = usePlayer();
  const shots = heroShots(videos);
  const count = useCuts(ref, 1700, { paused: cut !== null });
  const at = (cut ?? count) % shots.length;
  const { video } = shots[at];

  return (
    <button
      ref={ref}
      type="button"
      onClick={(e) => play(videos, video, e.currentTarget)}
      aria-label={`Play ${video.title}, ${video.type}`}
      className="hero-frame group"
    >
      <span aria-hidden="true" className="hero-media">
        <span className="hero-zoom">
          <Reel shots={shots.map((s) => s.shot)} at={at} eager all={cut !== null} />
        </span>
      </span>
      <span aria-hidden="true" className="hero-tag">
        <PlayDot className="size-9 shrink-0" />
        <span className="hero-tag-text">
          <span className="font-bold">{video.title}</span>
          <span className="text-muted">{video.type}</span>
        </span>
      </span>
    </button>
  );
}
