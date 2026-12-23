/**
 * All site text, copied word for word from CONTENT.md. The parts an admin can
 * change (`starting` at the end of this file) come from the database once it is
 * connected; everything else is changed in CONTENT.md first, then here.
 */

/** `id` is the YouTube id. */
export type Video = { title: string; type: string; id: string };
export type FilteredVideo = Video & { filter: string };

/** Everything that can be changed from the admin page. */
export type SiteContent = {
  opening: { headline: string; line: string; description: string; tools: string };
  clients: { label: string; names: { name: string; video: Video | null }[] };
  selected: Video[];
  more: FilteredVideo[];
  filters: string[];
  about: { heading: string; paragraphs: string[]; photo: { src: string; width: number; height: number } | null };
  contact: {
    heading: string[];
    line: string;
    email: string;
    whatsapp: string; // digits only, with the country code
    youtube: string;
    instagram: string;
    linkedin: string;
  };
};

export const menu = {
  home: "John Akinola", // read out for the logo, not shown
  work: "Work",
  about: "About",
  start: "Start your edit",
};

export const opening = {
  headline: "John Akinola",
  line: "I turn raw footage into stories that inspire, educate and hold attention.",
  description:
    "Adverts, brand films, event highlights, logo animation and documentaries, for clients including Teesside Karting, FATE Foundation and the Lagos State Employment Trust Fund.",
  tools: "Premiere Pro / After Effects / DaVinci Resolve",
  primary: "See my work",
  secondary: "Start your edit",
};

export const clients = {
  label: "Brands I've edited for",
  // Each name opens that client's video.
  names: [
    { name: "Teesside Karting", id: "eaeRZyb3w98" },
    { name: "Lagos State Employment Trust Fund", id: "r7p5Z3UCr-k" },
    { name: "META x AEP", id: "RiQ3UHXzP4I" },
    { name: "FATE Foundation", id: "vFztXs7hxUY" },
    { name: "Playstack", id: "HmUzOaCy8eU" },
    { name: "WEPROCESS", id: "W9me939oOBY" },
    { name: "Celebration Church", id: "fEh4K1xMsts" },
  ],
};

export const selectedWork = {
  heading: "Selected work",
  videos: [
    { title: "Teesside Karting", type: "Social media advert", id: "eaeRZyb3w98" },
    { title: "META x AEP", type: "Event highlight", id: "RiQ3UHXzP4I" },
    { title: "David Attenborough at 99", type: "Short nature documentary", id: "nFNIrqO1Hx0" },
  ] satisfies Video[],
};

export const moreEdits = {
  heading: "More edits",
  filters: ["All", "Commercial", "Motion", "Film", "Music"],
  videos: [
    { filter: "Commercial", title: "Lagos State Employment Trust Fund", type: "Brand film", id: "r7p5Z3UCr-k" },
    { filter: "Commercial", title: "Triumph 30", type: "Advert", id: "J0MPDAWu-NY" },
    { filter: "Commercial", title: "WEPROCESS", type: "Advert", id: "W9me939oOBY" },
    { filter: "Commercial", title: "Young & Free Conference", type: "TV and social media advert", id: "rZM3xqExv8w" },
    { filter: "Commercial", title: "FATE Foundation", type: "2021 montage", id: "vFztXs7hxUY" },
    { filter: "Motion", title: "Teesside Karting logo", type: "Logo animation", id: "MYjNICT14aQ" },
    { filter: "Motion", title: "Playstack", type: "YouTube intro", id: "HmUzOaCy8eU" },
    { filter: "Motion", title: "Celebration Church", type: "Stream intro", id: "fEh4K1xMsts" },
    { filter: "Film", title: "An Air of Silence", type: "Short film", id: "gQ7djdz4a4g" },
    { filter: "Film", title: "Trust The Process", type: "Short film", id: "dL0_FF3NuM4" },
    { filter: "Music", title: "Holy Ghost, Emmanuel Iren x Sinach", type: "Music", id: "h8iN2_9t64M" },
  ] satisfies FilteredVideo[],
};

export const processSteps = {
  heading: "From raw footage to final cut",
  steps: [
    { title: "Story", text: "Find the thread and build the structure around your message." },
    { title: "Cut", text: "Shape the pace in Premiere Pro or DaVinci Resolve." },
    { title: "Sound", text: "Clean the voices and mix music and effects." },
    { title: "Finish", text: "Add titles and motion in After Effects, then grade." },
  ],
};

export const about = {
  heading: "Hello, I'm John.",
  paragraphs: [
    "I'm a video editor and documentary filmmaker. My work is driven by a love for people, nature, adventure and purpose. I draw inspiration from David Attenborough, and I made a short nature documentary to celebrate his 99th birthday.",
    "I studied Mass Communication, focusing on broadcast journalism, then took a Master's in Producing for Film and TV. I've spent five years telling stories through video, in Premiere Pro, After Effects, DaVinci Resolve, Audition, Final Cut and CapCut.",
    "Away from the edit, I love a good adventure and a good film. The Godfather, Pride & Prejudice and The Lord of the Rings are favourites, and I'm a huge fan of Severance, Black Mirror, Brassic and The Office.",
  ],
};

export const contact = {
  heading: ["Got footage?", "Let's talk."],
  line: "Tell me about your project, then send it to me on WhatsApp or by email.",
  letterLabel: "Your message", // above the letter the form writes
  fields: {
    name: "Your name",
    need: "What do you need?",
    when: "When do you need it?",
    link: "Link to your footage or an example",
    message: "Tell me about it",
    optional: "(optional)",
  },
  needs: ["Advert", "Brand film", "Event highlight", "Logo animation", "Documentary", "Something else"],
  whatsappButton: "Send on WhatsApp",
  emailButton: "Send by email",
  copyLink: "Copy email address",
  copied: "Copied",
  whatsapp: "447562926497", // +44 7562 926497
  email: "olubiyiakinola@gmail.com",
  instagram: "https://www.instagram.com/johnolubiyi.mp4/",
  linkedin: "https://www.linkedin.com/in/limitlessjohn120",
  youtube: "https://www.youtube.com/@johnolubiyi",
  // "Message the form writes". Lines the visitor left empty are dropped.
  message: {
    subject: "Video project",
    greeting: (name: string) => `Hi John, I'm ${name}.`,
    need: "What I need:",
    when: "When I need it:",
    link: "Link:",
  },
  // NOT IN CONTENT.md: error wording for the required fields. Replace once John supplies it.
  errors: {
    name: "Please add your name.",
    need: "Please choose what you need.",
    message: "Please tell me about it.",
  },
};

export type Enquiry = { name: string; need: string; when: string; link: string; message: string };

/** Builds the message from CONTENT.md's template, leaving out empty lines. */
export function writeMessage(f: Enquiry) {
  const m = contact.message;
  const details = [
    f.need && `${m.need} ${f.need}`,
    f.when.trim() && `${m.when} ${f.when.trim()}`,
    f.link.trim() && `${m.link} ${f.link.trim()}`,
  ].filter(Boolean);
  return [
    f.name.trim() ? m.greeting(f.name.trim()) : "",
    details.join("\n"),
    f.message.trim(),
  ]
    .filter(Boolean)
    .join("\n\n");
}

export const whatsappHref = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
export const mailtoHref = (email: string, text?: string) =>
  `mailto:${email}?subject=${encodeURIComponent(contact.message.subject)}${text ? `&body=${encodeURIComponent(text)}` : ""}`;

export const footer = {
  // Giant name; John's edits play inside the letters.
  name: "John",
  menu: [
    { label: "Home", href: "/", section: null },
    { label: "Work", href: "/#work", section: "work" },
    { label: "About", href: "/#about", section: "about" },
    { label: "Start your edit", href: "/#hire", section: "hire" },
  ],
  // Screen reader labels for the icon links.
  icons: { email: "Email", youtube: "YouTube", instagram: "Instagram", linkedin: "LinkedIn" },
  // "© [current year] John Olubiyi Akinola. All rights reserved."
  copyright: { symbol: "©", owner: "John Olubiyi Akinola. All rights reserved." },
};

export const seo = {
  title: "John Akinola | Video Editor",
  description: "John Akinola is a video editor making brand, corporate and promotional edits.",
};

const everyVideo: Video[] = [...selectedWork.videos, ...moreEdits.videos];

/**
 * What the site shows until the database is connected, and what the database
 * starts with (supabase/setup.sql is written from this by `npm run db:setup`).
 */
export const starting: SiteContent = {
  opening: { headline: opening.headline, line: opening.line, description: opening.description, tools: opening.tools },
  clients: {
    label: clients.label,
    names: clients.names.map((c) => ({ name: c.name, video: everyVideo.find((v) => v.id === c.id) ?? null })),
  },
  selected: selectedWork.videos,
  more: moreEdits.videos,
  filters: moreEdits.filters.filter((f) => f !== "All"),
  about: { heading: about.heading, paragraphs: about.paragraphs, photo: null },
  contact: {
    heading: contact.heading,
    line: contact.line,
    email: contact.email,
    whatsapp: contact.whatsapp,
    youtube: contact.youtube,
    instagram: contact.instagram,
    linkedin: contact.linkedin,
  },
};
