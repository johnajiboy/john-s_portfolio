import type { MetadataRoute } from "next";
import { menu, seo } from "@/lib/content";

/** Name and icons for when the site is saved to a phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: seo.title,
    short_name: menu.home,
    description: seo.description,
    start_url: "/",
    display: "browser",
    background_color: "#07131D",
    theme_color: "#07131D",
    icons: [
      { src: "/brand/app-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/app-icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/app-icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
