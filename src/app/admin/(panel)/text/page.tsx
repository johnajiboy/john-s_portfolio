import type { ReactNode } from "react";
import { saveClients } from "@/app/admin/actions";
import { ListForm } from "@/components/admin/ListForm";
import { SectionNav } from "@/components/admin/SectionNav";
import { PhotoForm } from "@/components/admin/PhotoForm";
import { TextForm } from "@/components/admin/TextForm";
import { Loading } from "@/components/admin/Loading";
import { requireAdmin } from "@/lib/admin";
import { photoUrl } from "@/lib/supabase";

export default function TextPage() {
  return (
    <Loading>
      <Text />
    </Loading>
  );
}

async function Text() {
  const { db } = await requireAdmin();
  const [content, clients, videos] = await Promise.all([
    db.from("site_content").select("*").single(),
    db.from("clients").select("id, name, video_id").order("position"),
    db.from("videos").select("id, title, status").order("title"),
  ]);
  const failed = content.error ?? clients.error ?? videos.error;
  if (failed) throw failed;
  const t = content.data!;
  const values = { ...t, whatsapp: `+${t.whatsapp}` } as Record<string, string>;

  return (
    <>
      <div className="ad-top">
        <h1 className="ad-title">Home text</h1>
      </div>
      <SectionNav sections={["Opening", "Client names", "About", "Contact"]} />
      <Section title="Opening" note="The first thing visitors see.">
        <TextForm section="opening" values={values} />
      </Section>
      <Section title="Client names" note="The moving row. A name with a video opens it.">
        <TextForm section="clients" values={values} />
        <div className="mt-12">
          <ListForm
            one="client"
            save={saveClients}
            items={clients.data!.map((c) => ({ id: c.id, name: c.name, videoId: c.video_id }))}
            videos={videos.data!.map((v) => ({ id: v.id, title: v.title, draft: v.status === "draft" }))}
          />
        </div>
      </Section>
      <Section title="About" note="The photo saves on its own.">
        <PhotoForm photo={t.photo_path ? { src: photoUrl(t.photo_path), width: t.photo_width, height: t.photo_height } : null} />
        <TextForm section="about" values={values} />
      </Section>
      <Section title="Contact" note="Used by the contact form and the footer icons.">
        <TextForm section="contact" values={values} />
      </Section>
    </>
  );
}

function Section({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  const id = title.toLowerCase().replaceAll(" ", "-");
  return (
    <section id={id} data-part={title} aria-labelledby={`${id}-title`} className="ad-group">
      <div className="ad-group-side">
        <h2 id={`${id}-title`} className="ad-h2">
          {title}
        </h2>
        <p className="ad-hint">{note}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}
