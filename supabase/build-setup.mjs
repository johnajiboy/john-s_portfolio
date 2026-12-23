// Writes supabase/setup.sql: the schema, then the starting content taken from
// src/lib/content.ts, so the two can never disagree. Run: npm run db:setup
import { readFileSync, writeFileSync } from "node:fs";
import { starting as s } from "../src/lib/content.ts";

const q = (v) => (v === null ? "null" : typeof v === "string" ? `'${v.replaceAll("'", "''")}'` : String(v));
const rows = (list) => list.map((r) => `    (${r.map(q).join(", ")})`).join(",\n");

const videos = [
  ...s.selected.map((v, i) => [v.id, v.title, v.type, null, true, i + 1]),
  ...s.more.map((v, i) => [v.id, v.title, v.type, v.filter, false, i + 1]),
];
const c = s.contact;
const text = {
  headline: s.opening.headline,
  line: s.opening.line,
  description: s.opening.description,
  tools: s.opening.tools,
  clients_label: s.clients.label,
  about_heading: s.about.heading,
  about_text: s.about.paragraphs.join("\n\n"),
  contact_heading: c.heading.join("\n"),
  contact_line: c.line,
  email: c.email,
  whatsapp: c.whatsapp,
  youtube_url: c.youtube,
  instagram_url: c.instagram,
  linkedin_url: c.linkedin,
};

const seed = `
-- ---------------------------------------------------------------- starting content

-- Only fills an empty database. Written from src/lib/content.ts by \`npm run db:setup\`.
do $seed$
begin
  if exists (select 1 from public.site_content) then
    return;
  end if;

  insert into public.filters (name, position) values
${rows(s.filters.map((f, i) => [f, i + 1]))};

  insert into public.videos (youtube_id, title, type, filter_id, featured, position, status, published_at)
  select v.youtube_id, v.title, v.type, f.id, v.featured, v.position, 'published', now()
  from (values
${rows(videos)}
  ) as v (youtube_id, title, type, filter, featured, position)
  left join public.filters f on f.name = v.filter;

  insert into public.clients (name, video_id, position)
  select c.name, v.id, c.position
  from (values
${rows(s.clients.names.map((n, i) => [n.name, n.video?.id ?? null, i + 1]))}
  ) as c (name, youtube_id, position)
  left join public.videos v on v.youtube_id = c.youtube_id;

  insert into public.site_content (${Object.keys(text).join(", ")}) values (
${Object.values(text).map((v) => `    ${q(v)}`).join(",\n")}
  );
end;
$seed$;
`;

const dir = new URL(".", import.meta.url);
writeFileSync(new URL("setup.sql", dir), readFileSync(new URL("schema.sql", dir), "utf8") + seed);
console.log("Wrote supabase/setup.sql");
