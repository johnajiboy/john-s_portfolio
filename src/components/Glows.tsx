import type { CSSProperties } from "react";

const GLOWS = [
  { color: "169 227 232", alpha: 0.46, size: "62vmax", top: "-18vmax", left: "-14vmax", d: "24s", x: "10vw", y: "8vh" },
  { color: "255 233 198", alpha: 0.4, size: "56vmax", top: "18vh", left: "58vw", d: "30s", x: "-12vw", y: "10vh" },
  { color: "181 211 240", alpha: 0.22, size: "50vmax", top: "62vh", left: "-10vw", d: "28s", x: "14vw", y: "-8vh" },
  { color: "191 238 212", alpha: 0.2, size: "44vmax", top: "70vh", left: "62vw", d: "34s", x: "-8vw", y: "-12vh" },
];

/** Soft coloured light behind the whole page. Paused by "Pause motion". */
export function Glows() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {GLOWS.map((g) => (
        <span
          key={g.color}
          className="glow"
          style={
            {
              width: g.size,
              height: g.size,
              top: g.top,
              left: g.left,
              background: `radial-gradient(closest-side, rgb(${g.color} / ${g.alpha}), rgb(${g.color} / 0))`,
              "--d": g.d,
              "--x": g.x,
              "--y": g.y,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
