import { VideoBoard, type VideoRow } from "@/components/admin/VideoLists";
import { Loading } from "@/components/admin/Loading";
import { requireAdmin } from "@/lib/admin";

export default function VideosPage() {
  return (
    <Loading>
      <Videos />
    </Loading>
  );
}

async function Videos() {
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
      </div>
      <VideoBoard
        selected={published.filter((v) => v.featured).map(row)}
        more={published.filter((v) => !v.featured).map(row)}
        drafts={data.filter((v) => v.status === "draft").map(row)}
      />
    </>
  );
}
