import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/Header";
import { NoticeProvider } from "@/components/admin/Notice";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <NoticeProvider>
      <AdminHeader />
      <main id="main" className="container-full ad-main">
        <Suspense fallback={<p className="ad-hint py-16">Loading…</p>}>{children}</Suspense>
      </main>
    </NoticeProvider>
  );
}
