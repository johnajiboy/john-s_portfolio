import Link from "next/link";
import { VideoForm } from "@/components/admin/VideoForm";
import { youtubeUrl } from "@/lib/youtube";
import { videoChoices } from "../choices";

export default async function EditVideoPage({ params }: PageProps<"/admin/videos/[id]">) {
  const { id } = await params;
  const { db, filters, types } = await videoChoices();
  const { data: v } = await db
    .from("videos")
    .select("id, youtube_id, title, type, filter_id, featured, status")
    .eq("id", id)
    .maybeSingle();

  if (!v)
    return (
      <div className="ad-top">
        <h1 className="ad-title">Not here</h1>
        <p className="text-muted">
          This video has been deleted.{" "}
          <Link href="/admin" className="ad-link">
            Back to videos
          </Link>
        </p>
      </div>
    );

  const published = v.status === "published";
  return (
    <>
      <div className="ad-top">
        <h1 className="ad-title">{v.title}</h1>
        <p className="ad-state" data-live={published || undefined}>
          {published ? "On the site" : "Draft"}
        </p>
      </div>
      <VideoForm
        key={`${v.id}-${v.status}`}
        video={{
          id: v.id,
          link: youtubeUrl(v.youtube_id),
          title: v.title,
          type: v.type,
          filterId: v.filter_id,
          featured: v.featured,
          published,
        }}
        filters={filters}
        types={types}
      />
    </>
  );
}
