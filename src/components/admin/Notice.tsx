"use client";

import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";

type Note = { text: string; bad: boolean; at: number };
const Context = createContext<(text: string, bad?: boolean) => void>(() => {});

/** Says what just happened ("Published. Live now.") in one line at the top of the screen. */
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
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" />
              <path d={note.bad ? "M12 7v6M12 16.500v.01" : "m7.500 12.500 3 3 6-6.500"} />
            </svg>
            {note.text}
          </p>
        )}
      </div>
    </Context>
  );
}
