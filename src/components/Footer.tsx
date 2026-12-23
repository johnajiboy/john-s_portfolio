"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { FooterName } from "./FooterName";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { scrollToSection } from "@/lib/scroll";
import { footer, mailtoHref, type SiteContent, type Video } from "@/lib/content";
import { Logo } from "./Logo";

const noop = () => () => {};

/** Current year, read in the browser so it never goes stale in the built page. */
function useYear() {
  return useSyncExternalStore(noop, () => new Date().getFullYear(), () => null);
}

const icon = "size-6 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]";

const ICONS: { key: keyof typeof footer.icons; svg: ReactNode }[] = [
  {
    key: "email",
    svg: (
      <svg viewBox="0 0 24 24" className={icon}>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m4 7 8 6 8-6" />
      </svg>
    ),
  },
  {
    key: "youtube",
    svg: (
      <svg viewBox="0 0 24 24" className={icon}>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="m10 9.5 4.5 2.5-4.5 2.5z" />
      </svg>
    ),
  },
  {
    key: "instagram",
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
    svg: (
      <svg viewBox="0 0 24 24" className={icon}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
        <path d="M8 10.5V16M8 7.8v.01M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.4-2.6s2.1 1 2.1 2.6V16" />
      </svg>
    ),
  },
];

type Props = { reel: string | null; contact: SiteContent["contact"]; videos: Video[] };

export function Footer({ reel, contact, videos }: Props) {
  const href = { ...contact, email: mailtoHref(contact.email) };
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const year = useYear();

  // The rule draws across and the details fade up, then the name rises with the scroll (FooterName).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 85%", once: true } })
          .from(".footer-rule", { scaleX: 0, duration: 0.8, ease: "expo.out" })
          .from(".footer-item", { y: 24, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.06 }, 0.1);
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
    <footer ref={root} className="overflow-x-clip bg-ink">
      <div className="container-full pb-[max(1.25rem,env(safe-area-inset-bottom))] md:pb-8">
        <span aria-hidden="true" className="footer-rule block h-px origin-left bg-cream/20" />

        <div className="grid grid-cols-[1fr_auto] gap-x-8 gap-y-10 pt-8 pb-14 md:pt-12 md:pb-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-x-[6vw]">
          <Link href="/" onClick={go(null)} aria-label="Home" className="footer-item self-start justify-self-start">
            <Logo size={64} />
          </Link>

          <div className="contents lg:flex lg:items-start lg:justify-between lg:gap-12">
            <nav aria-label="Footer" className="order-3 col-span-2 lg:order-none">
              <ul className="flex flex-col lg:grid lg:grid-cols-[auto_auto] lg:gap-x-10 xl:gap-x-16">
                {footer.menu.map((l) => (
                  <li key={l.label} className="footer-item">
                    <Link
                      href={l.href}
                      onClick={go(l.section)}
                      className="inline-flex min-h-11 items-center text-3xl leading-tight font-bold tracking-[-0.035em] whitespace-nowrap transition-colors hover:text-aqua xl:text-4xl"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <ul className="footer-item -mr-2.5 flex items-center self-start">
              {ICONS.map((i) => (
                <li key={i.key}>
                  <a
                    href={href[i.key]}
                    aria-label={footer.icons[i.key]}
                    {...(i.key === "email" ? {} : { target: "_blank", rel: "noreferrer" })}
                    className="grid size-11 place-items-center text-cream transition-colors hover:text-aqua md:size-12"
                  >
                    <span aria-hidden="true">{i.svg}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="footer-item mb-4 text-sm text-muted md:mb-6">
          {footer.copyright.symbol} {year ? `${year} ` : ""}
          {footer.copyright.owner}
        </p>
        <FooterName reel={reel} videos={videos} />
      </div>
    </footer>
  );
}
