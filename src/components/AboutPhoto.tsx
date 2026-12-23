"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { menu } from "@/lib/content";
import { RevealWipe } from "./RevealWipe";
import photo from "../../public/images/john-photo.jpg";

/** The supplied photo: wipes in once, then drifts slightly inside its frame as the page scrolls. */
export function AboutPhoto() {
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
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref}>
      <RevealWipe className="overflow-hidden rounded-[var(--radius-card)] bg-panel">
        <span className="about-drift block">
          <Image
            src={photo}
            alt={menu.home}
            placeholder="blur"
            sizes="(min-width: 768px) 36vw, 100vw"
            className="h-auto w-full"
          />
        </span>
      </RevealWipe>
    </div>
  );
}
