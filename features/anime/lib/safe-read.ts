import { sourceErrorInfo, type SourceErrorInfo } from "@/components/ui/source-error";

export type SafeRead<T> = { data: T } | { error: SourceErrorInfo };

/**
 * Converts a data-source failure into a value the RSC tree can render.
 *
 * Rendering the typed panel server-side is what keeps the rate-limit / outage /
 * network states distinct in production — an error thrown from a Server
 * Component arrives at `catchError` stripped to a generic message and a
 * `digest`, so the boundary can only ever show one fallback.
 *
 * Everything that is not an AniList failure (`notFound()`, `redirect()`, a
 * genuine bug) still propagates: those are control flow, not a degraded read.
 */
export async function safeRead<T>(read: () => Promise<T>): Promise<SafeRead<T>> {
  try {
    return { data: await read() };
  } catch (error) {
    const info = sourceErrorInfo(error);
    if (info) return { error: info };
    throw error;
  }
}
