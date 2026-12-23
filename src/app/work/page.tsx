import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Work · John Olubiyi Akinola" };

export default function WorkPage() {
  return (
    <section className="mx-auto flex min-h-svh max-w-7xl flex-col justify-center gap-4 px-5 pt-24 pb-16 md:px-8">
      <p className="font-mono text-xs tracking-widest text-aqua">WORK</p>
      <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">Work</h1>
      <p className="flex flex-wrap items-center gap-2 text-cream/60">
        <span className="placeholder-tag">Not built yet</span>
        The full Work page is part of Phase 3.
      </p>
      <p className="text-sm text-cream/50">Use the navigation to test About and Hire me from another page.</p>
      <Link href="/" className="btn btn-ghost w-fit">
        <span aria-hidden="true">←</span> Back to Home
      </Link>
    </section>
  );
}
