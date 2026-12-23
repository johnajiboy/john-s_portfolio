"use client";

import { useEffect } from "react";

/** Warns before the tab is closed or reloaded with unsaved changes. */
export function useUnsaved(changed: boolean) {
  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);
}
