"use client";

import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { orderVideos } from "@/app/admin/actions";
import { youtubeId } from "@/lib/youtube";
import { Shot } from "../Shot";
import { useNotice } from "./Notice";
import { Sortable } from "./Sortable";

export type VideoRow = { id: string; youtubeId: string; title: string; type: string; filter: string };

const GROUPS = [
  { key: "selected", title: "Selected work", note: "Plays in the opening, then has its own section. Drag to change the order.", empty: "Nothing here yet." },
  { key: "more", title: "More edits", note: "The grid under Selected work. The first one is shown large.", empty: "Nothing here yet." },
  { key: "drafts", title: "Drafts", note: "Only admins can see these.", empty: "No drafts." },
] as const;
type Key = (typeof GROUPS)[number]["key"];

/** The Videos page: paste a link to add one, then switch between the three groups. The group is kept in the address. */
export function VideoBoard(groups: Record<Key, VideoRow[]>) {
  const asked = useSearchParams().get("show");
  const group = GROUPS.find((g) => g.key === asked) ?? GROUPS[0];
  return (
    <>
      <AddVideo />
      <MotionConfig reducedMotion="user">
        <div role="group" aria-label="Videos to show" className="seg ad-switch">
          <div className="seg-track">
            {GROUPS.map((g) => (
              <button
                key={g.key}
                type="button"
                aria-pressed={g === group}
                onClick={() => window.history.replaceState(null, "", `/admin?show=${g.key}`)}
                className="seg-item"
              >
                {g === group && (
                  <motion.span layoutId="ad-group-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} className="seg-pill" />
                )}
                <span className="relative">{g.title}</span>
                <span className="seg-count">{groups[g.key].length}</span>
              </button>
            ))}
          </div>
        </div>
      </MotionConfig>
      <VideoGroup
        key={group.key}
        title={group.title}
        note={group.note}
        empty={group.empty}
        rows={groups[group.key]}
        sortable={group.key !== "drafts"}
      />
    </>
  );
}

/** Paste a link here and the next page opens with the video already found. */
function AddVideo() {
  const router = useRouter();
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const go = (text: string) => {
    if (!text.trim()) return router.push("/admin/videos/new");
    const id = youtubeId(text);
    if (!id) return setError("That isn't a YouTube video link.");
    setLink("");
    router.push(`/admin/videos/new?video=${id}`);
  };
  return (
    <form
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        go(link);
      }}
      className="ad-addbox"
    >
      <label htmlFor="new-link" className="sr-only">
        YouTube link of the new video
      </label>
      <input
        id="new-link"
        type="url"
        inputMode="url"
        placeholder="Paste a YouTube link"
        value={link}
        onChange={(e) => {
          setLink(e.target.value);
          setError("");
        }}
        onPaste={(e) => {
          const text = e.clipboardData.getData("text");
          if (youtubeId(text)) {
            e.preventDefault();
            go(text);
          }
        }}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? "new-link-error" : undefined}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className="ad-addbox-input"
      />
      <button type="submit" className="btn btn-primary min-h-12 px-6">
        Add a video
      </button>
      {error && (
        <p id="new-link-error" role="alert" className="ad-form-error ad-addbox-error">
          {error}
        </p>
      )}
    </form>
  );
}

type Props = { title: string; note: string; empty: string; rows: VideoRow[]; sortable?: boolean };

/** One group of videos in the order the site shows them. A new order saves itself. */
function VideoGroup({ title, note, empty, rows, sortable = false }: Props) {
  const notice = useNotice();
  const toItems = (list: VideoRow[]) => list.map((r) => ({ ...r, key: r.id, name: r.title }));
  const [items, setItems] = useState(() => toItems(rows));

  // New details from the server; the order on screen stays unless videos came or went.
  const [seen, setSeen] = useState(rows);
  if (seen !== rows) {
    setSeen(rows);
    const kept = items.flatMap((i) => rows.find((r) => r.id === i.id) ?? []);
    setItems(toItems(kept.length === rows.length ? kept : rows));
  }

  // Several quick moves are saved together.
  const waiting = useRef<{ timer: ReturnType<typeof setTimeout>; ids: string[] } | null>(null);
  const save = async (ids: string[]) => {
    waiting.current = null;
    const result = await orderVideos(ids).catch(() => null);
    if (result?.ok) return notice(result.message!);
    notice(result ? result.error : "Couldn't save the new order. Check your connection.", true);
  };
  const onMoved = (list: { id: string }[]) => {
    const ids = list.map((i) => i.id);
    if (waiting.current) clearTimeout(waiting.current.timer);
    waiting.current = { ids, timer: setTimeout(() => save(ids), 700) };
  };
  // Leaving the page straight after a move still saves it.
  useEffect(
    () => () => {
      if (!waiting.current) return;
      clearTimeout(waiting.current.timer);
      void orderVideos(waiting.current.ids);
      waiting.current = null;
    },
    [],
  );

  const label = `${title}: ${rows.length === 1 ? "1 video" : `${rows.length} videos`}`;
  return (
    <section aria-label={label} className="ad-board">
      <p className="ad-hint">{note}</p>
      {!rows.length ? (
        <p className="ad-empty">{empty}</p>
      ) : sortable ? (
        <Sortable label={title} items={items} onChange={setItems} onMoved={onMoved}>
          {(v, handle) => <VideoLine video={v} place={items.indexOf(v) + 1} handle={rows.length > 1 ? handle : null} />}
        </Sortable>
      ) : (
        <ul className="ad-list">
          {rows.map((v) => (
            <li key={v.id} className="ad-item">
              <VideoLine video={v} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function VideoLine({ video: v, place, handle = null }: { video: VideoRow; place?: number; handle?: React.ReactNode }) {
  return (
    <>
      <Link href={`/admin/videos/${v.id}`} draggable={false} className="ad-video">
        <span className="ad-place">
          {place && <span className="sr-only">Place </span>}
          {place}
        </span>
        <span className="ad-thumb">
          <Shot key={v.youtubeId} shot={{ id: v.youtubeId, frame: 0 }} size="small" />
        </span>
        <span className="min-w-0">
          <span className="ad-video-title">{v.title}</span>
          <span className="ad-video-type">{v.type}</span>
        </span>
        <span className="ad-video-filter">{v.filter}</span>
        <span aria-hidden="true" className="ad-video-edit">
          Edit
        </span>
      </Link>
      {handle}
    </>
  );
}
