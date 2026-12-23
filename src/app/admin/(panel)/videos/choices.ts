import { requireAdmin } from "@/lib/admin";

/** What the add and edit pages offer: the filters, and every type already in use. */
export async function videoChoices() {
  const { db } = await requireAdmin();
  const [filters, videos] = await Promise.all([
    db.from("filters").select("id, name").order("position"),
    db.from("videos").select("type"),
  ]);
  if (filters.error || videos.error) throw filters.error ?? videos.error;
  const types = [...new Set(videos.data.map((v) => v.type as string))].sort();
  return { db, filters: filters.data as { id: string; name: string }[], types };
}
