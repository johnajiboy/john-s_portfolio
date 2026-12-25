import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { menu, seo } from "@/lib/content";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

// The address shared pictures load from: the live site on Vercel, this computer otherwise.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;

// The tab, phone and sharing pictures are the files beside this one: favicon.ico,
// icon.svg, apple-icon.png and opengraph-image.png. Next adds their tags.
export const metadata: Metadata = {
  metadataBase: new URL(site ? `https://${site}` : "http://localhost:3000"),
  title: "John Olubiyi Akinola · Video editor",
  description: "Portfolio of John Olubiyi Akinola, video editor.",
  // Hidden from search until launch is approved.
  robots: { index: false, follow: false },
  openGraph: { type: "website", siteName: menu.home, title: seo.title, description: seo.description },
  twitter: { card: "summary_large_image" },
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
        {children}
      </body>
    </html>
  );
}
