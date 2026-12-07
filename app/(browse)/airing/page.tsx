import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { parseAiringOffset, parseAiringParams } from "@/features/anime/lib/airing";
import { todayInOffset } from "@/lib/date";

import type { Metadata, Route } from "next";

export const metadata: Metadata = {
  title: "Airing schedule",
  description: "See what anime is airing this week and plan your next watch.",
  alternates: { canonical: "/airing" },
  openGraph: {
    title: "Airing schedule",
    description: "See what anime is airing this week and plan your next watch.",
    type: "website",
  },
};

// Bare /airing holds no content — it always redirects to a clean day path
// with a real HTTP 307. Legacy `?day=` URLs land on their `/airing/[day]`
// equivalent; anything else lands on today. The visitor timezone is resolved
// from the `tz_offset` cookie (never the URL) so day URLs stay clean.
// Blocking (`instant = false`) is correct here: there is no shell worth
// streaming for a route that never renders.
export const instant = false;

export default async function AiringPage({ searchParams }: PageProps<"/airing">) {
  await connection();
  const sp = await searchParams;
  const cookieStore = await cookies();
  const cookieOffset = cookieStore.get("tz_offset")?.value;
  const { day } = parseAiringParams(sp);
  const target = day ?? todayInOffset(cookieOffset ? parseAiringOffset(cookieOffset) : undefined);
  redirect(`/airing/${target}` as Route);
}
