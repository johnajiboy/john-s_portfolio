"use client";

import Image from "next/image";
import { useState, type SyntheticEvent } from "react";
import { filesFor, fitOf, shotUrl, type Shot as ShotType, type ShotSize } from "@/lib/shots";

type Props = { shot: ShotType; size?: ShotSize; eager?: boolean };

/**
 * One picture from a video, filling its box. Falls back to the next size down
 * that exists. A square film shows whole, over a dim, enlarged copy of itself.
 */
export function Shot({ shot, size = "large", eager = false }: Props) {
  const files = filesFor(shot, size);
  const [tried, setTried] = useState(0);
  const file = files[Math.min(tried, files.length - 1)];
  const next = () => setTried((t) => Math.min(t + 1, files.length - 1));
  // A missing picture can come back as a tiny grey stand-in.
  const onLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    if (e.currentTarget.naturalWidth <= 120) next();
  };
  const { square, transform } = fitOf(shot);
  // The sd and hq files are 4:3 with black bars above and below; hang those outside the box.
  const boxed = /^(sd|hq)/.test(file);
  const box = `absolute inset-x-0 ${boxed ? "inset-y-[-17%]" : "inset-y-0"}`;
  const picture = (
    <Image
      src={shotUrl(shot.id, file)}
      alt=""
      fill
      unoptimized
      sizes="100vw"
      {...(eager ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
      onLoad={onLoad}
      onError={next}
      className="object-cover"
    />
  );
  if (square)
    return (
      <>
        <span className={`${box} square-back`}>{picture}</span>
        <span className={`${box} square-front`}>{picture}</span>
      </>
    );
  return (
    <span className={box} style={transform ? { transform } : undefined}>
      {picture}
    </span>
  );
}

type ReelProps = { shots: ShotType[]; at: number; size?: ShotSize; eager?: boolean; all?: boolean };

/**
 * A stack of pictures with hard cuts between them. Fetches only what has been
 * shown and the next one, unless `all` is set. The first picture always sits
 * underneath, so a cut to one that is still loading never shows a gap.
 */
export function Reel({ shots, at, size, eager = false, all = false }: ReelProps) {
  const [furthest, setFurthest] = useState(at);
  if (at > furthest) setFurthest(at);
  return (
    <>
      {shots.slice(0, all ? shots.length : furthest + 2).map((s, i) => (
        <span
          key={`${s.id}-${s.frame}`}
          className={`absolute inset-0 overflow-hidden ${i === at ? "z-[1] cut-in" : i === 0 ? "" : "invisible"}`}
        >
          <Shot shot={s} size={size} eager={eager && i === 0} />
        </span>
      ))}
    </>
  );
}
