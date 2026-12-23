import type { CSSProperties } from "react";

/**
 * Oversized headline, one word per line, whose letters rise from behind a mask
 * (CSS only, so it never waits for JavaScript). Screen readers get the plain
 * sentence; the split letters are hidden from them.
 */
export function LetterHeadline({ text, className = "" }: { text: string; className?: string }) {
  let i = 0;
  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      {text.split(" ").map((word, w) => (
        <span key={w} aria-hidden="true" className="hero-word" data-tail={/[gjpqyQ]/.test(word) || undefined}>
          {Array.from(word).map((ch, c) => (
            <span key={c} className="letter" style={{ "--i": i++ } as CSSProperties}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
