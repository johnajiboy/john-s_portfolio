"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { opening } from "@/lib/content";
import { scrollToSection } from "@/lib/scroll";
import { HeroReel } from "./HeroReel";
import { StartButton } from "./StartButton";
import { LetterHeadline } from "./LetterHeadline";

/** Section 1: text on the left, the Selected work reel on the right. Phones: text first. */
export function Opening() {
  const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (scrollToSection(id)) e.preventDefault();
  };

  return (
    <section
      id="top"
      data-marker="Opening"
      aria-label="Introduction"
      className="container-site grid items-center gap-10 pt-[calc(env(safe-area-inset-top)+6.25rem)] md:min-h-[min(100svh,56rem)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:gap-12 md:pt-28"
    >
      <div className="flex max-w-[34rem] flex-col gap-4 md:gap-5">
        <LetterHeadline
          text={opening.headline}
          className="text-[clamp(2.25rem,7vw,5.25rem)] leading-[0.9] font-extrabold tracking-[-0.055em]"
        />
        <p className="text-lg leading-snug text-cream md:text-xl">{opening.line}</p>
        <p className="text-[0.9375rem] leading-relaxed text-muted">{opening.description}</p>
        <p className="text-sm text-muted/80">{opening.tools}</p>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Link href="/#work" onClick={go("work")} className="btn btn-ghost min-h-12">
            {opening.primary}
          </Link>
          <StartButton>{opening.secondary}</StartButton>
        </div>
      </div>

      <HeroReel />
    </section>
  );
}
