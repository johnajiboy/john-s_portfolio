import { Opening } from "@/components/Opening";
import { ClientRow } from "@/components/ClientRow";
import { SelectedEdits } from "@/components/SelectedEdits";
import { MoreEdits } from "@/components/MoreEdits";
import { CopyEmail } from "@/components/CopyEmail";
import Image from "next/image";
import { RevealWipe } from "@/components/RevealWipe";
import photo from "../../public/images/john-photo.jpg";
import { about, contact, mailtoHref, menu } from "@/lib/content";

export default function Home() {
  return (
    <>
      <Opening />
      <ClientRow />
      <SelectedEdits />
      <MoreEdits />

      <section id="about" data-marker="About" aria-labelledby="about-title" className="container-site">
        <div className="grid items-start gap-8 md:grid-cols-[minmax(0,380px)_minmax(0,1fr)] md:gap-14">
          <RevealWipe className="w-full max-w-[380px] overflow-hidden rounded-[var(--radius-card)] border border-cream/10 bg-panel">
            <Image
              src={photo}
              alt={menu.home}
              placeholder="blur"
              sizes="(min-width: 768px) 380px, 100vw"
              className="h-auto w-full"
            />
          </RevealWipe>
          <div>
            <h2 id="about-title" className="heading-gap text-[clamp(2rem,4.5vw,3.75rem)] leading-[0.98] font-extrabold tracking-[-0.05em]">
              {about.heading}
            </h2>
            <div className="flex flex-col gap-5 text-lg leading-relaxed text-muted md:text-xl">
              {about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="hire" data-marker="Contact" aria-labelledby="hire-title" className="container-site">
        <div className="rounded-[var(--radius-card)] border border-cream/10 bg-[radial-gradient(120%_120%_at_100%_0%,#1D6A86_0%,#10273A_60%)] px-6 py-10 md:px-12 md:py-14">
          <h2 id="hire-title" className="heading-gap text-[clamp(1.75rem,4vw,3.25rem)] leading-[0.95] font-extrabold tracking-[-0.045em]">
            {contact.heading[0]}
            <br />
            {contact.heading[1]}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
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
