"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { menu, type SiteContent } from "@/lib/content";
import { RevealWipe } from "./RevealWipe";
import supplied from "../../public/images/john-photo.jpg";

/**
 * The supplied photo, or the one added in the admin: wipes in once, then drifts
 * slightly inside its frame as the page scrolls. The corners of a camera frame
 * close in on it as it arrives, like a lens finding focus.
 */
export function AboutPhoto({ photo }: { photo: SiteContent["about"]["photo"] }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          ".about-drift",
          { scale: 1.12, yPercent: -4 },
          {
            scale: 1.12,
            yPercent: 4,
            ease: "none",
            scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
        const far = window.innerWidth < 768 ? 12 : 44; // never past the side of a phone
        gsap.from(".about-corner", {
          x: (i) => (i % 2 ? 1 : -1) * far,
          y: (i) => (i < 2 ? -1 : 1) * far,
          opacity: 0,
          duration: 0.8,
          delay: 0.35,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: ref.current, start: "top 72%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="about-photo">
      <RevealWipe className="overflow-hidden rounded-[var(--radius-card)] bg-panel">
        <span className="about-drift block">
          <Image
            {...(photo ? { ...photo, unoptimized: true } : { src: supplied, placeholder: "blur" as const })}
            alt={menu.home}
            sizes="(min-width: 768px) 36vw, 100vw"
            className="h-auto w-full"
          />
        </span>
      </RevealWipe>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} aria-hidden="true" className="about-corner" />
      ))}
    </div>
  );
}
