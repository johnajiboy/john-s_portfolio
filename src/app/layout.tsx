import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Glows } from "@/components/Glows";
import { Footer } from "@/components/Footer";
import { CameraCursor } from "@/components/CameraCursor";
import { Nav } from "@/components/Nav";
import { Playhead } from "@/components/Playhead";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";
import { existsSync } from "node:fs";
import path from "node:path";

// Plays inside the footer's giant name once the file is added.
const FOOTER_REEL = "/videos/footer-reel.mp4";
const hasFooterReel = existsSync(path.join(process.cwd(), "public", FOOTER_REEL));

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "John Olubiyi Akinola · Video editor",
  description: "Portfolio of John Olubiyi Akinola, video editor.",
  // Hidden from search until launch is approved.
  robots: { index: false, follow: false },
  icons: { icon: "/brand/jhn-logo.webp", apple: "/brand/jhn-logo.webp" },
};

export const viewport: Viewport = {
  themeColor: "#07131D",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="min-h-svh font-sans">
        <a
          href="#main"
          className="sr-only z-[70] rounded-full bg-button px-4 py-2 text-panel focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Glows />
        <Playhead />
        <Nav />
        <SmoothScroll />
        <main id="main" className="section-stack">{children}</main>
        <Footer reel={hasFooterReel ? FOOTER_REEL : null} />
        <CameraCursor />
      </body>
    </html>
  );
}
