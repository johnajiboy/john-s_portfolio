import { Opening } from "@/components/Opening";
import { ClientRow } from "@/components/ClientRow";
import { SelectedEdits } from "@/components/SelectedEdits";
import { MoreEdits } from "@/components/MoreEdits";
import { ContactForm } from "@/components/ContactForm";
import { AboutPhoto } from "@/components/AboutPhoto";
import { LightUpText } from "@/components/LightUpText";
import { MaskHeading } from "@/components/MaskHeading";
import { Process } from "@/components/Process";
import { starting } from "@/lib/content";
import { getSite } from "@/lib/site";

export default async function Home() {
  const { opening, clients, selected, more, filters, about, contact } = await getSite();
  // The opening frame always needs a video to show, even if none is in Selected work.
  const shots = [selected, more.slice(0, 3), starting.selected].find((list) => list.length)!;

  return (
    <>
      <Opening opening={opening} shots={shots} videos={[...selected, ...more].length ? [...selected, ...more] : shots} />
      {clients.names.length > 0 && <ClientRow clients={clients} />}
      {selected.length > 0 && <SelectedEdits projects={selected} />}
      {more.length > 0 && <MoreEdits videos={more} filters={filters} />}
      <Process videos={shots} />

      <section id="about" data-marker="About" aria-labelledby="about-title" className="container-full">
        <MaskHeading id="about-title" lines={[about.heading]} className="mb-[var(--h2-gap)]" />
        <div className="grid items-start gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] md:gap-[7vw]">
          <AboutPhoto photo={about.photo} />
          <LightUpText
            paragraphs={about.paragraphs}
            className="flex max-w-[52rem] flex-col gap-[1.1em] text-[clamp(1.25rem,2vw,2.25rem)] leading-[1.36] tracking-[-0.015em]"
          />
        </div>
      </section>

      <section id="hire" data-marker="Contact" aria-labelledby="hire-title">
        <ContactForm details={contact} />
      </section>
    </>
  );
}
