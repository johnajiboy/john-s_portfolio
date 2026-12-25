"use client";

import { useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { selectedWork, type Video } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP, MOTION_OK, WIDE } from "@/lib/gsap";
import { scrollToY } from "@/lib/scroll";
import { shotsOf } from "@/lib/shots";
import { MaskHeading } from "./MaskHeading";
import { PlayDot, usePlayer } from "./Player";
import { Reel } from "./Shot";
import { useCuts } from "./useCuts";

const WIPE = 0.35; // how much of each video's share of the scroll the wipe to it takes
const SHOTS = 3;

/**
 * Section 3. Wide screens: the stage holds (CSS sticky) with the titles on the
 * left and one large monitor on the right. Scrolling scrubs through frames of
 * each video, then wipes to the next one, with the aqua line leading the wipe
 * and filling under the title. Phones and upright tablets: a list, each frame
 * growing as it scrolls up and cutting through its own footage. Reduce Motion:
 * the list, still.
 */
export function SelectedEdits({ projects }: { projects: Video[] }) {
  const n = projects.length;
  const root = useRef<HTMLElement>(null);
  const scene = useRef<ScrollTrigger | null>(null);
  const [spot, setSpot] = useState<{ on: number; shot: number } | null>(null); // null: the list

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const all = (s: string) => gsap.utils.toArray<HTMLElement>(s, el);
      const frames = all(".sw-frame");

      const monitor = () => {
        const edge = el.querySelector(".sw-edge");
        const bars = all(".sw-bar");
        // More titles than fit beside the monitor: they move up as the videos play, so the current one stays in view.
        const spare = () => Math.min(0, el.querySelector(".sw-desk")!.clientHeight - el.querySelector<HTMLElement>(".sw-list")!.offsetHeight);
        const show = (progress: number) => {
          const at = Math.min(n - 0.001, progress * n);
          const i = Math.floor(at);
          // A video takes over once its wipe is past the middle.
          const next = i + 1 < n && at - i > 1 - WIPE / 2 ? i + 1 : i;
          const shot = next === i ? Math.min(SHOTS - 1, Math.floor(((at - i) / (1 - WIPE / 2)) * SHOTS)) : 0;
          setSpot((s) => (s?.on === next && s.shot === shot ? s : { on: next, shot }));
        };
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: true, // Lenis already smooths the scroll position
            invalidateOnRefresh: true,
            onUpdate: (self) => show(self.progress),
            onRefresh: (self) => show(self.progress),
          },
        });
        scene.current = tl.scrollTrigger ?? null;
        tl.fromTo(all(".sw-text"), { y: 0 }, { y: spare, duration: n }, 0);
        frames.forEach((frame, i) => {
          tl.fromTo(bars[i], { scaleX: 0 }, { scaleX: 1, duration: 1 }, i);
          tl.fromTo(frame.querySelector(".sw-image"), { scale: 1.1 }, { scale: 1, duration: 1 }, i);
          if (!i) return;
          const wipe = { duration: WIPE, ease: "power2.inOut" };
          tl.fromTo(frame, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...wipe }, i - WIPE);
          // The line that leads the wipe across the monitor.
          tl.fromTo(edge, { xPercent: 100, autoAlpha: 1 }, { xPercent: 0, ...wipe, immediateRender: false }, i - WIPE);
          tl.set(edge, { autoAlpha: 0 }, i);
        });
        return () => {
          scene.current = null;
          setSpot(null);
        };
      };

      const list = () => {
        for (const frame of frames) {
          const up = { trigger: frame, start: "top bottom", end: "center center", scrub: true };
          gsap.fromTo(frame, { scale: 0.88 }, { scale: 1, ease: "none", scrollTrigger: up });
          gsap.fromTo(frame.querySelector(".sw-image"), { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: up });
        }
      };

      const mm = gsap.matchMedia();
      mm.add({ wide: WIDE, motion: MOTION_OK }, (context) => {
        const { wide, motion } = context.conditions ?? {};
        if (motion) return wide ? monitor() : list();
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [n], revertOnUpdate: true },
  );

  /** Keyboard focus scrolls to that video, so the monitor always shows the title in focus. */
  const reach = (i: number) => (e: FocusEvent<HTMLElement>) => {
    const st = scene.current;
    if (st && e.currentTarget.matches(":focus-visible")) scrollToY(st.start + ((i + 0.05) / n) * (st.end - st.start));
  };

  return (
    <section
      id="work"
      ref={root}
      data-marker={selectedWork.heading}
      aria-labelledby="work-title"
      className="sw"
      style={{ "--n": n } as CSSProperties}
    >
      <div className="sw-stage container-full">
        <MaskHeading id="work-title" lines={[selectedWork.heading]} className="sw-heading" />
        <div className="sw-desk">
          <ul className="sw-list">
            {projects.map((p, i) => (
              <Project
                key={p.id}
                project={p}
                all={projects}
                on={spot ? spot.on === i : undefined}
                shot={spot ? (spot.on === i ? spot.shot : spot.on > i ? SHOTS - 1 : 0) : null}
                onFocus={reach(i)}
              />
            ))}
          </ul>
          <span aria-hidden="true" className="sw-lead">
            <span className="sw-edge" />
          </span>
        </div>
      </div>
    </section>
  );
}

type ProjectProps = {
  project: Video;
  all: Video[];
  on?: boolean;
  shot: number | null;
  onFocus: (e: FocusEvent<HTMLElement>) => void;
};

function Project({ project: p, all, on, shot, onFocus }: ProjectProps) {
  const frame = useRef<HTMLButtonElement>(null);
  const play = usePlayer();
  // In the list, a frame near the middle of the screen cuts through its own footage.
  const cuts = useCuts(frame, 1500, { paused: shot !== null, margin: "-25% 0px -25% 0px" });
  const open = () => play(all, p, frame.current);
  return (
    <li className="sw-item" data-on={on}>
      {/* The title is the control for keyboards and screen readers. */}
      <button ref={frame} type="button" tabIndex={-1} aria-hidden="true" onClick={open} className="sw-frame group">
        <span className="sw-image">
          <Reel shots={shotsOf(p.id)} at={shot ?? cuts % SHOTS} />
        </span>
        <PlayDot className="absolute right-4 bottom-4 size-12 md:right-6 md:bottom-6 md:size-16" />
      </button>
      <div className="sw-text">
        <h3>
          <button type="button" onClick={open} onFocus={onFocus} aria-label={`Play ${p.title}, ${p.type}`} className="sw-name">
            {p.title}
          </button>
        </h3>
        <p className="sw-type">{p.type}</p>
        <span aria-hidden="true" className="sw-line">
          <span className="sw-bar" />
        </span>
      </div>
    </li>
  );
}
