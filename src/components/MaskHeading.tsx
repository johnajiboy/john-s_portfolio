"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { Letters } from "./Letters";

/** Oversized section heading. Its letters rise from behind a mask as it arrives. */
export function MaskHeading({ id, lines, className = "" }: { id: string; lines: string[]; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".mask-letter", {
          yPercent: 125,
          rotate: 8,
          duration: 0.8,
          ease: "expo.out",
          stagger: 0.025,
          scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <h2 ref={ref} id={id} className={`display ${className}`}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, i) => (
        <span key={i} className="block">
          <Letters text={line} />
        </span>
      ))}
    </h2>
  );
}
