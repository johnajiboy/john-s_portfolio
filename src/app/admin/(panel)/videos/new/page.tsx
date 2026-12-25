import { Loading } from "@/components/admin/Loading";
import { VideoForm } from "@/components/admin/VideoForm";
import { youtubeId, youtubeUrl } from "@/lib/youtube";
import { videoChoices } from "../choices";

export default function NewVideoPage(props: PageProps<"/admin/videos/new">) {
  return (
    <Loading>
      <NewVideo {...props} />
    </Loading>
  );
}

/** `?video=` holds the id of a link pasted on the Videos page. Anything that isn't a YouTube id is ignored. */
async function NewVideo({ searchParams }: PageProps<"/admin/videos/new">) {
  const { filters, types } = await videoChoices();
  const { video } = await searchParams;
  const id = typeof video === "string" ? youtubeId(`https://youtu.be/${video}`) : null;
  return (
    <>
      <div className="ad-top">
        <h1 className="ad-title">Add a video</h1>
      </div>
      <VideoForm key={id ?? "blank"} video={null} pasted={id ? youtubeUrl(id) : ""} filters={filters} types={types} />
    </>
  );
}
