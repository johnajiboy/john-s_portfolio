"use client";

import { useSyncExternalStore } from "react";

const KEY = "motion";
const EVENT = "motionchange";

/** Runs before the page paints, so a saved "paused" choice never flashes. */
export const motionBootScript = `try{if(localStorage.getItem("${KEY}")==="paused")document.documentElement.dataset.motion="paused"}catch(e){}`;

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};
const read = () => document.documentElement.dataset.motion === "paused";

export function useMotionPaused() {
  return useSyncExternalStore(subscribe, read, () => false);
}

export function setMotionPaused(paused: boolean) {
  const html = document.documentElement;
  if (paused) html.dataset.motion = "paused";
  else delete html.dataset.motion;
  try {
    localStorage.setItem(KEY, paused ? "paused" : "on");
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}
