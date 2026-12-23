"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";

/**
 * Paragraphs whose words light up one by one as they scroll through the
 * screen (opacity only). Text is fully lit without JavaScript and with
 * Reduce Motion, where the block simply fades in.
 */
export function LightUpText({ paragraphs, className = "" }: { paragraphs: string[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          ".lw",
          { opacity: 0.22 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: ref.current, start: "top 82%", end: "bottom 58%", scrub: 0.4 },
          },
        );
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.from(ref.current, {
          opacity: 0,
          duration: 0.5,
          scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {paragraphs.map((p) => (
        <p key={p}>
          {p.split(" ").map((w, i) => (
            <span key={i} className="lw">
              {w}{" "}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
