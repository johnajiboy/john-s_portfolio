import { existsSync } from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import { getSite } from "@/lib/site";
import { CameraCursor } from "./CameraCursor";
import { Footer } from "./Footer";
import { Nav } from "./Nav";
import { PlayerProvider } from "./Player";
import { Playhead } from "./Playhead";
import { SmoothScroll } from "./SmoothScroll";

// Plays inside the footer's giant name once the file is added.
const FOOTER_REEL = "/videos/footer-reel.mp4";
const hasFooterReel = existsSync(path.join(process.cwd(), "public", FOOTER_REEL));

/** Menu, footer and scrolling around every public page (not the admin). */
export async function SiteShell({ children }: { children: ReactNode }) {
  const site = await getSite();
  return (
    <PlayerProvider>
      <Playhead />
      <Nav />
      <SmoothScroll />
      <main id="main" className="section-stack">
        {children}
      </main>
      <Footer reel={hasFooterReel ? FOOTER_REEL : null} contact={site.contact} videos={[...site.selected, ...site.more]} />
      <CameraCursor />
    </PlayerProvider>
  );
}
