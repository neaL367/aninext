import { ImageResponse } from "next/og";

import { BrandMark } from "@/components/brand-mark";

/**
 * Install icons for the web manifest.
 *
 * The manifest used to advertise only the 32px favicon, which browsers refuse
 * for installation (192 and 512 are the required sizes). Generating them here
 * keeps the brand art in one place instead of committing three PNGs.
 */
const SIZES = new Set([192, 512]);

export function generateStaticParams() {
  return [...SIZES].map((size) => ({ size: String(size) }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string }> },
): Promise<Response> {
  const { size: raw } = await params;
  const size = Number(raw);
  if (!SIZES.has(size)) return new Response("Not found", { status: 404 });

  // Maskable icons can be cropped to a circle, so the glyph keeps a wide margin.
  return new ImageResponse(<BrandMark size={size} padded />, { width: size, height: size });
}
