"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { FooterName, revealName } from "./FooterName";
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

export function Footer({ reel }: { reel: string | null }) {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const year = useYear();

  // The name rises letter by letter (FooterName), then the row fades up.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 85%", once: true } });
        revealName(tl, root.current);
        tl.from(".footer-col", { y: 20, opacity: 0, duration: 0.55, ease: "power2.out", stagger: 0.1 }, "-=0.35");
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
    <footer
      ref={root}
      className="relative overflow-x-clip bg-ink pt-4 text-[0.9375rem] before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-40 before:bg-gradient-to-b before:from-transparent before:to-ink"
    >
      <div className="container-site">
        <FooterName reel={reel} />

        <div className="mt-8 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-6 gap-y-5 border-t border-cream/10 pt-6 [grid-template-areas:'logo_icons'_'menu_menu'] md:mt-10 md:grid-cols-[auto_minmax(0,1fr)_auto] md:[grid-template-areas:'logo_menu_icons']">
          <Link href="/" onClick={go(null)} aria-label="Home" className="footer-col rounded-full [grid-area:logo]">
            <Logo size={44} />
          </Link>

          <nav aria-label="Footer" className="footer-col [grid-area:menu]">
            <ul className="flex flex-wrap gap-x-6 gap-y-1 md:justify-center">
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

          <ul className="footer-col flex items-center justify-self-end gap-2 [grid-area:icons] md:gap-3">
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

        <p className="footer-col pt-6 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+0.75rem))] text-sm text-muted">
          {footer.copyright.symbol} {year ? `${year} ` : ""}
          {footer.copyright.owner}
        </p>
      </div>
    </footer>
  );
}
