import type { CSSProperties } from "react";

/**
 * Headline whose letters rise in one by one (CSS only). Screen readers get
 * the plain sentence; the split letters are hidden from them.
 */
export function LetterHeadline({ text, className = "" }: { text: string; className?: string }) {
  let i = 0;
  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, w) => (
          <span key={w} className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch, c) => (
              <span key={c} className="letter" style={{ "--i": i++ } as CSSProperties}>
                {ch}
              </span>
            ))}
            {" "}
          </span>
        ))}
      </span>
    </h1>
  );
}
