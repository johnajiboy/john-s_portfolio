"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { scrollToSection } from "@/lib/scroll";
import { contact, footer, mailtoHref } from "@/lib/content";
import { Logo } from "./Logo";

const noop = () => () => {};

/** Current year, read in the browser so it never goes stale in the built page. */
function useYear() {
  return useSyncExternalStore(noop, () => new Date().getFullYear(), () => null);
}

const icon = "size-5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]";

const ICONS: { key: keyof typeof footer.icons; href: string; svg: ReactNode }[] = [
  {
    key: "email",
    href: mailtoHref,
    svg: (
      <svg viewBox="0 0 24 24" className={icon}>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    ),
  },
  {
    key: "youtube",
    href: contact.youtube,
    svg: (
      <svg viewBox="0 0 24 24" className={icon}>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="m10 9.5 4.5 2.5-4.5 2.5z" />
      </svg>
    ),
  },
  {
    key: "instagram",
    href: contact.instagram,
    svg: (
      <svg viewBox="0 0 24 24" className={icon}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="3.8" />
        <path d="M17.2 6.8h.01" />
      </svg>
    ),
  },
  {
    key: "linkedin",
    href: contact.linkedin,
    svg: (
      <svg viewBox="0 0 24 24" className={icon}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
        <path d="M8 10.5V16M8 7.8v.01M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.4-2.6s2.1 1 2.1 2.6V16" />
      </svg>
    ),
  },
];

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const year = useYear();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".footer-col", {
          y: 24,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 92%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  /** On Home, glide to the section; from other pages, the link loads /#id. */
  const go = (section: string | null) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== "/") return;
    if (scrollToSection(section)) e.preventDefault();
  };

  return (
    <footer ref={root} className="text-[0.95rem]">
      <div className="bg-panel">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-3 md:gap-8 md:px-8 md:py-14">
          <div className="footer-col flex flex-col items-start gap-3">
            <Link href="/" onClick={go(null)} aria-label="Home" className="rounded-full">
              <Logo size={48} />
            </Link>
            <p className="text-muted">{footer.line}</p>
          </div>

          <nav aria-label="Footer" className="footer-col">
            <ul className="flex flex-col items-start gap-1">
              {footer.menu.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    onClick={go(l.section)}
                    className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-aqua"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="footer-col flex items-start gap-3 md:justify-end">
            {ICONS.map((i) => (
              <li key={i.key}>
                <a
                  href={i.href}
                  aria-label={footer.icons[i.key]}
                  {...(i.key === "email" ? {} : { target: "_blank", rel: "noreferrer" })}
                  className="grid size-11 place-items-center rounded-full border border-cream/15 text-cream transition duration-200 hover:-translate-y-0.5 hover:border-aqua/60 hover:text-aqua"
                >
                  <span aria-hidden="true">{i.svg}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10 bg-ink">
        <p className="mx-auto max-w-6xl px-5 pt-5 pb-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] text-sm text-muted md:px-8">
          {footer.copyright.symbol} {year ? `${year} ` : ""}
          {footer.copyright.owner}
        </p>
      </div>
    </footer>
  );
}
