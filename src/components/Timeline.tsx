"use client";

import { useRef, type PointerEvent } from "react";
import type { Video } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from "@/lib/gsap";
import type { Shot as ShotType } from "@/lib/shots";
import { usePlayer } from "./Player";
import { Shot } from "./Shot";

type Clip = { video: Video; frames: ShotType["frame"][] };

const LAYERS = 3;
const FRAMES: ShotType["frame"][][] = [[1, 2, 3], [3], [1, 3], [2, 1]];
const SPEED = 34; // pixels a second while the page is still

/** Shares the videos between the layers, as clips of different lengths. Short lists repeat, so a layer always fills a wide screen. */
function layersOf(videos: Video[]): Clip[][] {
  return Array.from({ length: LAYERS }, (_, layer) => {
    const own = videos.filter((_, i) => i % LAYERS === layer);
    const list = own.length ? own : videos;
    const clips: Clip[] = [];
    let frames = 0;
    for (let i = 0; frames < 11 || i % list.length; i++) {
      const cut = FRAMES[(i * 3 + layer) % FRAMES.length];
      clips.push({ video: list[i % list.length], frames: cut });
      frames += cut.length;
    }
    return clips;
  });
}

/**
 * John's edits as an editing timeline: layers of clips sliding under a fixed
 * playhead, faster while the page scrolls. It is a picture for screen readers
 * and the keyboard, which have the same videos further down; with a mouse or a
 * finger every clip also plays. Stops off screen, and while hovered or touched.
 */
export function Timeline({ videos }: { videos: Video[] }) {
  const root = useRef<HTMLDivElement>(null);
  const clock = useRef<gsap.core.Timeline | null>(null);
  const stops = useRef({ away: false, held: false });
  const play = usePlayer();

  const stop = (why: "away" | "held", on: boolean) => {
    stops.current[why] = on;
    const tl = clock.current;
    if (tl) gsap.to(tl, { timeScale: stops.current.away || stops.current.held ? 0 : 1, duration: stops.current.away ? 0 : 0.5, overwrite: true });
  };

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline();
        // Every layer moves at the same pace, as one timeline does.
        for (const layer of el.querySelectorAll<HTMLElement>(".tl-run"))
          tl.to(layer, { xPercent: -50, duration: layer.scrollWidth / 2 / SPEED, ease: "none", repeat: -1 }, 0);
        clock.current = tl;
        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => stop("away", !self.isActive),
          onUpdate: (self) => {
            if (stops.current.away || stops.current.held) return;
            tl.timeScale(Math.max(tl.timeScale(), 1 + Math.min(9, Math.abs(self.getVelocity()) / 260)));
            gsap.to(tl, { timeScale: 1, duration: 0.9, ease: "power2.out", overwrite: true });
          },
        });
        return () => {
          clock.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [videos.length], revertOnUpdate: true },
  );

  const release = () => stop("held", false);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="tl"
      onPointerEnter={(e: PointerEvent) => e.pointerType === "mouse" && stop("held", true)}
      onPointerLeave={release}
      onPointerDown={() => stop("held", true)}
      onPointerUp={(e) => e.pointerType !== "mouse" && release()}
      onPointerCancel={release}
    >
      {layersOf(videos).map((clips, layer) => (
        <div key={layer} className="tl-layer">
          <div className="tl-run">
            {[0, 1].map((copy) => (
              <div key={copy} className="tl-half">
                {clips.map((c, i) => (
                  <button
                    key={i}
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => play(videos, c.video, e.currentTarget.querySelector(".tl-frame"))}
                    className="tl-clip"
                  >
                    <span className="tl-name">{c.video.title}</span>
                    <span className="tl-frames">
                      {c.frames.map((frame, f) => (
                        <span key={f} className="tl-frame">
                          <Shot shot={{ id: c.video.id, frame }} size="small" />
                        </span>
                      ))}
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
