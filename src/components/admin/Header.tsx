"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/account-actions";
import { Logo } from "../Logo";

const PAGES = [
  { label: "Videos", href: "/admin", within: "/admin/videos" },
  { label: "Filters", href: "/admin/filters" },
  { label: "Home text", href: "/admin/text" },
];

export function AdminHeader() {
  const path = usePathname();
  return (
    <header className="ad-header">
      <div className="container-full ad-bar">
        <Link href="/admin" aria-label="Admin, videos" className="grid size-11 place-items-center justify-self-start">
          <Logo size={34} />
        </Link>
        <nav aria-label="Admin" className="ad-tabs">
          {PAGES.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              aria-current={path === p.href || (p.within && path.startsWith(p.within)) ? "page" : undefined}
              className="ad-tab"
            >
              {p.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-5 justify-self-end text-[0.9375rem]">
          <a href="/" target="_blank" rel="noreferrer" className="ad-quiet">
            View site
          </a>
          <form action={signOut}>
            <button type="submit" className="ad-quiet">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
