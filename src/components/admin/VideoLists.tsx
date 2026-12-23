"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { orderVideos } from "@/app/admin/actions";
import { YouTubeThumb } from "../VideoPlayer";
import { useNotice } from "./Notice";
import { Sortable } from "./Sortable";

export type VideoRow = { id: string; youtubeId: string; title: string; type: string; filter: string };

type Props = { title: string; note: string; empty: string; rows: VideoRow[]; sortable?: boolean };

/** One group of videos in the order the site shows them. A new order saves itself. */
export function VideoGroup({ title, note, empty, rows, sortable = false }: Props) {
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

  const id = `group-${title.toLowerCase().replaceAll(" ", "-")}`;
  return (
    <section aria-labelledby={id} className="ad-group">
      <div className="ad-group-side">
        <h2 id={id} className="ad-h2">
          {title} <span className="ad-count">{rows.length}</span>
        </h2>
        <p className="ad-hint">{note}</p>
      </div>
      {!rows.length ? (
        <p className="ad-empty">{empty}</p>
      ) : sortable ? (
        <Sortable label={title} items={items} onChange={setItems} onMoved={onMoved}>
          {(v, handle) => <VideoLine video={v} handle={rows.length > 1 ? handle : null} />}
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

function VideoLine({ video: v, handle = null }: { video: VideoRow; handle?: React.ReactNode }) {
  return (
    <>
      <Link href={`/admin/videos/${v.id}`} draggable={false} className="ad-video">
        <span className="ad-thumb">
          <YouTubeThumb key={v.youtubeId} id={v.youtubeId} sizes="160px" />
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
