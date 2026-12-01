import { AniListError, type AniListErrorKind } from "@/lib/anilist-errors";

/**
 * A failure from the data source, in a shape a Server Component can *render*.
 *
 * Next forwards an error thrown in a Server Component to `error.tsx` /
 * `catchError` as a generic message carrying only a `digest` (see the
 * bundled docs, 03-file-conventions/error.md). The `AniListError` class and
 * the `kind` that picks the user-facing copy never reach the client, so a
 * boundary alone can only ever show "something went wrong". The only way to
 * keep rate-limited, outage and network states distinct in production is to
 * turn the failure into a value on the server and stream the panel with it.
 *
 * `safeRead` in `features/anime/lib/safe-read.ts` does that conversion.
 */
export interface SourceErrorInfo {
  kind: AniListErrorKind;
  message: string;
  retryAfterSeconds?: number;
}

export const KIND_COPY: Record<AniListErrorKind, { title: string; body: string }> = {
  rate_limited: {
    title: "Rate limited",
    body: "Too many requests. Retrying shortly.",
  },
  outage: {
    title: "Source unavailable",
    body: "AniList is down right now. Try again in a moment.",
  },
  circuit_open: {
    title: "Taking a pause",
    body: "AniList is cooling down after errors. Retrying shortly.",
  },
  graphql: {
    title: "Unexpected response",
    body: "The source returned something we could not read.",
  },
  network: {
    title: "Could not reach the source",
    body: "Check your connection and try again.",
  },
};

const KINDS = new Set<string>(["rate_limited", "outage", "graphql", "network", "circuit_open"]);

/**
 * Structural on purpose. `instanceof AniListError` is not reliable here: the
 * server bundle can carry more than one copy of `lib/anilist-errors` (the route
 * graph, the Server Action chunk, the "use cache" worker), and a class from a
 * second copy fails the check even though the object *is* an AniListError. That
 * silently degraded every panel to the generic fallback.
 */
export function sourceErrorInfo(error: unknown): SourceErrorInfo | null {
  if (typeof error !== "object" || error === null) return null;
  const candidate = error as Partial<AniListError>;
  if (candidate.name !== "AniListError") return null;
  if (typeof candidate.kind !== "string" || !KINDS.has(candidate.kind)) return null;
  return {
    kind: candidate.kind,
    message: typeof candidate.message === "string" ? candidate.message : "AniList request failed",
    retryAfterSeconds: candidate.retryAfterSeconds,
  };
}

export function SourceErrorPanel({ info }: { info: SourceErrorInfo }) {
  const copy = KIND_COPY[info.kind];

  return (
    <div className="flex flex-col items-start gap-3 border border-border-soft p-6">
      <p className="font-mono text-[0.75rem] uppercase tracking-[0.16em] text-signal">Error</p>
      <h2 className="font-serif text-2xl leading-none tracking-[-0.03em]">{copy.title}</h2>
      <p className="max-w-md text-sm leading-6 text-muted-foreground">{copy.body}</p>
      {(info.kind === "rate_limited" || info.kind === "circuit_open") &&
        info.retryAfterSeconds !== undefined && (
          <p className="font-mono text-[0.75rem] uppercase tracking-[0.14em] text-muted-foreground">
            Retrying in {Math.min(info.retryAfterSeconds, 60)}s
          </p>
        )}
    </div>
  );
}
