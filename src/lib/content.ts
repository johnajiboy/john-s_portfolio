/**
 * All site text, copied word for word from CONTENT.md. Change wording there
 * first, then here. Nothing on the site should be written anywhere else.
 */

export type Video = { title: string; type: string; id: string };
export type FilteredVideo = Video & { filter: string };

export const menu = {
  home: "John Akinola",
  work: "Work",
  about: "About",
  hire: "Hire me",
};

export const opening = {
  headline: "Video Editor.",
  line: "Brand, corporate and promotional edits.",
  tools: "Premiere Pro / After Effects / DaVinci Resolve",
  primary: "See my work",
  secondary: "Hire me",
};

export const clients = [
  "Teesside Karting",
  "Lagos State Employment Trust Fund",
  "META x AEP",
  "FATE Foundation",
  "Playstack",
  "WEPROCESS",
  "Celebration Church",
];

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
  heading: "Five years of telling stories through video.",
  paragraphs: [
    "I'm John, a video editor and documentary filmmaker. I make films that inspire, educate and hold attention.",
    "I studied Mass Communication, then took a Master's in Producing for Film and TV.",
    "I also work in Audition, Final Cut and CapCut.",
  ],
};

export const contact = {
  heading: ["Got footage?", "Let's talk."],
  email: "olubiyiakinola@gmail.com",
  emailButton: "Email John",
  copyButton: "Copy email",
  instagram: "https://www.instagram.com/johnolubiyi.mp4/",
  linkedin: "https://www.linkedin.com/in/limitlessjohn120",
  youtube: "https://www.youtube.com/@johnolubiyi",
  copied: "Copied",
  mail: {
    subject: "Video project",
    body: "Hi John,\n\nWhat I need:\nHow long it should be:\nWhen I need it:\nBudget:\n",
  },
};

export const footer = {
  line: "Brand, corporate and promotional edits.",
  menu: [
    { label: "Home", href: "/", section: null },
    { label: "Work", href: "/#work", section: "work" },
    { label: "About", href: "/#about", section: "about" },
    { label: "Hire me", href: "/#hire", section: "hire" },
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

export const mailtoHref = `mailto:${contact.email}?subject=${encodeURIComponent(contact.mail.subject)}&body=${encodeURIComponent(contact.mail.body)}`;

export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
