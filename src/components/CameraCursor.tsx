"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { usePathname } from "next/navigation";

// The camera is drawn pointing left, then turned so the lens points to the top
// left. TIP is where the lens tip lands in the 34px drawing: the click point.
const SIZE = 34;
const TIP = 6;
const ENABLE = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

type Mode = "normal" | "link" | "video" | "native";

/** What the cursor should look like over an element. */
function modeFor(el: Element | null): Mode {
  if (!el) return "normal";
  if (el.closest("iframe, input:not([type=radio]):not([type=checkbox]), textarea, select, [contenteditable=''], [contenteditable='true']"))
    return "native";
  const hit = el.closest("a, button, label, summary, [role='button']");
  if (hit) return hit.querySelector("img[src*='ytimg.com']") ? "video" : "link";
  if (el.closest("p")) return "native";
  return "normal";
}

/** Desktop only: a small video camera replaces the mouse cursor. */
export function CameraCursor() {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const admin = pathname.startsWith("/admin");

  useEffect(() => {
    const el = root.current;
    if (!el || admin) return;
    const mq = window.matchMedia(ENABLE);
    const html = document.documentElement;
    const cam = el.querySelector<HTMLElement>(".cc-cam")!;
    let on = false;
    let lastX = 0;
    let idle = 0;
    let snapTimer = 0;

    // Keep the camera above the video pop-up: both live in the browser's top
    // layer, and the last one shown sits on top.
    const raise = () => {
      if (!el.showPopover) return;
      try {
        if (el.matches(":popover-open")) el.hidePopover();
        el.showPopover();
      } catch {}
    };
    const dialogs = new MutationObserver((list) => {
      if (list.some((m) => (m.target as HTMLElement).tagName === "DIALOG")) raise();
    });

    const setMode = (m: Mode) => {
      if (el.dataset.mode !== m) el.dataset.mode = m;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        el.dataset.shown = "false";
        return;
      }
      // Follows the mouse exactly: position is set straight from the event.
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      const tilt = Math.max(-14, Math.min(14, (e.clientX - lastX) * 0.9));
      lastX = e.clientX;
      cam.style.setProperty("--tilt", `${tilt}deg`);
      clearTimeout(idle);
      idle = window.setTimeout(() => cam.style.setProperty("--tilt", "0deg"), 90);
      if (!on) {
        on = true;
        setMode(modeFor(e.target as Element));
        // Only now hide the normal cursor, so there is always one if anything fails.
        html.classList.add("cc-on");
      }
      el.dataset.shown = "true";
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType === "mouse") setMode(modeFor(e.target as Element));
    };
    const out = (e: PointerEvent) => {
      if (!e.relatedTarget) el.dataset.shown = "false";
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      el.dataset.snap = "false";
      void el.offsetWidth; // restart the snap animation
      el.dataset.snap = "true";
      clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => (el.dataset.snap = "false"), 320);
    };
    const hidden = () => (el.dataset.shown = "false");

    const start = () => {
      raise();
      dialogs.observe(document.body, { attributes: true, attributeFilter: ["open"], subtree: true });
      window.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerover", over, { passive: true });
      document.addEventListener("pointerout", out, { passive: true });
      window.addEventListener("pointerdown", down, { passive: true });
      window.addEventListener("blur", hidden);
    };
    const stop = () => {
      on = false;
      html.classList.remove("cc-on");
      el.dataset.shown = "false";
      dialogs.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("blur", hidden);
      try {
        el.hidePopover?.();
      } catch {}
    };
    const apply = () => (mq.matches ? start() : stop());
    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      clearTimeout(idle);
      clearTimeout(snapTimer);
      stop();
    };
  }, [admin]);

  if (admin) return null;

  const bracket = "M2 12V2h10";
  return (
    <div ref={root} popover="manual" aria-hidden="true" className="cc" data-mode="normal" data-shown="false">
      <div className="cc-cam">
        <span className="cc-glow" />
        <svg
          viewBox="0 0 40 40"
          width={SIZE}
          height={SIZE}
          className="absolute"
          style={{ left: -TIP, top: -TIP }}
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <g transform="rotate(45 20 20)" stroke="#07131D" strokeWidth="1.6">
            {/* film reels */}
            <circle cx="18.5" cy="10" r="4.4" fill="#F3F8F9" />
            <circle cx="28" cy="10.5" r="3.6" fill="#F3F8F9" />
            {/* body */}
            <rect x="12" y="13.5" width="22" height="13.5" rx="4.5" fill="#F3F8F9" />
            {/* lens */}
            <path d="M12.5 16.5 3 13.2a1.3 1.3 0 0 0-1.4 1.2v11.2a1.3 1.3 0 0 0 1.4 1.2l9.5-3.3Z" fill="#9FE0EA" />
            {/* recording light */}
            <circle className="cc-rec" cx="29.5" cy="17.8" r="1.7" fill="#FF4D4D" strokeWidth="0.9" />
          </g>
        </svg>
      </div>

      <div className="cc-vf">
        {[0, 90, 180, 270].map((r) => (
          <span key={r} className="cc-bracket" style={{ "--r": `${r}deg` } as CSSProperties}>
            <svg viewBox="0 0 14 14" width="14" height="14" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={bracket} stroke="#07131D" strokeWidth="4" />
              <path d={bracket} stroke="#F3F8F9" strokeWidth="2" />
            </svg>
          </span>
        ))}
        <svg className="cc-play" viewBox="0 0 16 16" width="16" height="16">
          <path d="M5 3.2v9.6l8-4.8Z" fill="#9FE0EA" stroke="#07131D" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
