import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Nav } from "@/components/Nav";
import { Playhead } from "@/components/Playhead";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "John Olubiyi Akinola · Video editor",
  description: "Portfolio of John Olubiyi Akinola, video editor.",
  // Animation sample with placeholder content: keep it out of search for now.
  robots: { index: false, follow: false },
  icons: { icon: "/brand/jhn-logo.webp", apple: "/brand/jhn-logo.webp" },
};

export const viewport: Viewport = {
  themeColor: "#0B0F10",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="min-h-svh font-sans">
        <a
          href="#main"
          className="sr-only z-[70] rounded-full bg-aqua px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Playhead />
        <Nav />
        <SmoothScroll />
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
