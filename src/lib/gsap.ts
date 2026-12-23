"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export { gsap, ScrollTrigger, useGSAP };

/** Media queries shared by every scroll scene. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Room for the full-screen scroll scenes. Same query as in globals.css. */
export const WIDE = "(min-width: 768px) and (min-height: 560px) and (min-aspect-ratio: 11/10)";
