import { ImageResponse } from "next/og";
import { IconArt } from "@/lib/pwa/icon-art";

/** PNG icons for the web app manifest, rendered once at build time. */
const ICONS = {
  "192": { size: 192, padding: 0.18 },
  "512": { size: 512, padding: 0.18 },
  "maskable-512": { size: 512, padding: 0.28 },
} as const;

type IconId = keyof typeof ICONS;

export const generateStaticParams = () => Object.keys(ICONS).map((size) => ({ size }));

export async function GET(_request: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  if (!(size in ICONS)) return new Response("Not found", { status: 404 });
  const icon = ICONS[size as IconId];
  return new ImageResponse(<IconArt size={icon.size} padding={icon.padding} />, {
    width: icon.size,
    height: icon.size,
  });
}
