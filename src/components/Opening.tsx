"use client";

import Link from "next/link";
import { useRef, useState, type MouseEvent } from "react";
import { opening } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from "@/lib/gsap";
import { scrollToSection } from "@/lib/scroll";
import { HeroReel } from "./HeroReel";
import { StartButton } from "./StartButton";
import { LetterHeadline } from "./LetterHeadline";

const RATIO = 16 / 9;
/** Room for the frame beside the headline. Same query as in globals.css. */
const WIDE = "(min-width: 768px) and (min-height: 560px) and (min-aspect-ratio: 11/10)";

/** Which shot the wide scene shows at a point in the scroll (null: the timer decides). */
const cutAt = (p: number) => (p < 0.015 ? null : p < 0.18 ? 1 : p < 0.36 ? 2 : 0);

/**
 * Section 1. Wide screens: the headline fills the screen with the video frame set
 * into its first line. The stage holds (CSS sticky) while scrolling parts the
 * two words and grows the frame to full screen. Phones and upright tablets: text and buttons first,
 * then the frame, which opens to the screen edges as it scrolls up. Reduce
 * Motion: the same layout, still.
 */
export function Opening() {
  const root = useRef<HTMLElement>(null);
  const [cut, setCut] = useState<number | null>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const find = (s: string) => el.querySelector<HTMLElement>(s)!;
      const stage = find(".hero-stage");
      const slot = find(".hero-slot");
      const frame = find(".hero-frame");
      const zoom = find(".hero-zoom");
      const play = find(".hero-play");
      const caption = find(".hero-caption");
      const [first, second] = Array.from(el.querySelectorAll<HTMLElement>(".hero-word"));

      const mm = gsap.matchMedia();

      const wideScene = () => {
        // The frame is laid out at its full-screen size and scaled down into
        // the headline, so it stays sharp and only transforms change.
        const size = () => {
          const w = Math.max(stage.clientWidth, stage.clientHeight * RATIO);
          return { w, h: w / RATIO, vw: stage.clientWidth, vh: stage.clientHeight };
        };
        const small = () => slot.offsetWidth / size().w;
        const layOut = () => {
          const { w, h, vw, vh } = size();
          gsap.set(frame, { width: w, height: h, transformOrigin: "0 0", "--crop-x": `${(w - vw) / 2}px`, "--crop-y": `${(h - vh) / 2}px` });
        };
        layOut();
        ScrollTrigger.addEventListener("refreshInit", layOut);

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: "bottom bottom",
              scrub: true, // Lenis already smooths the scroll position
              invalidateOnRefresh: true,
              onUpdate: (self) => setCut(cutAt(self.progress)),
              onRefresh: (self) => setCut(cutAt(self.progress)),
            },
          })
          .fromTo(
            frame,
            { x: 0, y: 0, scale: small, borderRadius: () => 16 / small() },
            {
              x: () => (size().vw - size().w) / 2 - slot.offsetLeft,
              y: () => (size().vh - size().h) / 2 - slot.offsetTop,
              scale: 1,
              borderRadius: 0,
              ease: "power1.inOut",
              duration: 0.76,
            },
            0,
          )
          .fromTo(zoom, { scale: 1.3 }, { scale: 1, duration: 1 }, 0)
          .fromTo(play, { scale: () => 0.6 / small() }, { scale: 1, ease: "power2.out", duration: 0.76 }, 0)
          .to(first, { x: () => -size().vw * 0.7, ease: "power1.in", duration: 0.7 }, 0)
          .to(second, { x: () => size().vw * 0.8, ease: "power1.in", duration: 0.7 }, 0)
          .to(".hero-copy", { autoAlpha: 0, y: -48, duration: 0.2 }, 0.02)
          .fromTo(caption, { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, ease: "power2.out", duration: 0.12 }, 0.76);

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", layOut);
          setCut(null);
        };
      };

      const stackedScene = () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: el, start: "top top", end: "+=420", scrub: true, invalidateOnRefresh: true },
          })
          .to(first, { x: () => -stage.clientWidth * 0.35 }, 0)
          .to(second, { x: () => stage.clientWidth * 0.35 }, 0);

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: slot,
              start: "clamp(top bottom)",
              end: "center center",
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(
            frame,
            { scale: 0.88, borderRadius: 28 },
            { scale: () => stage.clientWidth / slot.offsetWidth, borderRadius: 0 },
            0,
          )
          .fromTo(zoom, { scale: 1.3 }, { scale: 1 }, 0);
      };

      mm.add({ wide: WIDE, motion: MOTION_OK }, (context) => {
        const { wide, motion } = context.conditions ?? {};
        if (motion) return wide ? wideScene() : stackedScene();
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (scrollToSection(id)) e.preventDefault();
  };

  return (
    <section id="top" ref={root} data-marker="Opening" aria-label="Introduction" className="hero">
      <div className="hero-stage">
        <div className="hero-grid">
          <LetterHeadline text={opening.headline} className="hero-title" />
          <p className="hero-copy hero-line">{opening.line}</p>
          <div className="hero-copy hero-foot">
            <div className="flex max-w-[40rem] flex-col gap-2.5">
              <p className="text-[0.9375rem] leading-relaxed text-muted">{opening.description}</p>
              <p className="text-sm text-muted">{opening.tools}</p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link href="/#work" onClick={go("work")} className="btn btn-ghost min-h-12">
                {opening.primary}
              </Link>
              <StartButton>{opening.secondary}</StartButton>
            </div>
          </div>
          <div className="hero-slot">
            <HeroReel cut={cut} />
          </div>
        </div>
      </div>
    </section>
  );
}
