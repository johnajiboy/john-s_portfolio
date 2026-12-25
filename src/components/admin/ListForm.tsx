"use client";

import { useRef, useState, useTransition } from "react";
import type { Result } from "@/lib/admin";
import { useNotice } from "./Notice";
import { Sortable } from "./Sortable";
import { useUnsaved } from "./useUnsaved";

export type ListItem = { id: string | null; name: string; videoId?: string | null; used?: number };
type Entry = ListItem & { key: string };
type Props = {
  items: ListItem[];
  save: (input: { items: ListItem[]; removed: string[] }) => Promise<Result>;
  one: string; // "filter" or "client"
  /** Client names can each open a video. */
  videos?: { id: string; title: string; draft: boolean }[];
};

/** Edits a short list in one go: rename, add, remove and reorder, then Save. */
export function ListForm({ items, save, one, videos }: Props) {
  const notice = useNotice();
  const [busy, start] = useTransition();
  const next = useRef(0);
  const toEntries = (list: ListItem[]): Entry[] => list.map((i) => ({ ...i, key: i.id ?? `new-${next.current++}` }));
  const [list, setList] = useState<Entry[]>(() => items.map((i) => ({ ...i, key: i.id! })));
  const [removed, setRemoved] = useState<Entry[]>([]);
  const [error, setError] = useState("");
  const ul = useRef<HTMLDivElement>(null);

  const [seen, setSeen] = useState(items);
  const same = (a: ListItem[], b: ListItem[]) => {
    const plain = (l: ListItem[]) => JSON.stringify(l.map((i) => [i.name.replace(/\s+/g, " ").trim(), i.videoId ?? null]));
    return plain(a) === plain(b);
  };
  const changed = removed.length > 0 || !same(list, seen);
  useUnsaved(changed);
  // Take the server's copy after a save (new rows now have their own ids), but
  // never over edits that are still waiting to be saved.
  if (seen !== items) {
    setSeen(items);
    if (!changed || same(list, items)) setList(items.map((i) => ({ ...i, key: i.id! })));
  }

  const edit = (key: string, change: Partial<ListItem>) => {
    setError("");
    setList((l) => l.map((i) => (i.key === key ? { ...i, ...change } : i)));
  };
  const add = () => {
    setList((l) => [...l, ...toEntries([{ id: null, name: "", videoId: null }])]);
    requestAnimationFrame(() => ul.current?.querySelector<HTMLInputElement>("li:last-child input")?.focus());
  };
  const remove = (entry: Entry) => {
    setError("");
    setList((l) => l.filter((i) => i.key !== entry.key));
    if (entry.id) setRemoved((r) => [...r, entry]);
  };
  const undo = () => {
    setList(seen.map((i) => ({ ...i, key: i.id! })));
    setRemoved([]);
    setError("");
  };

  const submit = () =>
    start(async () => {
      const result = await save({
        items: list.map(({ id, name, videoId }) => ({ id, name, videoId })),
        removed: removed.map((r) => r.id!),
      }).catch(() => null);
      if (!result?.ok) return setError(result?.error ?? "Couldn't save. Check your connection and try again.");
      setRemoved([]);
      setError("");
      notice(result.message!);
    });

  const losing = removed.filter((r) => r.used);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      {!videos && <FilterPreview names={list.map((i) => i.name.trim()).filter(Boolean)} />}
      <fieldset disabled={busy}>
        <div ref={ul}>
          <Sortable label={`Every ${one}`} items={list} onChange={setList}>
            {(item, handle) => (
              <div className="ad-list-row" data-video={videos ? true : undefined}>
                {handle}
                <input
                  aria-label={`Name of ${one}`}
                  value={item.name}
                  onChange={(e) => edit(item.key, { name: e.target.value })}
                  autoComplete="off"
                  className="ad-list-input"
                />
                {videos ? (
                  <select
                    aria-label={`Video for ${item.name || one}`}
                    value={item.videoId ?? ""}
                    onChange={(e) => edit(item.key, { videoId: e.target.value || null })}
                    className="ad-select"
                  >
                    <option value="">No video</option>
                    {videos.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.title}
                        {v.draft ? " (draft)" : ""}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="ad-hint">{item.used === undefined ? "New" : item.used === 1 ? "1 video" : `${item.used} videos`}</span>
                )}
                <button type="button" onClick={() => remove(item)} aria-label={`Remove ${item.name || one}`} className="ad-remove">
                  <svg aria-hidden="true" viewBox="0 0 16 16">
                    <path d="m4 4 8 8M12 4l-8 8" />
                  </svg>
                </button>
              </div>
            )}
          </Sortable>
        </div>

        <button type="button" onClick={add} className="ad-add">
          Add a {one}
        </button>
      </fieldset>

      {losing.length > 0 && (
        <p className="ad-hint mt-6">
          Saving removes {losing.map((r) => `${r.name} (${r.used === 1 ? "1 video" : `${r.used} videos`})`).join(", ")}. Those
          videos stay on the site, under All only.
        </p>
      )}
      <SaveBar changed={changed} busy={busy} error={error} onUndo={undo} />
    </form>
  );
}

/** The buttons as visitors will see them, changing while you type and drag. */
function FilterPreview({ names }: { names: string[] }) {
  return (
    <div aria-hidden="true" className="seg ad-sample">
      <div className="seg-track">
        {["All", ...names].map((n, i) => (
          <span key={`${n}-${i}`} className={`seg-item${i ? "" : " ad-sample-on"}`}>
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Slides up from the bottom of the form as soon as something is unsaved, and away again once it is saved. */
export function SaveBar({ changed, busy, error, onUndo }: { changed: boolean; busy: boolean; error?: string; onUndo: () => void }) {
  return (
    <div className="ad-dock">
      <div inert={!changed} data-open={changed || undefined} className="ad-dock-bar">
        <p className={error ? "ad-form-error" : ""} role={error ? "alert" : undefined}>
          {error || "Not saved yet"}
        </p>
        <button type="button" disabled={busy} onClick={onUndo} className="ad-quiet">
          Undo
        </button>
        <button type="submit" disabled={!changed || busy} className="btn btn-primary min-h-12">
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}
