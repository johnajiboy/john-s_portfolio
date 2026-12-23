"use client";

import Image from "next/image";
import Link from "next/link";
import type { MouseEvent } from "react";
import photo from "../../public/images/john-photo.jpg";
import { opening } from "@/lib/content";
import { scrollToSection } from "@/lib/scroll";
import { LetterHeadline } from "./LetterHeadline";

/** Section 1: photo in a rounded frame (wipe reveal), text beside it. */
export function Opening() {
  const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (scrollToSection(id)) e.preventDefault();
  };

  return (
    <section
      id="top"
      data-marker="Opening"
      aria-label="Introduction"
      className="mx-auto grid min-h-svh max-w-6xl items-center gap-8 px-5 pt-[calc(env(safe-area-inset-top)+6.5rem)] pb-14 md:grid-cols-[5fr_6fr] md:gap-14 md:px-8 md:pt-28"
    >
      <div className="wipe-in relative mx-auto aspect-[742/902] w-full max-w-[22rem] overflow-hidden rounded-[var(--radius-card)] border border-cream/10 bg-panel shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)] md:max-w-none">
        <Image
          src={photo}
          alt={opening.name}
          priority
          placeholder="blur"
          sizes="(min-width: 768px) 40vw, 22rem"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-col gap-5">
        <p className="text-lg font-semibold text-aqua">{opening.name}</p>
        <LetterHeadline
          text={opening.headline}
          className="text-[clamp(3.25rem,10vw,7.5rem)] leading-[0.9] font-extrabold tracking-[-0.055em]"
        />
        <p className="max-w-md text-xl leading-snug text-cream md:text-2xl">{opening.line}</p>
        <p className="text-sm text-muted">{opening.tools}</p>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Link href="/#work" onClick={go("work")} className="btn btn-primary">
            {opening.primary}
          </Link>
          <Link href="/#hire" onClick={go("hire")} className="btn btn-ghost">
            {opening.secondary}
          </Link>
        </div>
      </div>
    </section>
  );
}
