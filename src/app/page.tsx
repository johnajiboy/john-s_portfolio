import { Opening } from "@/components/Opening";
import { ClientRow } from "@/components/ClientRow";
import { SelectedEdits } from "@/components/SelectedEdits";
import { CopyEmail } from "@/components/CopyEmail";
import { about, contact, mailtoHref } from "@/lib/content";

export default function Home() {
  return (
    <>
      <Opening />
      <ClientRow />
      <SelectedEdits />

      {/* About is simple for now; Part 2 adds its word-by-word motion. */}
      <section id="about" data-marker="About" aria-labelledby="about-title" className="mx-auto max-w-4xl px-5 py-24 md:px-8 md:py-32">
        <h2 id="about-title" className="text-[clamp(2.25rem,6vw,4.75rem)] leading-[0.95] font-extrabold tracking-[-0.05em]">
          {about.heading}
        </h2>
        <div className="mt-8 flex flex-col gap-5 text-lg leading-relaxed text-muted md:text-xl">
          {about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      <section id="hire" data-marker="Contact" aria-labelledby="hire-title" className="px-3 pb-16 md:px-8 md:pb-24">
        <div className="mx-auto max-w-6xl rounded-[var(--radius-card)] border border-cream/10 bg-[radial-gradient(120%_120%_at_100%_0%,#1D6A86_0%,#10273A_60%)] px-6 py-10 md:px-12 md:py-14">
          <h2 id="hire-title" className="text-[clamp(1.75rem,4vw,3.25rem)] leading-[0.95] font-extrabold tracking-[-0.045em]">
            {contact.heading[0]}
            <br />
            {contact.heading[1]}
          </h2>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href={mailtoHref} className="btn btn-primary">
              {contact.emailButton}
            </a>
            <CopyEmail />
          </div>
        </div>
      </section>
    </>
  );
}
