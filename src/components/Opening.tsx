"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, DESKTOP_MOTION, MOBILE_MOTION } from "@/lib/gsap";
import { LetterHeadline } from "./LetterHeadline";
import { VideoSurface } from "./VideoSurface";

/**
 * Section 1: availability badge, headline, description, View work and
 * socials over the showreel. On scroll the showreel shrinks into a framed
 * player. The scene uses CSS sticky (no GSAP pinning) so iPhone scrolling
 * stays native and smooth.
 */
export function Opening() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const scrub = () => ({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        invalidateOnRefresh: true,
      });

      // Desktop: the whole frame scales down into a rounded player.
      mm.add(DESKTOP_MOTION, () => {
        gsap
          .timeline({ scrollTrigger: scrub(), defaults: { ease: "none" } })
          .to(".opening-copy", { yPercent: -18, opacity: 0, duration: 0.45 }, 0)
          .to(".opening-scrim", { opacity: 0, duration: 0.5 }, 0)
          .to(".opening-frame", { scale: 0.72, borderRadius: 22, duration: 1 }, 0)
          .fromTo(".opening-caption", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 }, 0.7);
      });

      // Phones: crop the tall frame down to a 16:9 player.
      mm.add(MOBILE_MOTION, () => {
        const insetY = () => {
          const h = (window.innerWidth * 0.9 * 9) / 16;
          return Math.max(0, ((1 - h / window.innerHeight) / 2) * 100);
        };
        gsap
          .timeline({ scrollTrigger: scrub(), defaults: { ease: "none" } })
          .to(".opening-copy", { yPercent: -12, opacity: 0, duration: 0.45 }, 0)
          .to(".opening-scrim", { opacity: 0, duration: 0.5 }, 0)
          .fromTo(
            ".opening-frame",
            { clipPath: "inset(0% 0% 0% 0% round 0px)" },
            { clipPath: () => `inset(${insetY()}% 5% ${insetY()}% 5% round 14px)`, duration: 1 },
            0,
          )
          .fromTo(".opening-caption", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3 }, 0.7);
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      data-marker="Opening"
      aria-label="Introduction"
      className="relative h-svh motion-safe:h-[200svh] max-md:motion-safe:h-[170svh]"
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="opening-frame absolute inset-0 origin-center overflow-hidden will-change-transform">
          <VideoSurface
            label="Showreel"
            note="10 to 15 second silent clip, uploaded in the admin later"
            animated
            className="h-full w-full"
          />
          <div className="opening-scrim absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10" />
        </div>

        <div className="opening-copy relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end gap-5 px-[max(1.25rem,env(safe-area-inset-left))] pb-[max(2.5rem,calc(env(safe-area-inset-bottom)+1.5rem))] md:px-8 md:pb-16">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-cream/15 bg-ink/50 px-3 py-1.5 text-sm backdrop-blur">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-aqua/60 motion-reduce:hidden" />
              <span className="relative size-2 rounded-full bg-aqua" />
            </span>
            Availability badge
            <span className="placeholder-tag">Placeholder</span>
          </p>

          <div className="flex flex-col gap-2">
            <LetterHeadline
              text="Headline goes here"
              className="max-w-4xl text-[clamp(2.75rem,9vw,7.5rem)] leading-[0.92] font-semibold tracking-[-0.04em]"
            />
            <span className="placeholder-tag w-fit">Placeholder headline</span>
          </div>

          <p className="max-w-xl text-base text-cream/75 md:text-lg">
            One-line description of Akinola&apos;s editing.{" "}
            <span className="placeholder-tag">Placeholder</span>
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/work" className="btn btn-primary">
              View work
              <span aria-hidden="true">→</span>
            </Link>
            <ul aria-label="Social links (placeholders)" className="flex items-center gap-2">
              {["Social 1", "Social 2", "Social 3"].map((s) => (
                <li key={s}>
                  <span
                    aria-label={`${s}: placeholder, link not supplied yet`}
                    role="img"
                    className="grid size-11 place-items-center rounded-full border border-dashed border-[#ffb347]/70 font-mono text-[0.6rem] text-[#ffcf8a]"
                  >
                    ?
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="opening-caption absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-10 flex justify-center gap-3 font-mono text-xs tracking-widest text-cream/60 opacity-0 max-md:bottom-[18svh]"
        >
          <span className="text-aqua">●</span> SHOWREEL <span className="placeholder-tag">Placeholder</span>
        </p>
      </div>
    </section>
  );
}
