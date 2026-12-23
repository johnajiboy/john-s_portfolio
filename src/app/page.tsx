import { Opening } from "@/components/Opening";
import { ClientRow } from "@/components/ClientRow";
import { SelectedEdits } from "@/components/SelectedEdits";
import { about, contact, mailtoHref } from "@/lib/content";

export default function Home() {
  return (
    <>
      <Opening />
      <ClientRow />
      <SelectedEdits />

      {/* About and Contact are simple for now; Part 2 adds their motion and Copy email. */}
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

      <section id="hire" data-marker="Contact" aria-labelledby="hire-title" className="px-3 pb-[max(3rem,env(safe-area-inset-bottom))] md:px-8">
        <div className="mx-auto max-w-6xl rounded-[var(--radius-card)] border border-cream/10 bg-[radial-gradient(120%_120%_at_100%_0%,#1D6A86_0%,#10273A_60%)] px-6 py-16 md:px-16 md:py-24">
          <h2 id="hire-title" className="text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.9] font-extrabold tracking-[-0.055em]">
            {contact.heading[0]}
            <br />
            {contact.heading[1]}
          </h2>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <a href={mailtoHref} className="btn btn-primary">
              {contact.emailButton}
            </a>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-aqua">
            <li>
              <a href={`mailto:${contact.email}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                {contact.email}
              </a>
            </li>
            <li>
              <a href={contact.instagram} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                Instagram
              </a>
            </li>
            <li>
              <a href={contact.linkedin} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                LinkedIn
              </a>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
