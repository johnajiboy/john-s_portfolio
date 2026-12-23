import Image from "next/image";
import logo from "../../public/brand/jhn-logo.webp";

/**
 * The supplied logo, unedited. CSS crops the view to the shield emblem and
 * the "screen" blend drops the file's black background.
 */
export function Logo({ size = 40 }: { size?: number }) {
  const scale = size / 0.28; // emblem fills ~28% of the file
  return (
    <span className="relative block shrink-0 overflow-hidden" style={{ width: size, height: size }}>
      <Image
        src={logo}
        alt=""
        width={Math.round(scale)}
        height={Math.round(scale)}
        priority
        unoptimized
        className="absolute max-w-none mix-blend-screen"
        style={{ left: size / 2 - 0.49 * scale, top: size / 2 - 0.46 * scale }}
      />
    </span>
  );
}
