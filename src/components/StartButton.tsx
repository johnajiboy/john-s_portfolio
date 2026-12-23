"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { scrollToSection } from "@/lib/scroll";
import { menu } from "@/lib/content";

/** The arrow in its dark circle; two copies so one can slide out as the other slides in. */
export function ButtonArrow() {
  const path = <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <span aria-hidden="true" className="btn-start-arrow">
      <svg viewBox="0 0 16 16">{path}</svg>
      <svg viewBox="0 0 16 16">{path}</svg>
    </span>
  );
}

const canPull = () =>
  window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;

/** Pulls the button a few pixels towards the cursor (desktop only). */
export function magnetic<T extends HTMLElement>() {
  return {
    onPointerMove(e: PointerEvent<T>) {
      if (e.pointerType !== "mouse" || !canPull()) return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * 0.18;
      const y = (e.clientY - (r.top + r.height / 2)) * 0.3;
      el.style.setProperty("--mx", `${Math.max(-8, Math.min(8, x))}px`);
      el.style.setProperty("--my", `${Math.max(-5, Math.min(5, y))}px`);
    },
    onPointerLeave(e: PointerEvent<T>) {
      e.currentTarget.style.setProperty("--mx", "0px");
      e.currentTarget.style.setProperty("--my", "0px");
    },
  };
}

const linkPull = magnetic<HTMLAnchorElement>();

/** "Start your edit": goes to the contact section. Smaller in the menu. */
export function StartButton({
  small = false,
  onNavigate,
  children = menu.start,
}: {
  small?: boolean;
  onNavigate?: () => void;
  children?: ReactNode;
}) {
  const pathname = usePathname();
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onNavigate?.();
    if (pathname === "/" && scrollToSection("hire")) e.preventDefault();
  };
  return (
    <Link href="/#hire" onClick={go} {...linkPull} className={`btn-start${small ? " btn-start-sm" : ""}`}>
      {children}
      <ButtonArrow />
    </Link>
  );
}
