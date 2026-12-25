// The eagle, redrawn as shapes. Same drawing as public/brand/eagle.svg.
const RIM = "M410 23C536 23 662 3 788 1C807 0 819 17 819 35C819 188 778 397 721 544C662 693 557 824 410 896C263 824 158 693 99 544C42 397 1 188 1 35C1 17 13 0 32 1C158 3 284 23 410 23Z";
const EAGLE =
  "M410 33C517 33 633 14 788 11C801 10 810 22 810 35C810 205 759 419 712 540C648 702 543 817 410 885C277 817 172 702 108 540C61 419 11 205 11 35C11 22 19 10 32 11C187 14 303 33 410 33ZM51 302Q99 270 150 242L126 224C199 189 280 172 362 171C418 171 483 183 526 221L547 223Q505 250 469 251L476 238Q489 231 504 227Q437 218 370 203Q327 220 278 230Q306 236 338 238C296 260 246 245 204 266C257 260 294 281 343 284L350 250Q357 275 381 284Q349 307 313 322C389 332 511 266 582 267C633 268 663 291 669 340Q636 263 552 295Q584 300 604 312Q508 330 418 376L418 357Q290 400 245 516Q308 463 377 429L367 473Q435 425 506 393Q449 463 415 543L450 532Q397 635 357 742Q334 646 360 536Q293 614 251 710L251 602Q218 645 207 699C187 672 169 643 153 613Q204 422 363 344Q193 376 105 504C100 488 94 471 89 454L141 403L101 406Q148 334 249 286Q151 297 64 363C59 343 55 323 51 302ZM37 222C117 175 227 145 322 145C396 145 467 159 530 193C566 193 596 191 632 193C687 196 732 220 732 281C732 334 694 389 658 425Q646 382 629 352Q459 491 515 721L474 707L478 833C580 760 656 654 702 537C759 393 799 184 800 35C799 28 796 20 788 20C662 23 535 43 410 43C285 43 158 23 32 20C24 20 21 28 20 35C21 91 26 156 37 222ZM380 230Q372 257 411 268Q389 253 388 231Z";
// The head alone, simplified. Same drawing as app/icon.svg.
const TILE = "M3 0h10q3 0 3 3v10q0 3-3 3H3q-3 0-3-3V3q0-3 3-3z";
const HEAD =
  "M0 4Q5 .3 10 2h1.700Q15 2 15 5.500 15 8.500 12.200 12 12.300 9 10.600 8 8 7.900 3.800 9.200L5.800 7.400 2.800 6.800Q6 5.500 9 5.300 5 2.700 0 6.200zM11 10.800Q9 12.300 9 16H3.700L6.300 12.300 0 14.500V12Q4.500 9.200 11 10.800z";

type Props = {
  /** "eagle" is the full shield; "icon" is the head alone, for 24px and under. */
  variant?: "eagle" | "icon";
  /** "colour" works on any background; "black" and "white" are one flat colour with see-through gaps. */
  theme?: "colour" | "black" | "white";
  /** Height in pixels. The width follows, so it can never be stretched. */
  size?: number;
  /** Read out by screen readers. Leave out inside a link or button that already has a name. */
  label?: string;
};

/** The logo, everywhere on the site and in the admin. public/brand holds the files, BRAND.md says which to use. */
export function Logo({ variant = "eagle", theme = "colour", size = 40, label }: Props) {
  const [w, h] = variant === "icon" ? [16, 16] : [820, 897];
  const [back, front] = variant === "icon" ? [TILE, HEAD] : [RIM, EAGLE];
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={Math.round((size * w) / h)}
      height={size}
      className="block shrink-0"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {theme === "colour" && <path fill="#fff" d={back} />}
      <path fill={theme === "white" ? "#fff" : "#000"} fillRule="evenodd" d={theme === "white" ? back + front : front} />
    </svg>
  );
}
