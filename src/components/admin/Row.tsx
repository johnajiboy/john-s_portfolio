import type { ReactNode } from "react";

type Props = { label: ReactNode; htmlFor?: string; hint?: ReactNode; error?: string; errorId?: string; children: ReactNode };

/** One ruled row: label on the left, answer on the right. An aqua line draws under the row in use. */
export function Row({ label, htmlFor, hint, error, errorId, children }: Props) {
  const Label = htmlFor ? "label" : "span";
  return (
    <div className="cf-row">
      <div className="cf-side">
        <Label htmlFor={htmlFor}>{label}</Label>
        {error ? (
          <span id={errorId} role="alert" className="cf-error ad-side-note">
            {error}
          </span>
        ) : (
          hint && <span className="ad-hint ad-side-note">{hint}</span>
        )}
      </div>
      {children}
      <span aria-hidden="true" className="cf-rule" />
    </div>
  );
}
