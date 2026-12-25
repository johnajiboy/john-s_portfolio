"use client";

import { MotionConfig, motion } from "motion/react";
import { useEffect, useState } from "react";

/** Jumps between the parts of a long page. The pill follows whichever part is on screen. */
export function SectionNav({ sections }: { sections: string[] }) {
  const idOf = (s: string) => s.toLowerCase().replaceAll(" ", "-");
  const [here, setHere] = useState(sections[0]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) if (e.isIntersecting) setHere((e.target as HTMLElement).dataset.part!);
      },
      { rootMargin: "-30% 0px -69% 0px" },
    );
    document.querySelectorAll("[data-part]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <nav aria-label="On this page" className="seg ad-switch ad-jump">
        <div className="seg-track">
          {sections.map((s) => (
            <a key={s} href={`#${idOf(s)}`} aria-current={here === s ? "true" : undefined} className="seg-item">
              {here === s && <motion.span layoutId="ad-part-pill" transition={{ type: "spring", stiffness: 420, damping: 38 }} className="seg-pill" />}
              <span className="relative">{s}</span>
            </a>
          ))}
        </div>
      </nav>
    </MotionConfig>
  );
}
