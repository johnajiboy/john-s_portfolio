import { AdminHeader } from "@/components/admin/Header";
import { NoticeProvider } from "@/components/admin/Notice";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <NoticeProvider>
      <div className="ad-shell">
        <AdminHeader />
        <main id="main" className="ad-main">
          {children}
        </main>
      </div>
    </NoticeProvider>
  );
}
