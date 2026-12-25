import { saveFilters } from "@/app/admin/actions";
import { ListForm } from "@/components/admin/ListForm";
import { Loading } from "@/components/admin/Loading";
import { requireAdmin } from "@/lib/admin";

export default function FiltersPage() {
  return (
    <Loading>
      <Filters />
    </Loading>
  );
}

async function Filters() {
  const { db } = await requireAdmin();
  const [filters, videos] = await Promise.all([
    db.from("filters").select("id, name").order("position"),
    db.from("videos").select("filter_id"),
  ]);
  if (filters.error || videos.error) throw filters.error ?? videos.error;
  const used = (id: string) => videos.data.filter((v) => v.filter_id === id).length;

  return (
    <>
      <div className="ad-top">
        <h1 className="ad-title">Filters</h1>
      </div>
      <section className="ad-group">
        <div className="ad-group-side">
          <p className="ad-hint">
            The buttons above More edits, in this order. “All” always comes first, and a filter with no published videos stays
            hidden.
          </p>
        </div>
        <ListForm one="filter" save={saveFilters} items={filters.data.map((f) => ({ ...f, used: used(f.id) }))} />
      </section>
    </>
  );
}
