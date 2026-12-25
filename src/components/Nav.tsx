"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "motion/react";
import { useEffect, useState, type MouseEvent } from "react";
import { Logo } from "./Logo";
import { StartButton } from "./StartButton";
import { scrollToSection } from "@/lib/scroll";
import { menu } from "@/lib/content";

const LINKS = [
  { label: menu.work, href: "/#work", section: "work", within: ["work", "more-edits"] },
  { label: menu.about, href: "/#about", section: "about", within: ["about"] },
] as const;

/** The section across the middle of the screen. */
function useSection() {
  const [section, setSection] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) if (e.isIntersecting) setSection(e.target.id);
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    document.querySelectorAll("section[data-marker]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return section;
}

export function Nav() {
  const pathname = usePathname();
  const section = useSection();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /** On Home, glide to the section; from other pages, the link loads /#id. */
  const go = (to: string | null) => (e: MouseEvent<HTMLAnchorElement>) => {
    setOpen(false);
    if (pathname !== "/") return;
    if (scrollToSection(to)) e.preventDefault();
  };
  const current = LINKS.find((l) => (l.within as readonly string[]).includes(section))?.label;

  return (
    <header data-site-nav className="nav">
      <div className="nav-pill" data-open={open || undefined}>
        <nav aria-label="Main" className="flex h-14 items-center gap-3 px-2 md:gap-5">
          <Link href="/" onClick={go(null)} aria-label={menu.home} className="grid size-11 place-items-center rounded-full">
            <Logo />
          </Link>

          <div className="flex items-center gap-1 md:gap-2">
            <MotionConfig reducedMotion="user">
              <ul className="hidden items-center md:flex">
                {LINKS.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} onClick={go(l.section)} aria-current={current === l.label ? "true" : undefined} className="nav-link">
                      {/* Slides to whichever section is on screen. */}
                      {current === l.label && (
                        <motion.span layoutId="nav-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} className="nav-here" />
                      )}
                      <span className="relative">{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </MotionConfig>

            <StartButton small onNavigate={() => setOpen(false)} />

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative grid size-11 place-items-center rounded-full bg-raised md:hidden"
            >
              <span className={`absolute h-0.5 w-4 rounded-full bg-cream transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <span className={`absolute h-0.5 w-4 rounded-full bg-cream transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </nav>

        {/* Phones: the menu itself opens up, and the links rise into it. */}
        <div id="mobile-menu" inert={!open} className="nav-sheet md:hidden">
          <ul>
            {LINKS.map((l) => (
              <li key={l.label}>
                <Link href={l.href} onClick={go(l.section)} className="nav-big">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
