"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { checkVideo, deleteVideo, saveVideo, type VideoInput } from "@/app/admin/actions";
import { youtubeId, youtubeUrl } from "@/lib/youtube";
import { Shot } from "../Shot";
import { useNotice } from "./Notice";
import { Row } from "./Row";
import { useUnsaved } from "./useUnsaved";

type Filter = { id: string; name: string };
type Draft = Omit<VideoInput, "id" | "publish">;
type Props = {
  video: (Draft & { id: string; published: boolean }) | null;
  /** A link pasted on the Videos page. */
  pasted?: string;
  filters: Filter[];
  types: string[];
};

const EMPTY: Draft = { link: "", title: "", type: "", filterId: null, featured: false };

/** Add or edit a video: paste a link, check the preview, fill in the details, then save a draft or publish. */
export function VideoForm({ video, pasted = "", filters, types }: Props) {
  const router = useRouter();
  const notice = useNotice();
  const start: Draft = video ?? EMPTY;
  const [draft, setDraft] = useState<Draft>(video ? start : { ...EMPTY, link: pasted });
  const [saved, setSaved] = useState<Draft>(start);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [checking, setChecking] = useState(!!pasted);
  const [playing, setPlaying] = useState(false);
  const [found, setFound] = useState(video ? youtubeId(video.link) : null);
  const [busy, startSaving] = useTransition();
  const [pressed, setPressed] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const suggested = useRef(""); // the title YouTube gave, replaced if the link changes
  const latest = useRef("");

  const keys = Object.keys(EMPTY) as (keyof Draft)[];
  const changed = keys.some((k) => draft[k] !== saved[k]);
  useUnsaved(changed);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key === "filterId" || key === "featured" ? "filter" : key]: "" }));
  };

  const check = async (link: string, id: string) => {
    latest.current = id;
    const answer = await checkVideo(link).catch(() => ({ error: "Couldn't check the link. Check your connection." }));
    if (latest.current !== id) return; // a newer link has been pasted since
    setChecking(false);
    if ("error" in answer) {
      setFound(null);
      setErrors((e) => ({ ...e, link: answer.error }));
      return;
    }
    setFound(id);
    const before = suggested.current;
    suggested.current = answer.title;
    setDraft((d) => (!d.title.trim() || d.title === before ? { ...d, title: answer.title } : d));
    setErrors((e) => ({ ...e, title: "" }));
  };

  // A link that came with the page is looked up once.
  const looked = useRef(false);
  useEffect(() => {
    const id = youtubeId(pasted);
    if (!id || looked.current) return;
    looked.current = true;
    void check(pasted, id);
  });

  const onLink = async (link: string) => {
    set("link", link);
    const id = youtubeId(link);
    latest.current = id ?? "";
    if (!id) {
      setFound(null);
      setChecking(false);
      if (link.trim()) setErrors((e) => ({ ...e, link: "That isn't a YouTube video link." }));
      return;
    }
    if (id === found) return;
    setChecking(true);
    setPlaying(false);
    await check(link, id);
  };

  const save = (publish: boolean, button: string) => {
    setPressed(button);
    startSaving(async () => {
      const result = await saveVideo({ ...draft, id: video?.id ?? null, publish }).catch(() => null);
      if (!result?.ok) {
        const problems = result?.fields ?? {};
        setErrors(problems);
        // Shown beside the lines that need fixing; anything else is said at the bottom.
        const first = ["link", "title", "type", "filter"].find((k) => problems[k]);
        if (first) document.getElementById(`video-${first}`)?.focus();
        else notice(result?.error ?? "Couldn't save. Check your connection and try again.", true);
        return;
      }
      setErrors({});
      setSaved(video ? draft : EMPTY);
      if (!video) {
        // This page stays in memory, so clear it for the next video.
        setDraft(EMPTY);
        setFound(null);
        setPlaying(false);
      }
      notice(result.message!);
      router.push(`/admin?show=${!publish ? "drafts" : draft.featured ? "selected" : "more"}`);
    });
  };

  const remove = () => {
    setPressed("delete");
    startSaving(async () => {
      const result = await deleteVideo(video!.id).catch(() => null);
      dialog.current?.close();
      if (!result?.ok) return notice(result?.error ?? "Couldn't delete. Check your connection and try again.", true);
      setSaved(draft);
      notice(result.message!);
      router.push("/admin");
    });
  };

  const text = (key: "title" | "type", label: string, hint?: string) => (
    <Row label={label} htmlFor={`video-${key}`} hint={hint} error={errors[key]} errorId={`video-${key}-error`}>
      <input
        id={`video-${key}`}
        value={draft[key]}
        onChange={(e) => set(key, e.target.value)}
        aria-invalid={!!errors[key] || undefined}
        aria-describedby={errors[key] ? `video-${key}-error` : undefined}
        list={key === "type" ? "video-types" : undefined}
        autoComplete="off"
        className="cf-input"
      />
    </Row>
  );

  const button = (label: string, publish: boolean, main: boolean) => (
    <button type="button" disabled={busy || checking} onClick={() => save(publish, label)} className={`btn min-h-12 ${main ? "btn-primary" : "btn-ghost"}`}>
      {busy && pressed === label ? "Saving…" : label}
    </button>
  );

  return (
    <div className="ad-split">
      <div className="ad-preview">
        <div className="ad-screen">
          {found && playing ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${found}?autoplay=1&playsinline=1&rel=0`}
              title={draft.title || "Preview"}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 size-full"
            />
          ) : found ? (
            <button type="button" onClick={() => setPlaying(true)} aria-label="Play the preview" className="group absolute inset-0">
              <Shot key={found} shot={{ id: found, frame: 0 }} />
              <span aria-hidden="true" className="play-dot absolute right-4 bottom-4 size-14">
                <svg viewBox="0 0 10 10">
                  <path d="M2 1l7 4-7 4z" />
                </svg>
              </span>
            </button>
          ) : (
            <p className="ad-screen-note">{checking ? "Checking with YouTube…" : "The video shows here once you paste its link."}</p>
          )}
        </div>
        {/* The words under the picture, as visitors will read them. */}
        <div aria-hidden="true" className="ad-card">
          <p className={draft.featured ? "sw-name" : "me-name"}>{draft.title.trim() || "Title"}</p>
          <p className="text-muted">{draft.type.trim() || "Type"}</p>
        </div>
        {found && (
          <p className="ad-hint mt-4">
            Play it once to be sure it works.{" "}
            <a href={youtubeUrl(found)} target="_blank" rel="noreferrer" className="ad-link">
              Open on YouTube
            </a>
          </p>
        )}
      </div>

      <form noValidate onSubmit={(e) => e.preventDefault()}>
        <Row label="YouTube link" htmlFor="video-link" hint={checking ? "Checking…" : undefined} error={errors.link} errorId="video-link-error">
          <input
            id="video-link"
            type="url"
            inputMode="url"
            value={draft.link}
            onChange={(e) => onLink(e.target.value)}
            aria-invalid={!!errors.link || undefined}
            aria-describedby={errors.link ? "video-link-error" : undefined}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="cf-input"
          />
        </Row>
        {text("title", "Title")}
        {text("type", "Type", "Like Advert or Short film")}
        <datalist id="video-types">
          {types.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>

        <Row label="Shows in">
          <Pills
            name="featured"
            legend="Shows in"
            value={draft.featured ? "selected" : "more"}
            options={[
              { value: "more", label: "More edits" },
              { value: "selected", label: "Selected work" },
            ]}
            onChange={(v) => set("featured", v === "selected")}
          />
        </Row>
        <Row label="Filter" hint={draft.featured ? "Optional in Selected work" : undefined} error={errors.filter}>
          <Pills
            name="filter"
            id="video-filter"
            legend="Filter"
            invalid={!!errors.filter}
            value={draft.filterId}
            options={filters.map((f) => ({ value: f.id, label: f.name }))}
            onChange={(v) => set("filterId", v)}
          />
        </Row>

        <div className="ad-dock">
          <div data-open className="ad-dock-bar">
            {video?.published ? (
              <>
                {button("Save changes", true, true)}
                {button("Unpublish", false, false)}
              </>
            ) : (
              <>
                {button("Publish", true, true)}
                {button(video ? "Save draft" : "Save as draft", false, false)}
              </>
            )}
          </div>
        </div>
        {video ? (
          <button type="button" disabled={busy} onClick={() => dialog.current?.showModal()} className="ad-danger mt-4">
            Delete this video
          </button>
        ) : (
          <Link href="/admin" className="ad-quiet mt-4">
            Cancel
          </Link>
        )}
      </form>

      {video && (
        <dialog ref={dialog} aria-labelledby="delete-title" className="ad-dialog">
          <h2 id="delete-title" className="ad-h2">
            Delete {saved.title}?
          </h2>
          <p className="mt-3 text-muted">
            It comes off the site straight away and can&apos;t be brought back here. The video itself stays on YouTube.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" disabled={busy} onClick={remove} className="btn ad-btn-danger min-h-12">
              {busy && pressed === "delete" ? "Deleting…" : "Delete video"}
            </button>
            <button type="button" autoFocus onClick={() => dialog.current?.close()} className="btn btn-ghost min-h-12">
              Keep it
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}

type PillsProps = {
  name: string;
  id?: string;
  legend: string;
  value: string | null;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  invalid?: boolean;
};

function Pills({ name, id, legend, value, options, onChange, invalid }: PillsProps) {
  return (
    <fieldset id={id} tabIndex={-1} aria-invalid={invalid || undefined} className="ad-pills">
      <legend className="sr-only">{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className="cf-choice">
          <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}
