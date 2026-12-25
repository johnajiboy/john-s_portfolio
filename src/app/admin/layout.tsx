import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { menu } from "@/lib/content";
import { supabaseEnv } from "@/lib/supabase";
import "./admin.css";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false }, // stays hidden from search after launch too
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  if (!supabaseEnv()) return <NotConnected />;
  return <Suspense fallback={<p className="ad-loading">Loading…</p>}>{children}</Suspense>;
}

/** Until the two Supabase values are set. The public site works without them. */
function NotConnected() {
  return (
    <main id="main" className="container-full ad-open">
      <Logo size={48} label={menu.home} />
      <h1 className="ad-title">Almost ready</h1>
      <div className="max-w-[36rem] text-lg leading-relaxed text-muted">
        <p>The admin needs its database before anyone can sign in. The steps are in README.md, under “Connect the admin”.</p>
      </div>
    </main>
  );
}
