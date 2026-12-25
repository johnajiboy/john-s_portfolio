import Link from "next/link";
import { Loading } from "@/components/admin/Loading";
import { VideoForm } from "@/components/admin/VideoForm";
import { youtubeUrl } from "@/lib/youtube";
import { videoChoices } from "../choices";

const ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export default function EditVideoPage(props: PageProps<"/admin/videos/[id]">) {
  return (
    <Loading>
      <EditVideo {...props} />
    </Loading>
  );
}

/** Admins only. An id that is unknown, deleted or made up gets the same answer, so the address gives nothing away. */
async function EditVideo({ params }: PageProps<"/admin/videos/[id]">) {
  const { id } = await params;
  const { db, filters, types } = await videoChoices();
  const { data: v } = ID.test(id)
    ? await db.from("videos").select("id, youtube_id, title, type, filter_id, featured, status").eq("id", id).maybeSingle()
    : { data: null };

  if (!v)
    return (
      <div className="ad-top">
        <h1 className="ad-title">Not here</h1>
        <p className="text-muted">
          There&apos;s no video at this address.{" "}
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
