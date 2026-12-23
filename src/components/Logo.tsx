import Image from "next/image";
import logo from "../../public/brand/jhn-logo.webp";

/**
 * The supplied logo file, unedited. CSS crops the view to the shield emblem
 * (about 28% of the file, centred at 49% / 46%) and masks it to the shield's
 * outline, so none of the file's black background shows.
 */
const SHIELD =
  "polygon(3% 0%, 98% 0%, 96% 32%, 89% 51%, 82% 71%, 72% 82%, 63% 91%, 49% 100%, 36% 91%, 27% 82%, 20% 71%, 13% 51%, 7% 32%)";

export function Logo({ size = 40 }: { size?: number }) {
  const scale = size / 0.28;
  return (
    <span
      className="relative block shrink-0 overflow-hidden"
      style={{ width: size, height: size, clipPath: SHIELD }}
    >
      <Image
        src={logo}
        alt=""
        width={Math.round(scale)}
        height={Math.round(scale)}
        priority
        unoptimized
        className="absolute max-w-none"
        style={{ left: size / 2 - 0.49 * scale, top: size / 2 - 0.46 * scale }}
      />
    </span>
  );
}
