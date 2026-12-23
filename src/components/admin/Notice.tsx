"use client";

import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";

type Note = { text: string; bad: boolean; at: number };
const Context = createContext<(text: string, bad?: boolean) => void>(() => {});

/** Says what just happened ("Published. Live now.") in one line at the bottom of the screen. */
export const useNotice = () => use(Context);

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [note, setNote] = useState<Note | null>(null);
  const show = useCallback((text: string, bad = false) => setNote({ text, bad, at: Date.now() }), []);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), note.bad ? 9000 : 4000);
    return () => clearTimeout(t);
  }, [note]);

  return (
    <Context value={show}>
      {children}
      <div role="status" className="ad-notice-area">
        {note && (
          <p key={note.at} className="ad-notice" data-bad={note.bad || undefined}>
            {note.text}
          </p>
        )}
      </div>
    </Context>
  );
}
