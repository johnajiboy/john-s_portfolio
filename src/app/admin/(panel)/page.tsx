import Link from "next/link";
import { VideoGroup, type VideoRow } from "@/components/admin/VideoLists";
import { requireAdmin } from "@/lib/admin";

export default async function VideosPage() {
  const { db } = await requireAdmin();
  const { data, error } = await db
    .from("videos")
    .select("id, youtube_id, title, type, featured, status, filters(name)")
    .order("position");
  if (error) throw error;

  const row = (v: (typeof data)[number]): VideoRow => ({
    id: v.id,
    youtubeId: v.youtube_id,
    title: v.title,
    type: v.type,
    filter: (v.filters as unknown as { name: string } | null)?.name ?? "",
  });
  const published = data.filter((v) => v.status === "published");

  return (
    <>
      <div className="ad-top">
        <h1 className="ad-title">Videos</h1>
        <Link href="/admin/videos/new" className="btn btn-primary min-h-12 px-6">
          Add a video
        </Link>
      </div>
      <VideoGroup
        title="Selected work"
        note="The opening and the film strip, in this order."
        empty="Nothing here yet."
        rows={published.filter((v) => v.featured).map(row)}
        sortable
      />
      <VideoGroup
        title="More edits"
        note="The grid under Selected work. The first one is shown large."
        empty="Nothing here yet."
        rows={published.filter((v) => !v.featured).map(row)}
        sortable
      />
      <VideoGroup
        title="Drafts"
        note="Only admins can see these."
        empty="No drafts."
        rows={data.filter((v) => v.status === "draft").map(row)}
      />
    </>
  );
}
