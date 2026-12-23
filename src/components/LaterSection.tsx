/** Marked stand-in so About and Hire me links work before those sections exist. */
export function LaterSection({ id, number, title }: { id: string; number: string; title: string }) {
  return (
    <section id={id} data-marker={title} aria-labelledby={`${id}-title`} className="min-h-[85svh] border-t border-cream/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-24 md:px-8">
        <p className="font-mono text-xs tracking-widest text-aqua">
          {number} · {title.toUpperCase()}
        </p>
        <h2 id={`${id}-title`} className="text-3xl font-semibold tracking-tight md:text-5xl">
          {title}
        </h2>
        <p className="flex flex-wrap items-center gap-2 text-sm text-cream/60">
          <span className="placeholder-tag">Not built yet</span>
          This section comes after the animation sample is approved.
        </p>
      </div>
    </section>
  );
}
