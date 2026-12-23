"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import type { Video } from "@/lib/content";
import { setScrollLocked } from "@/lib/scroll";

// Best first. YouTube always has the last one.
const THUMB_SIZES = ["maxresdefault", "sddefault", "hqdefault"];

/** YouTube thumbnail: full size first, then the next size down that exists. */
export function YouTubeThumb({ id, sizes }: { id: string; sizes: string }) {
  const [size, setSize] = useState(0);
  const src = `https://i.ytimg.com/vi/${id}/${THUMB_SIZES[size]}.jpg`;
  const next = () => setSize((s) => Math.min(s + 1, THUMB_SIZES.length - 1));
  // A missing thumbnail can come back as a tiny grey stand-in.
  const onLoad = (e: SyntheticEvent<HTMLImageElement>) => {
    if (e.currentTarget.naturalWidth <= 120) next();
  };
  // The smaller sizes are 4:3 with black bars above and below; hang those outside the frame.
  return (
    <span className={`absolute inset-x-0 ${size ? "inset-y-[-17%]" : "inset-y-0"}`}>
      <Image
        src={src}
        alt=""
        fill
        unoptimized
        sizes={sizes}
        onLoad={onLoad}
        onError={next}
        className="object-cover"
      />
    </span>
  );
}

/** Pop-up player. YouTube only loads once a video is opened. */
export function VideoModal({ video, onClose }: { video: Video | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !video) return;
    dialog.showModal();
    setScrollLocked(true);
    return () => {
      setScrollLocked(false);
      if (dialog.open) dialog.close();
    };
  }, [video]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={video?.title}
      className="m-auto w-[min(92vw,calc(80svh*16/9))] max-w-none overflow-visible bg-transparent p-0 text-cream backdrop:bg-ink/85 backdrop:backdrop-blur-sm open:animate-[fade-in_0.25s_ease]"
    >
      {video && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <p className="truncate text-sm">
              <span className="font-semibold">{video.title}</span>
              <span className="text-muted"> · {video.type}</span>
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-raised text-lg"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          <div className="relative aspect-video overflow-hidden rounded-[24px] bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          </div>
        </div>
      )}
    </dialog>
  );
}
