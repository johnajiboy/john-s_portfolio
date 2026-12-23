import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { starting, type SiteContent, type Video } from "./content";
import { photoUrl, publicClient } from "./supabase";

/** Everything on the public site carries this tag; saving in the admin clears it. */
export const SITE_TAG = "site";

/**
 * What the public site shows. Until Supabase is connected, that is the text in
 * content.ts. A failed read throws on purpose: the last good page stays up,
 * rather than old wording or deleted videos coming back.
 */
export async function getSite(): Promise<SiteContent> {
  "use cache";
  cacheTag(SITE_TAG);
  // Checked again every hour, and never dropped, so the site outlives a paused database.
  cacheLife({ stale: 300, revalidate: 3600 });

  const db = publicClient();
  if (!db) return starting;

  const [text, filters, videos, clients] = await Promise.all([
    db.from("site_content").select("*").single(),
    db.from("filters").select("id, name").order("position"),
    db.from("videos").select("id, youtube_id, title, type, filter_id, featured").eq("status", "published").order("position"),
    db.from("clients").select("name, video_id").order("position"),
  ]);
  const failed = [text, filters, videos, clients].find((r) => r.error);
  if (failed) throw new Error(`Could not read the site from Supabase: ${failed.error?.message}`);

  const t = text.data;
  const names = new Map((filters.data ?? []).map((f) => [f.id, f.name as string]));
  const all = (videos.data ?? []).map((v) => ({
    row: v,
    video: { title: v.title, type: v.type, id: v.youtube_id } as Video,
  }));

  return {
    opening: { headline: t.headline, line: t.line, description: t.description, tools: t.tools },
    clients: {
      label: t.clients_label,
      names: (clients.data ?? []).map((c) => ({
        name: c.name,
        video: all.find((v) => v.row.id === c.video_id)?.video ?? null,
      })),
    },
    selected: all.filter((v) => v.row.featured).map((v) => v.video),
    more: all
      .filter((v) => !v.row.featured)
      .map((v) => ({ ...v.video, filter: names.get(v.row.filter_id) ?? "" })),
    filters: [...names.values()],
    about: {
      heading: t.about_heading,
      paragraphs: t.about_text.split(/\n\s*\n/).filter(Boolean),
      photo: t.photo_path ? { src: photoUrl(t.photo_path), width: t.photo_width, height: t.photo_height } : null,
    },
    contact: {
      heading: t.contact_heading.split("\n"),
      line: t.contact_line,
      email: t.email,
      whatsapp: t.whatsapp,
      youtube: t.youtube_url,
      instagram: t.instagram_url,
      linkedin: t.linkedin_url,
    },
  };
}
