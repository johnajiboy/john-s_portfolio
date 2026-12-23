/** The Home text an admin can change, shared by the form and the server's own checks. */

type Kind = "text" | "headline" | "two-lines" | "paragraphs" | "email" | "phone" | "link";
export type TextField = { key: string; label: string; kind: Kind; max: number; hint?: string; rows?: number };

export const TEXT_FIELDS = {
  opening: [
    { key: "headline", label: "Headline", kind: "headline", max: 30, hint: "Two words" },
    { key: "line", label: "Line", kind: "text", max: 160, rows: 2 },
    { key: "description", label: "Description", kind: "text", max: 400, rows: 6 },
    { key: "tools", label: "Tools", kind: "text", max: 120, rows: 2 },
  ],
  clients: [{ key: "clients_label", label: "Label", kind: "text", max: 60 }],
  about: [
    { key: "about_heading", label: "Heading", kind: "text", max: 40 },
    { key: "about_text", label: "Text", kind: "paragraphs", max: 3000, rows: 14, hint: "Leave an empty line between paragraphs" },
  ],
  contact: [
    { key: "contact_heading", label: "Heading", kind: "two-lines", max: 60, rows: 2, hint: "One or two lines" },
    { key: "contact_line", label: "Line", kind: "text", max: 200, rows: 2 },
    { key: "email", label: "Email", kind: "email", max: 120 },
    { key: "whatsapp", label: "WhatsApp number", kind: "phone", max: 24, hint: "With the country code, like +44" },
    { key: "youtube_url", label: "YouTube", kind: "link", max: 200 },
    { key: "instagram_url", label: "Instagram", kind: "link", max: 200 },
    { key: "linkedin_url", label: "LinkedIn", kind: "link", max: 200 },
  ],
} satisfies Record<string, TextField[]>;

export type TextSection = keyof typeof TEXT_FIELDS;

/** Tidies one answer, or says what is wrong with it. */
export function checkText({ kind, max }: TextField, raw: string): { value: string } | { error: string } {
  const lines = raw.replace(/\r\n?/g, "\n").split("\n").map((l) => l.replace(/[^\S\n]+/g, " ").trim());
  let value = lines.filter(Boolean).join(" ");
  if (kind === "paragraphs") value = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  if (kind === "two-lines") value = lines.filter(Boolean).join("\n");

  if (!value) return { error: "This can't be empty." };
  if (value.length > max) return { error: `Keep it under ${max} characters.` };
  switch (kind) {
    case "headline":
      if (value.split(" ").length !== 2) return { error: "Use exactly two words." };
      break;
    case "two-lines":
      if (value.split("\n").length > 2) return { error: "Use one or two lines." };
      break;
    case "email":
      if (!/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(value)) return { error: "That isn't an email address." };
      break;
    case "phone": {
      const digits = value.replace(/[\s().-]/g, "").replace(/^(\+|00)/, "");
      if (!/^[1-9]\d{7,14}$/.test(digits)) return { error: "Start with the country code, like +44 7562 926497." };
      value = digits;
      break;
    }
    case "link":
      try {
        if (new URL(value).protocol !== "https:") throw 0;
      } catch {
        return { error: "Paste the full link, starting with https://" };
      }
  }
  return { value };
}
