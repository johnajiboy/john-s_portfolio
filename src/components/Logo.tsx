import Image from "next/image";
import logo from "../../public/brand/jhn-logo.webp";

/** Supplied logo, shown unaltered. */
export function Logo({ size = 44 }: { size?: number }) {
  return <Image src={logo} alt="" width={size} height={size} priority unoptimized className="block" />;
}
