import Link from "next/link";
import { Logo } from "@/components/Logo";
import { menu } from "@/lib/content";

/** Sign in, reset and new password: one calm form column in the middle of the page. */
export default function OpenLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="container-full ad-enter">
      <header className="ad-enter-bar">
        <Logo size={44} label={menu.home} />
        <Link href="/" className="ad-quiet">
          View site
        </Link>
      </header>
      <main id="main" className="ad-enter-main">
        <div>{children}</div>
      </main>
    </div>
  );
}
