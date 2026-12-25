"use client";

import { createContext, use, useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { Video } from "@/lib/content";
import { setScrollLocked } from "@/lib/scroll";
import { youtubeUrl } from "@/lib/youtube";
import { Shot } from "./Shot";

type Open = { list: Video[]; at: number; from: Element | null };
type Play = (list: Video[], video: Video, from?: Element | null) => void;

const Context = createContext<Play>(() => {});

/** Opens the pop-up player. `from` is the picture that was clicked: the player grows out of it. */
export const usePlayer = () => use(Context);

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Moves and scales the player so it sits exactly over the picture it came from. */
function over(from: Element | null, screen: HTMLElement) {
  const a = from?.getBoundingClientRect();
  const b = screen.getBoundingClientRect();
  if (!a?.width || a.bottom < 0 || a.top > innerHeight || a.right < 0 || a.left > innerWidth) return null;
  const x = a.left + a.width / 2 - (b.left + b.width / 2);
  const y = a.top + a.height / 2 - (b.top + b.height / 2);
  return `translate(${x}px, ${y}px) scale(${a.width / b.width}, ${a.height / b.height})`;
}

/** One pop-up player for the whole site. YouTube only loads once a video is opened. */
export function PlayerProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const [ready, setReady] = useState(false); // YouTube waits until the player has landed
  const closing = useRef(false);

  const play = useCallback<Play>((list, video, from = null) => {
    setReady(false);
    setOpen({ list, at: Math.max(0, list.findIndex((v) => v.id === video.id)), from });
  }, []);

  const shown = !!open;
  const from = open?.from ?? null;
  useEffect(() => {
    const el = dialog.current;
    const box = screen.current;
    if (!shown || !el || !box) return;
    el.showModal();
    setScrollLocked(true);
    closing.current = false;
    let live = true;
    const landed = () => live && setReady(true);
    const start = still() ? null : over(from, box);
    if (still()) landed();
    else
      box
        .animate(start ? [{ transform: start }, { transform: "none" }] : [{ transform: "scale(0.92)", opacity: 0 }, { transform: "none", opacity: 1 }], {
          duration: start ? 520 : 320,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        })
        .finished.then(landed, landed);
    return () => {
      live = false;
      setScrollLocked(false);
      if (el.open) el.close();
    };
  }, [shown, from]);

  const close = async () => {
    const el = dialog.current;
    const box = screen.current;
    if (!el || !box || closing.current) return;
    closing.current = true;
    setReady(false); // stops the sound at once
    if (!still()) {
      el.dataset.closing = "true";
      const end = over(from, box);
      await box
        .animate(end ? [{ transform: "none" }, { transform: end }] : [{ transform: "none", opacity: 1 }, { transform: "scale(0.94)", opacity: 0 }], {
          duration: end ? 380 : 220,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "forwards",
        })
        .finished.catch(() => {});
      delete el.dataset.closing;
    }
    box.getAnimations().forEach((a) => a.cancel());
    setOpen(null);
  };

  /** The next or previous video in the group it was opened from, wiping across like a cut. */
  const step = (by: 1 | -1) => {
    if (!open || open.list.length < 2 || closing.current) return;
    setReady(false);
    setOpen({ ...open, at: (open.at + by + open.list.length) % open.list.length });
    if (still()) return setReady(true);
    const hidden = by === 1 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
    screen.current
      ?.animate([{ clipPath: hidden }, { clipPath: "inset(0)" }], { duration: 420, easing: "cubic-bezier(0.7, 0, 0.2, 1)" })
      .finished.then(() => !closing.current && setReady(true), () => {});
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };

  const video = open?.list[open.at];
  const many = (open?.list.length ?? 0) > 1;

  return (
    <Context value={play}>
      {children}
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          void close();
        }}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && close()}
        onKeyDown={onKeyDown}
        aria-label={video?.title}
        className="pl"
      >
        {video && (
          <>
            <div ref={screen} className="pl-screen">
              <Shot key={video.id} shot={{ id: video.id, frame: 0 }} />
              {ready && (
                <iframe
                  key={`play-${video.id}`}
                  src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`}
                  title={video.title}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="absolute inset-0 size-full animate-[fade-in_0.35s_ease_both]"
                />
              )}
            </div>
            <div className="pl-bar">
              <div className="min-w-0 flex-1" aria-live="polite">
                <p className="pl-title">{video.title}</p>
                <p className="pl-about">
                  <span>{video.type}</span>
                  {/* For a video that YouTube won't play on other sites. */}
                  <a href={youtubeUrl(video.id)} target="_blank" rel="noreferrer" className="pl-link">
                    Open on YouTube
                  </a>
                </p>
              </div>
              {many && (
                <>
                  <button type="button" onClick={() => step(-1)} aria-label="Previous video" className="pl-btn">
                    <svg aria-hidden="true" viewBox="0 0 16 16">
                      <path d="M13 8H3M7 4 3 8l4 4" />
                    </svg>
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label="Next video" className="pl-btn">
                    <svg aria-hidden="true" viewBox="0 0 16 16">
                      <path d="M3 8h10M9 4l4 4-4 4" />
                    </svg>
                  </button>
                </>
              )}
              <button type="button" onClick={close} aria-label="Close video" className="pl-btn pl-close">
                <svg aria-hidden="true" viewBox="0 0 16 16">
                  <path d="m4 4 8 8M12 4l-8 8" />
                </svg>
              </button>
            </div>
          </>
        )}
      </dialog>
    </Context>
  );
}

/** The play triangle in its aqua circle. */
export function PlayDot({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`play-dot ${className}`}>
      <svg viewBox="0 0 10 10">
        <path d="M2 1l7 4-7 4z" />
      </svg>
    </span>
  );
}
