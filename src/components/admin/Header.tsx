"use client";

import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { signOut } from "@/app/admin/account-actions";
import { Logo } from "../Logo";

const PAGES: { label: string; href: string; within?: string; icon: ReactNode }[] = [
  { label: "Videos", href: "/admin", within: "/admin/videos", icon: <path d="M3 5.500h18v13H3zM10.500 9.500v5l4-2.500z" /> },
  { label: "Filters", href: "/admin/filters", icon: <path d="M4 8h8M18 8h2M4 16h2M12 16h8M15 5.500v5M9 13.500v5" /> },
  { label: "Home text", href: "/admin/text", icon: <path d="M4 6h16M4 11h16M4 16h9" /> },
];

/** Computers: a panel down the left. Phones and tablets: a bar at the top, with the pages along the bottom, near the thumb. */
export function AdminHeader() {
  const path = usePathname();
  return (
    <header className="ad-side">
      <Link href="/admin" aria-label="Admin, videos" className="ad-side-logo">
        <Logo size={40} />
      </Link>
      <nav aria-label="Admin" className="ad-tabs">
        <MotionConfig reducedMotion="user">
          {PAGES.map((p) => {
            const here = path === p.href || (!!p.within && path.startsWith(p.within));
            return (
              <Link key={p.href} href={p.href} aria-current={here ? "page" : undefined} className="ad-tab">
                {here && <motion.span layoutId="ad-tab-pill" transition={{ type: "spring", stiffness: 420, damping: 38 }} className="ad-tab-pill" />}
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  {p.icon}
                </svg>
                <span className="relative">{p.label}</span>
              </Link>
            );
          })}
        </MotionConfig>
      </nav>
      <div className="ad-side-end">
        <a href="/" target="_blank" rel="noreferrer" className="ad-quiet">
          View site
        </a>
        <form action={signOut}>
          <button type="submit" className="ad-quiet">
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
