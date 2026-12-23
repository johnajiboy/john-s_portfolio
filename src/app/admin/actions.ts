"use server";

import { updateTag } from "next/cache";
import { getAdmin, SIGNED_OUT, type Result } from "@/lib/admin";
import { checkText, TEXT_FIELDS, type TextSection } from "@/lib/admin-text";
import { SITE_TAG } from "@/lib/site";
import { youtubeId, youtubeUrl } from "@/lib/youtube";

type Admin = NonNullable<Awaited<ReturnType<typeof getAdmin>>>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isId = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
const clean = (v: unknown) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");
const failed = (error: string, fields?: Record<string, string>): Result => ({ ok: false, error, fields });
const NOT_SAVED = failed("Couldn't save. Check your connection and try again.");
const MOST_SELECTED = 6;

/** Clears the public pages so the change is live on the next visit. */
const live = (message: string): Result => {
  updateTag(SITE_TAG);
  return { ok: true, message };
};

// ---------------------------------------------------------------- videos

/** Asks YouTube about a video. Private, deleted and non-embeddable videos are refused. */
async function lookUp(id: string): Promise<{ title: string } | { error: string }> {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(youtubeUrl(id))}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { title: String((await res.json()).title ?? "") };
    if (res.status === 401 || res.status === 403)
      return { error: "This video is private, or embedding is turned off in its YouTube settings." };
    if (res.status === 400 || res.status === 404) return { error: "YouTube can't find this video. Check the link." };
  } catch {}
  return { error: "YouTube isn't answering. Try again in a moment." };
}

export async function checkVideo(link: string): Promise<{ id: string; title: string } | { error: string }> {
  if (!(await getAdmin())) return { error: "You've been signed out. Sign in again." };
  const id = youtubeId(String(link));
  if (!id) return { error: "That isn't a YouTube video link." };
  const found = await lookUp(id);
  return "error" in found ? found : { id, title: found.title };
}

export type VideoInput = {
  id: string | null;
  link: string;
  title: string;
  type: string;
  filterId: string | null;
  featured: boolean;
  publish: boolean;
};

/** Selected work always keeps at least one video, so the opening and the film strip have something to show. */
async function lastSelected(db: Admin["db"], id: string) {
  const { data } = await db.from("videos").select("id").eq("featured", true).eq("status", "published").limit(2);
  return data?.length === 1 && data[0].id === id;
}
const LAST_SELECTED = "This is the only video in Selected work. Add another one there first.";

export async function saveVideo(input: VideoInput): Promise<Result> {
  const me = await getAdmin();
  if (!me) return SIGNED_OUT;
  const { db } = me;

  const featured = input.featured === true;
  const publish = input.publish === true;
  const title = clean(input.title);
  const type = clean(input.type);
  const youtube_id = youtubeId(String(input.link));
  const filter_id = isId(input.filterId) ? input.filterId : null;

  const fields: Record<string, string> = {};
  if (!youtube_id) fields.link = "Paste a YouTube video link.";
  if (!title) fields.title = "Add a title.";
  else if (title.length > 120) fields.title = "Keep it under 120 characters.";
  if (!type) fields.type = "Add a type.";
  else if (type.length > 60) fields.type = "Keep it under 60 characters.";
  if (!featured && !filter_id) fields.filter = "Choose a filter.";
  if (!youtube_id || Object.keys(fields).length) return failed("Some details are missing.", fields);

  const { data: before } = isId(input.id)
    ? await db.from("videos").select("id, youtube_id, featured, status, published_at").eq("id", input.id).maybeSingle()
    : { data: null };
  if (input.id && !before) return failed("This video has been deleted.");

  // Checked again here, because the browser's check can't be trusted.
  if (before?.youtube_id !== youtube_id || (publish && before?.status !== "published")) {
    const found = await lookUp(youtube_id);
    if ("error" in found) return failed(found.error, { link: found.error });
  }

  const wasSelected = before?.featured && before.status === "published";
  if (before && wasSelected && !(featured && publish) && (await lastSelected(db, before.id))) return failed(LAST_SELECTED);
  if (featured && publish && !wasSelected) {
    const { count } = await db
      .from("videos")
      .select("id", { count: "exact", head: true })
      .eq("featured", true)
      .eq("status", "published");
    if ((count ?? 0) >= MOST_SELECTED) return failed(`Selected work holds up to ${MOST_SELECTED} videos. Move one to More edits first.`);
  }

  const row: Record<string, unknown> = { youtube_id, title, type, filter_id, featured, status: publish ? "published" : "draft" };
  if (publish && !before?.published_at) row.published_at = new Date().toISOString();
  // New to its group: goes to the end.
  if (!before || before.featured !== featured) {
    const { data: end } = await db
      .from("videos")
      .select("position")
      .eq("featured", featured)
      .order("position", { ascending: false })
      .limit(1);
    row.position = (end?.[0]?.position ?? 0) + 1;
  }

  const { data, error } = before
    ? await db.from("videos").update(row).eq("id", before.id).select("id")
    : await db.from("videos").insert(row).select("id");
  if (error?.code === "23505") {
    const { data: twin } = await db.from("videos").select("title").eq("youtube_id", youtube_id).maybeSingle();
    const message = `Already added${twin ? ` as "${twin.title}"` : ""}.`;
    return failed(message, { link: message });
  }
  if (error || !data?.length) return NOT_SAVED;

  if (publish) return live(before?.status === "published" ? "Saved. Live now." : "Published. Live now.");
  return live(before?.status === "published" ? "Unpublished. No longer on the site." : "Draft saved. Only you can see it.");
}

export async function deleteVideo(id: string): Promise<Result> {
  const me = await getAdmin();
  if (!me) return SIGNED_OUT;
  if (!isId(id)) return NOT_SAVED;
  if (await lastSelected(me.db, id)) return failed(LAST_SELECTED);
  const { error } = await me.db.from("videos").delete().eq("id", id);
  return error ? NOT_SAVED : live("Deleted.");
}

export async function orderVideos(ids: string[]): Promise<Result> {
  const me = await getAdmin();
  if (!me) return SIGNED_OUT;
  if (!Array.isArray(ids) || !ids.every(isId)) return NOT_SAVED;
  const { error } = await me.db.rpc("order_videos", { ids });
  return error ? NOT_SAVED : live("New order saved. Live now.");
}

// ---------------------------------------------------------------- filters and client names

type ListInput = { items: { id: string | null; name: string; videoId?: string | null }[]; removed: string[] };

/** Tidies a submitted list, or says what is wrong with it. */
function readList(input: ListInput, max: number, one: string) {
  const items = (Array.isArray(input?.items) ? input.items : []).map((i) => ({
    id: isId(i.id) ? i.id : null,
    name: clean(i.name),
    video_id: isId(i.videoId) ? i.videoId : null,
  }));
  const removed = (Array.isArray(input?.removed) ? input.removed : []).filter(isId);
  const seen = new Set<string>();
  for (const { name } of items) {
    if (!name) return { error: `Give every ${one} a name, or remove it.` };
    if (name.length > max) return { error: `"${name}" is too long. Keep it under ${max} characters.` };
    if (seen.has(name.toLowerCase())) return { error: `"${name}" is in the list twice.` };
    seen.add(name.toLowerCase());
  }
  return { items, removed };
}

export async function saveFilters(input: ListInput): Promise<Result> {
  const me = await getAdmin();
  if (!me) return SIGNED_OUT;
  const list = readList(input, 30, "filter");
  if ("error" in list) return failed(list.error!);
  if (list.items.some((f) => f.name.toLowerCase() === "all")) return failed('"All" is always there. Choose another name.');
  const { error } = await me.db.rpc("save_filters", list);
  return error ? NOT_SAVED : live("Saved. Live now.");
}

export async function saveClients(input: ListInput): Promise<Result> {
  const me = await getAdmin();
  if (!me) return SIGNED_OUT;
  const list = readList(input, 80, "client");
  if ("error" in list) return failed(list.error!);
  const { error } = await me.db.rpc("save_clients", list);
  return error ? NOT_SAVED : live("Saved. Live now.");
}

// ---------------------------------------------------------------- text and photo

export async function saveText(section: TextSection, values: Record<string, string>): Promise<Result> {
  const me = await getAdmin();
  if (!me) return SIGNED_OUT;
  if (!Object.hasOwn(TEXT_FIELDS, section)) return NOT_SAVED;
  // Only this section's own columns are ever written.
  const row: Record<string, string> = {};
  const fields: Record<string, string> = {};
  for (const field of TEXT_FIELDS[section]) {
    const checked = checkText(field, String(values?.[field.key] ?? ""));
    if ("error" in checked) fields[field.key] = checked.error;
    else row[field.key] = checked.value;
  }
  if (Object.keys(fields).length) return failed("Check the marked lines.", fields);
  const { data, error } = await me.db.from("site_content").update(row).eq("id", true).select("id");
  return error || !data?.length ? NOT_SAVED : live("Saved. Live now.");
}

/** Saves a new About photo (the browser sends a shrunk JPEG), or goes back to the supplied one with null. */
export async function savePhoto(form: FormData | null): Promise<Result> {
  const me = await getAdmin();
  if (!me) return SIGNED_OUT;
  const { db } = me;
  const { data: before } = await db.from("site_content").select("photo_path").single();

  let row: Record<string, unknown> = { photo_path: null, photo_width: null, photo_height: null };
  if (form) {
    const file = form.get("photo");
    const width = Number(form.get("width"));
    const height = Number(form.get("height"));
    const sane = (n: number) => Number.isInteger(n) && n > 0 && n <= 4000;
    if (!(file instanceof File) || file.size > 3_000_000 || !sane(width) || !sane(height)) return failed("That picture can't be used. Try a JPG or PNG.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return failed("That picture can't be used. Try a JPG or PNG.");
    const photo_path = `about/${crypto.randomUUID()}.jpg`;
    const { error } = await db.storage
      .from("site")
      .upload(photo_path, bytes, { contentType: "image/jpeg", cacheControl: "31536000" });
    if (error) return failed("The photo didn't upload. Try again.");
    row = { photo_path, photo_width: width, photo_height: height };
  }

  const { data, error } = await db.from("site_content").update(row).eq("id", true).select("id");
  if (error || !data?.length) {
    if (row.photo_path) await db.storage.from("site").remove([row.photo_path as string]);
    return NOT_SAVED;
  }
  if (before?.photo_path) await db.storage.from("site").remove([before.photo_path]);
  return live(form ? "Photo saved. Live now." : "Back to the original photo. Live now.");
}
