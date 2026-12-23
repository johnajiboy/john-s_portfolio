"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type MouseEvent } from "react";
import { Logo } from "./Logo";
import { scrollToSection } from "@/lib/scroll";

const LINKS = [
  { label: "Home", href: "/", section: null },
  { label: "Work", href: "/work", section: undefined },
  { label: "About", href: "/#about", section: "about" },
] as const;

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /** On Home, glide to the section; from other pages, the link loads /#id. */
  const go = (section: string | null | undefined) => (e: MouseEvent<HTMLAnchorElement>) => {
    setOpen(false);
    if (section === undefined || pathname !== "/") return;
    if (scrollToSection(section)) e.preventDefault();
  };

  return (
    <header
      data-site-nav
      className={`fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-colors duration-300 ${
        scrolled || open ? "bg-ink/80 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] md:px-8"
      >
        <Link
          href="/"
          onClick={go(null)}
          aria-label="John Olubiyi Akinola, home"
          className="flex min-h-11 items-center rounded-md"
        >
          <Logo />
        </Link>

        <div className="flex items-center gap-1 md:gap-2">
          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  onClick={go(l.section)}
                  aria-current={l.href === pathname ? "page" : undefined}
                  className="inline-flex min-h-11 items-center rounded-full px-4 text-sm text-cream/75 transition-colors hover:text-cream aria-[current=page]:text-cream"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link href="/#hire" onClick={go("hire")} className="btn btn-primary">
            Hire me
          </Link>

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
            <ul className="flex flex-col px-[max(1rem,env(safe-area-inset-left))] py-2">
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
    </header>
  );
}
