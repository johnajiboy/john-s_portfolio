import { VideoForm } from "@/components/admin/VideoForm";
import { videoChoices } from "../choices";

export default async function NewVideoPage() {
  const { filters, types } = await videoChoices();
  return (
    <>
      <div className="ad-top">
        <h1 className="ad-title">Add a video</h1>
      </div>
      <VideoForm video={null} filters={filters} types={types} />
    </>
  );
}
