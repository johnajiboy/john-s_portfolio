"use client";

/** Shown when the database can't be reached, for example while a free Supabase project is paused. */
export default function AdminError() {
  return (
    <main id="main" className="container-full ad-open">
      <h1 className="ad-title">Can&apos;t load</h1>
      <div className="max-w-[36rem] text-lg leading-relaxed text-muted">
        <p className="mb-6">
          The database isn&apos;t answering. The public site is still up. If this keeps happening, open the project in Supabase
          and check that it isn&apos;t paused.
        </p>
        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary min-h-12">
          Try again
        </button>
      </div>
    </main>
  );
}
