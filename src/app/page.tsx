import { Opening } from "@/components/Opening";
import { ClientRow } from "@/components/ClientRow";
import { SelectedEdits } from "@/components/SelectedEdits";
import { MoreEdits } from "@/components/MoreEdits";
import { ContactForm } from "@/components/ContactForm";
import { AboutPhoto } from "@/components/AboutPhoto";
import { LightUpText } from "@/components/LightUpText";
import { MaskHeading } from "@/components/MaskHeading";
import { about } from "@/lib/content";

export default function Home() {
  return (
    <>
      <Opening />
      <ClientRow />
      <SelectedEdits />
      <MoreEdits />

      <section id="about" data-marker="About" aria-labelledby="about-title" className="container-full">
        <MaskHeading
          id="about-title"
          lines={[about.heading]}
          className="mb-10 text-[clamp(4rem,12.5vw,18rem)] md:mb-16"
        />
        <div className="grid items-start gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-[6vw]">
          <AboutPhoto />
          <LightUpText
            paragraphs={about.paragraphs}
            className="flex max-w-[52rem] flex-col gap-[1.1em] text-[clamp(1.25rem,2vw,2.25rem)] leading-[1.36] tracking-[-0.015em]"
          />
        </div>
      </section>

      <section id="hire" data-marker="Contact" aria-labelledby="hire-title" className="container-full">
        <ContactForm />
      </section>
    </>
  );
}
