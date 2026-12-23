import { Fragment } from "react";

/**
 * Splits text so its letters can rise from behind a mask (animated by whoever
 * uses it, through .mask-letter). Hidden from screen readers: pair it with the
 * plain text.
 */
export function Letters({ text }: { text: string }) {
  return (
    <span aria-hidden="true">
      {text.split(" ").map((word, w) => (
        <Fragment key={w}>
          {w > 0 && " "}
          <span className="mask">
            {Array.from(word).map((ch, c) => (
              <span key={c} className="mask-letter">
                {ch}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
