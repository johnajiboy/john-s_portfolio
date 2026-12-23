"use client";

import { useRef, useState, type CSSProperties, type FocusEvent } from "react";
import { gsap, ScrollTrigger, useGSAP, MOTION_OK, WIDE } from "@/lib/gsap";
import { scrollToY } from "@/lib/scroll";
import { selectedWork, type Video } from "@/lib/content";
import { Letters } from "./Letters";
import { MaskHeading } from "./MaskHeading";
import { VideoModal, YouTubeThumb } from "./VideoPlayer";

/**
 * Section 3. Wide screens: the stage holds (CSS sticky) while scrolling runs a
 * film strip sideways: the heading, then each project. Frames grow as they
 * reach the middle, their pictures drift inside them and the titles rise.
 * Phones and upright tablets: a plain list, each frame growing as it scrolls
 * up. Reduce Motion: the list, still.
 */
export function SelectedEdits({ projects }: { projects: Video[] }) {
  const root = useRef<HTMLElement>(null);
  const panRef = useRef<ScrollTrigger | null>(null);
  const [playing, setPlaying] = useState<Video | null>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const stage = el.querySelector<HTMLElement>(".sw-stage")!;
      const strip = el.querySelector<HTMLElement>(".sw-strip")!;
      const cards = Array.from(el.querySelectorAll<HTMLElement>(".sw-card")).map((card) => ({
        card,
        frame: card.querySelector(".sw-frame"),
        image: card.querySelector(".sw-image"),
        letters: card.querySelectorAll(".mask-letter"),
      }));
      const rise = { yPercent: 125, duration: 0.7, ease: "expo.out", stagger: 0.018 };

      const strips = () => {
        const pan = gsap.to(strip, {
          x: () => stage.clientWidth - strip.offsetWidth,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: true, // Lenis already smooths the scroll position
            invalidateOnRefresh: true,
          },
        });
        panRef.current = pan.scrollTrigger ?? null;

        for (const { card, frame, image, letters } of cards) {
          const along = { trigger: card, containerAnimation: pan, start: "left right" };
          gsap.fromTo(frame, { scale: 0.82 }, { scale: 1, ease: "none", scrollTrigger: { ...along, end: "center center", scrub: true } });
          gsap.fromTo(image, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { ...along, end: "right left", scrub: true } });
          gsap.from(letters, { ...rise, scrollTrigger: { ...along, start: "left 62%", toggleActions: "play none none reverse" } });
        }
        return () => {
          panRef.current = null;
        };
      };

      const list = () => {
        for (const { card, frame, image, letters } of cards) {
          const up = { trigger: card, start: "top bottom", end: "center center", scrub: true };
          gsap.fromTo(frame, { scale: 0.86 }, { scale: 1, ease: "none", scrollTrigger: up });
          gsap.fromTo(image, { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: up });
          gsap.from(letters, { ...rise, scrollTrigger: { trigger: letters[0], start: "top 92%", once: true } });
        }
      };

      const mm = gsap.matchMedia();
      mm.add({ wide: WIDE, motion: MOTION_OK }, (context) => {
        const { wide, motion } = context.conditions ?? {};
        if (motion) return wide ? strips() : list();
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [projects.length], revertOnUpdate: true },
  );

  /** Keyboard focus runs the strip to that project, so it is never off screen. */
  const reach = (e: FocusEvent<HTMLElement>) => {
    const pan = panRef.current;
    const card = e.currentTarget.closest<HTMLElement>(".sw-card");
    if (!pan || !card || !e.currentTarget.matches(":focus-visible")) return;
    const strip = card.closest<HTMLElement>(".sw-strip")!;
    const travel = strip.offsetWidth - window.innerWidth;
    const x = card.offsetLeft + card.offsetWidth / 2 - window.innerWidth / 2;
    scrollToY(pan.start + (pan.end - pan.start) * gsap.utils.clamp(0, 1, x / travel));
  };

  return (
    <section id="work" ref={root} data-marker={selectedWork.heading} aria-labelledby="work-title" className="sw" style={{ "--extra": projects.length - 3 } as CSSProperties}>
      <div className="sw-stage">
        <div className="sw-strip">
          <MaskHeading id="work-title" lines={selectedWork.heading.split(" ")} className="sw-heading" />
          <ul className="sw-list">
            {projects.map((p) => (
              <li key={p.id} className="sw-card">
                <h3>
                  <button
                    type="button"
                    onClick={() => setPlaying(p)}
                    onFocus={reach}
                    aria-label={`Play ${p.title}, ${p.type}`}
                    className="group block w-full text-left"
                  >
                    <span className="sw-frame">
                      <span className="sw-image">
                        <YouTubeThumb id={p.id} sizes="(min-width: 768px) 70vw, 100vw" />
                      </span>
                      <span aria-hidden="true" className="play-dot absolute top-1/2 left-1/2 -mt-8 -ml-8 size-16 md:-mt-10 md:-ml-10 md:size-20">
                        <svg viewBox="0 0 10 10">
                          <path d="M2 1l7 4-7 4z" />
                        </svg>
                      </span>
                    </span>
                    <span className="sw-caption">
                      <span className="sw-name">
                        <Letters text={p.title} />
                      </span>
                      <span className="text-muted">{p.type}</span>
                    </span>
                  </button>
                </h3>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <VideoModal video={playing} onClose={() => setPlaying(null)} />
    </section>
  );
}
