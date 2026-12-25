"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { opening as fixed, type SiteContent, type Video } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP, MOTION_OK, WIDE } from "@/lib/gsap";
import { scrollToSection } from "@/lib/scroll";
import { HeroReel } from "./HeroReel";
import { Timeline } from "./Timeline";
import { StartButton } from "./StartButton";
import { LetterHeadline } from "./LetterHeadline";

const RATIO = 16 / 9;

/** Which shot the wide scene shows at a point in the scroll (null: the timer decides). */
const cutAt = (p: number, shots: number) =>
  p < 0.015 ? null : p < 0.5 && shots > 1 ? 1 + Math.floor((p / 0.5) * (shots - 1)) : 0;

// Width of each letter in the headline's type (Inter 800, tight), in hundredths of an em.
const SMALL = [53, 58, 54, 58, 55, 35, 58, 58, 23, 23, 54, 23, 87, 58, 56, 58, 58, 36, 52, 33, 58, 56, 81, 54, 56, 53];
const CAPITAL = [71, 61, 69, 67, 55, 53, 70, 69, 23, 53, 68, 51, 89, 71, 72, 60, 73, 61, 61, 62, 67, 71, 100, 71, 70, 62];
const ems = (word: string) =>
  Array.from(word.normalize("NFD").replace(/\p{M}/gu, "")).reduce(
    (w, ch) => w + (SMALL[ch.charCodeAt(0) - 97] ?? CAPITAL[ch.charCodeAt(0) - 65] ?? 62) / 100,
    0,
  );

/**
 * How much a headline must shrink. The sizes in globals.css are set for "John
 * Akinola": 5.95em on one line (wide screens), 3.4em for the longer word when
 * the words are stacked.
 */
const fitFor = (headline: string) => {
  const [first = "", second = ""] = headline.split(" ");
  return {
    "--fit-line": Math.max(1, (ems(first) + ems(second) + 0.28) / 5.95).toFixed(3),
    "--fit-stack": Math.max(1, ems(first) / 3.4, ems(second) / 3.4).toFixed(3),
  } as CSSProperties;
};

/**
 * Section 1. John's footage runs along the top as an editing timeline, with a
 * monitor on the playhead, and his name fills the width underneath. Wide
 * screens: the stage holds (CSS sticky) while scrolling parts the name and
 * opens the monitor to full screen. Phones and upright tablets: the same parts
 * stacked, everything but the small print on the first screen. Reduce Motion:
 * the same layout, still.
 */
export function Opening({ opening, shots, videos }: { opening: SiteContent["opening"]; shots: Video[]; videos: Video[] }) {
  const count = shots.length * 3; // the cover and two frames from each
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
      const tag = find(".hero-tag");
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
        // Where the slot sits on the stage.
        const place = () => {
          const a = slot.getBoundingClientRect();
          const b = stage.getBoundingClientRect();
          return { x: a.left - b.left, y: a.top - b.top };
        };
        const layOut = () => {
          const { w, h, vw, vh } = size();
          // Rounded: a stray 1e-14 from the division would not be valid CSS.
          gsap.set(frame, { width: w, height: h, transformOrigin: "0 0", "--crop-x": `${Math.round((w - vw) / 2)}px`, "--crop-y": `${Math.round((h - vh) / 2)}px` });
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
              onUpdate: (self) => setCut(cutAt(self.progress, count)),
              onRefresh: (self) => setCut(cutAt(self.progress, count)),
            },
          })
          .fromTo(
            frame,
            { x: 0, y: 0, scale: small, borderRadius: () => 14 / small() },
            {
              x: () => (size().vw - size().w) / 2 - place().x,
              y: () => (size().vh - size().h) / 2 - place().y,
              scale: 1,
              borderRadius: 0,
              ease: "power1.inOut",
              duration: 0.8,
            },
            0,
          )
          .fromTo(zoom, { scale: 1.16 }, { scale: 1, duration: 1 }, 0)
          // The label keeps its size on screen while the frame around it grows.
          .fromTo(
            tag,
            {
              scale: () => 1 / small(),
              // Closer to the corner while the frame is small.
              x: () => (size().vw - size().w) / 2 - 32 + 12 / small(),
              y: () => (size().h - size().vh) / 2 + 32 - 12 / small(),
            },
            { scale: 1.35, x: 0, y: 0, ease: "power1.inOut", duration: 0.8 },
            0,
          )
          .to(first, { x: () => -size().vw * 0.62, ease: "power1.in", duration: 0.62 }, 0)
          .to(second, { x: () => size().vw * 0.75, ease: "power1.in", duration: 0.62 }, 0)
          .to(".tl-layer", { x: (i) => (i % 2 ? 1 : -1) * size().vw * 0.16, ease: "power1.in", duration: 0.6 }, 0)
          .to(".hero-copy", { autoAlpha: 0, y: -40, duration: 0.2 }, 0.02);

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", layOut);
          setCut(null);
        };
      };

      const stackedScene = () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          })
          .to(first, { x: () => -stage.clientWidth * 0.3 }, 0)
          .to(second, { x: () => stage.clientWidth * 0.3 }, 0)
          .to(zoom, { scale: 1.25 }, 0);
      };

      mm.add({ wide: WIDE, motion: MOTION_OK }, (context) => {
        const { wide, motion } = context.conditions ?? {};
        if (motion) return wide ? wideScene() : stackedScene();
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [count], revertOnUpdate: true },
  );

  const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (scrollToSection(id)) e.preventDefault();
  };

  return (
    <section id="top" ref={root} data-marker="Opening" aria-label="Introduction" className="hero">
      <div className="hero-stage" style={fitFor(opening.headline)}>
        <div className="hero-tracks">
          <Timeline videos={videos} />
          <span aria-hidden="true" className="hero-playhead" />
        </div>
        <div className="hero-slot">
          <HeroReel videos={shots} cut={cut} />
        </div>
        <LetterHeadline text={opening.headline} className="hero-title" />
        <div className="hero-foot">
          <p className="hero-copy hero-line">{opening.line}</p>
          <div className="hero-copy hero-small">
            <p>{opening.description}</p>
            <p>{opening.tools}</p>
          </div>
          <div className="hero-copy hero-actions">
            <Link href="/#work" onClick={go("work")} className="btn btn-ghost min-h-12">
              {fixed.primary}
            </Link>
            <StartButton>{fixed.secondary}</StartButton>
          </div>
        </div>
      </div>
    </section>
  );
}
