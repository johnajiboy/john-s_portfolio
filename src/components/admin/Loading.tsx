import { Suspense, type ReactNode } from "react";

/** Each admin page loads inside this, so a tap on the menu always answers at once. Says nothing about the page. */
export function Loading({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="ad-wait">
          <p className="sr-only">Loading…</p>
          <span />
          <span />
          <span />
          <span />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
