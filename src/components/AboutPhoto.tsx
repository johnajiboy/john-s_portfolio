"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { menu, type SiteContent } from "@/lib/content";
import { RevealWipe } from "./RevealWipe";
import supplied from "../../public/images/john-photo.jpg";

/** The supplied photo, or the one added in the admin: wipes in once, then drifts slightly inside its frame as the page scrolls. */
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
            {...(photo ? { ...photo, unoptimized: true } : { src: supplied, placeholder: "blur" as const })}
            alt={menu.home}
            sizes="(min-width: 768px) 36vw, 100vw"
            className="h-auto w-full"
          />
        </span>
      </RevealWipe>
    </div>
  );
}
