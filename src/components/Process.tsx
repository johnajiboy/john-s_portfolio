"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { processSteps, type Video } from "@/lib/content";
import { gsap, useGSAP, MOTION_OK, WIDE } from "@/lib/gsap";
import type { Shot as ShotType } from "@/lib/shots";
import { MaskHeading } from "./MaskHeading";
import { Shot } from "./Shot";

const STARTS = [0, 0.21, 0.42, 0.63]; // where each layer begins on the timeline
const clip = (video: Video, frame: ShotType["frame"]): ShotType => ({ id: video.id, frame });

/** Story: a tangled thread that comes out as one clear line. */
const THREAD =
  "M4 62C40 8 86 14 74 58S22 96 40 48s92-40 104 4-44 58-58 22 40-66 92-52 74 62 40 72-70-46-22-66 98-8 108 34-34 52-54 30 24-62 78-58 60 44 104 44 60-34 104-34 58 18 104 18 60 0 326 0";

function Story() {
  return (
    <svg viewBox="0 0 1000 110" preserveAspectRatio="none" className="pr-thread">
      <path d={THREAD} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Cut: the pieces, joined end to end. `raw` shows them as they came in, with gaps and loose ends. */
function Cut({ shots, raw = false }: { shots: ShotType[]; raw?: boolean }) {
  const widths = [2, 1.1, 1.6, 0.9, 1.9, 1.3];
  return (
    <span className="pr-clips" data-raw={raw || undefined}>
      {shots.map((s, i) => (
        <span key={i} className="pr-clip" style={{ flexGrow: widths[i % widths.length] }}>
          <Shot shot={s} size="medium" />
        </span>
      ))}
    </span>
  );
}

// The same bars every time, so the server and the browser draw the same picture.
const WAVE = Array.from({ length: 150 }, (_, i) => {
  const speech = Math.abs(Math.sin(i * 0.33) * Math.sin(i * 0.071 + 0.6));
  const height = 6 + 88 * speech * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7)));
  const x = 3 + i * 6.65;
  return `M${x.toFixed(1)} ${(50 - height / 2).toFixed(1)}V${(50 + height / 2).toFixed(1)}`;
}).join("");

/** Sound: the waveform. */
function Sound() {
  return (
    <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="pr-wave">
      <path d={WAVE} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Finish: the graded pictures, with a title over them. */
function Finish({ shots, title }: { shots: ShotType[]; title?: string }) {
  return (
    <span className="pr-clips">
      {shots.map((s, i) => (
        <span key={i} className="pr-clip" style={{ flexGrow: 1 }}>
          <Shot shot={s} size="medium" />
        </span>
      ))}
      {title && <span className="pr-title">{title}</span>}
    </span>
  );
}

/**
 * Section 5: how an edit is made, as one timeline with a layer for each step.
 * The playhead moves with the scroll. Behind it each layer is finished; ahead
 * of it, it is still raw. Wide screens hold the stage while it plays. Phones and
 * upright tablets play each layer as it scrolls up. Everything is finished
 * without JavaScript and with Reduce Motion.
 */
export function Process({ videos }: { videos: Video[] }) {
  const root = useRef<HTMLElement>(null);
  const [reached, setReached] = useState<number>(STARTS.length);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const rows = gsap.utils.toArray<HTMLElement>(".pr-row", el);
      const mm = gsap.matchMedia();
      mm.add({ wide: WIDE, motion: MOTION_OK }, (context) => {
        const { wide, motion } = context.conditions ?? {};
        if (!motion) return;
        if (wide) {
          const go = (progress: number) => {
            const x = Math.min(1, progress / 0.94); // finished a little before the stage lets go
            el.style.setProperty("--x", x.toFixed(4));
            setReached(STARTS.filter((s) => x > s).length);
          };
          gsap.to({}, {
            scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => go(s.progress), onRefresh: (s) => go(s.progress) },
          });
        } else {
          setReached(0);
          rows.forEach((row, i) =>
            gsap.fromTo(
              row,
              { "--x": 0 },
              {
                "--x": 1,
                ease: "none",
                scrollTrigger: { trigger: row, start: "top 78%", end: "top 28%", scrub: true, onEnter: () => setReached((r) => Math.max(r, i + 1)) },
              },
            ),
          );
        }
        return () => {
          el.style.removeProperty("--x");
          rows.forEach((row) => row.style.removeProperty("--x"));
          setReached(STARTS.length);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // The nature film if it is there, otherwise whatever is featured last.
  const hero = videos[videos.length - 1];
  const rest = videos.length > 1 ? videos.slice(0, -1) : videos;
  const cuts: ShotType[] = [
    clip(hero, 1),
    clip(rest[rest.length - 1], 2),
    clip(hero, 3),
    clip(rest[0], 3),
    clip(hero, 2),
    clip(rest[rest.length - 1], 3),
  ];
  const graded: ShotType[] = [clip(hero, 1), clip(hero, 3)];
  const layers: { raw: ReactNode; done: ReactNode }[] = [
    { raw: <Story />, done: <Story /> },
    { raw: <Cut shots={cuts} raw />, done: <Cut shots={cuts} /> },
    { raw: <Sound />, done: <Sound /> },
    { raw: <Finish shots={graded} />, done: <Finish shots={graded} title={hero.title} /> },
  ];

  return (
    <section id="process" ref={root} data-marker={processSteps.heading} aria-labelledby="process-title" className="pr">
      <div className="pr-stage container-full">
        <MaskHeading id="process-title" lines={["From raw footage", "to final cut"]} className="pr-heading" />
        <ol className="pr-rows">
          {processSteps.steps.map((step, i) => (
            <li key={step.title} className="pr-row" data-on={i < reached || undefined} style={{ "--s": STARTS[i] } as CSSProperties}>
              <div className="pr-text">
                <h3 className="pr-name">{step.title}</h3>
                <p>{step.text}</p>
              </div>
              <div aria-hidden="true" className="pr-lane">
                <div className="pr-layer">
                  <div className="pr-raw">{layers[i].raw}</div>
                  <div className="pr-done">{layers[i].done}</div>
                </div>
                <span className="pr-head" />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
