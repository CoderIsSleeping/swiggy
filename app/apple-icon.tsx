import { ImageResponse } from "next/og";
import { IconArt } from "@/lib/pwa/icon-art";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iPhone and iPad. */
export default function AppleIcon() {
  return new ImageResponse(<IconArt size={180} />, size);
}
