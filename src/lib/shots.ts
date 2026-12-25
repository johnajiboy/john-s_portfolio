/**
 * Pictures from inside each video. YouTube keeps the cover and three frames,
 * taken a quarter, half and three quarters of the way through, so the site can
 * move through John's real footage without loading any video.
 */

/** 0 is the cover; 1, 2 and 3 are frames from inside the video, in order. */
export type Shot = { id: string; frame: 0 | 1 | 2 | 3 };

/** Large for a stage, medium for a card, small for a clip on the timeline. */
export type ShotSize = "large" | "medium" | "small";

/** The cover, then two frames that rarely repeat it (YouTube often picks the middle one as the cover). */
export const shotsOf = (id: string): Shot[] => [
  { id, frame: 0 },
  { id, frame: 1 },
  { id, frame: 3 },
];

/** Every frame from inside the video, in the order it plays. */
export const framesOf = (id: string): Shot[] => [
  { id, frame: 1 },
  { id, frame: 2 },
  { id, frame: 3 },
];

/** Films that are not 16:9 sit inside black bars. These settings hide the bars, frame by frame. */
type Fit = { use?: Shot["frame"]; transform?: string; square?: boolean };
const KART = { transform: "translateY(-19%) scale(1.95)" };
const FITS: Record<string, Partial<Record<Shot["frame"], Fit>>> = {
  // Teesside Karting is square. Its first frame is caught halfway through a zoom, so the third stands in.
  eaeRZyb3w98: { 0: KART, 1: { use: 3, square: true }, 2: KART, 3: { square: true } },
  // META x AEP: the cover and the first frame have a black border.
  RiQ3UHXzP4I: { 0: { use: 2 }, 1: { transform: "translateX(-2%) scale(1.19)" } },
  // Holy Ghost is wider than 16:9.
  h8iN2_9t64M: { 0: { transform: "scale(1.14)" }, 1: { transform: "scale(1.14)" }, 2: { transform: "scale(1.14)" }, 3: { transform: "scale(1.14)" } },
};
export const fitOf = (shot: Shot): Fit => FITS[shot.id]?.[shot.frame] ?? {};

/** File names to try, best first. The last one always exists. */
export function filesFor(shot: Shot, size: ShotSize) {
  const frame = fitOf(shot).use ?? shot.frame;
  if (frame === 0) return size === "small" ? ["mqdefault"] : ["maxresdefault", "maxres2", "sddefault", "hqdefault"];
  if (size === "small") return [`mq${frame}`];
  if (size === "medium") return [`sd${frame}`, `hq${frame}`];
  return [`maxres${frame}`, `sd${frame}`, `hq${frame}`];
}

export const shotUrl = (id: string, file: string) => `https://i.ytimg.com/vi/${id}/${file}.jpg`;
