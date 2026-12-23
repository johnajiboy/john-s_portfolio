"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type MouseEvent } from "react";
import { Logo } from "./Logo";
import { StartButton } from "./StartButton";
import { scrollToSection } from "@/lib/scroll";
import { menu } from "@/lib/content";

const LINKS = [
  { label: menu.work, href: "/#work", section: "work" },
  { label: menu.about, href: "/#about", section: "about" },
] as const;

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /** On Home, glide to the section; from other pages, the link loads /#id. */
  const go = (section: string | null) => (e: MouseEvent<HTMLAnchorElement>) => {
    setOpen(false);
    if (pathname !== "/") return;
    if (scrollToSection(section)) e.preventDefault();
  };

  return (
    <header
      data-site-nav
      className="fixed inset-x-0 top-0 z-50 pt-[calc(env(safe-area-inset-top)+0.75rem)]"
    >
      <div className="container-site">
      <div className="rounded-[28px] border border-cream/10 bg-panel/55 shadow-[0_10px_40px_-10px_rgb(0_0_0/0.6)] backdrop-blur-md md:backdrop-blur-xl md:backdrop-saturate-150">
      <nav aria-label="Main" className="flex h-14 items-center justify-between gap-2 pr-2 pl-2 md:pl-3">
        <Link
          href="/"
          onClick={go(null)}
          className="flex min-h-11 items-center gap-2.5 rounded-full pr-2 text-[0.95rem] font-semibold tracking-tight"
        >
          <Logo />
          {/* On very narrow phones the name is read out but hidden, so the button fits on one line. */}
          <span className="max-[400px]:sr-only">{menu.home}</span>
        </Link>

        <div className="flex items-center gap-1 md:gap-2">
          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  onClick={go(l.section)}
                  className="inline-flex min-h-11 items-center rounded-full px-4 text-sm text-muted transition-colors hover:text-cream"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <StartButton small onNavigate={() => setOpen(false)} />

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative grid size-11 place-items-center rounded-full border border-cream/20 md:hidden"
          >
            <span
              className={`absolute h-px w-4 bg-cream transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-1"}`}
            />
            <span
              className={`absolute h-px w-4 bg-cream transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-1"}`}
            />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-t border-cream/10 md:hidden"
          >
            <ul className="flex flex-col px-5 py-2">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    onClick={go(l.section)}
                    className="flex min-h-12 items-center text-lg text-cream/90"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
      </div>
    </header>
  );
}
