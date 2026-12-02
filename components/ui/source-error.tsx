import { ErrorPanel } from "@/components/ui/error-panel";
import { KIND_COPY, isRetryingKind, type SourceErrorInfo } from "@/lib/source-error";

export type { SourceErrorInfo };

/**
 * Renders a degraded read on the server.
 *
 * The classification itself lives in `lib/source-error.ts` so the data layer
 * can use it without importing UI; this is only the presentation, and it uses
 * the same ErrorPanel as every other error surface on the site.
 */
export function SourceErrorPanel({ info }: { info: SourceErrorInfo }) {
  const copy = KIND_COPY[info.kind];
  const retrySeconds =
    isRetryingKind(info.kind) && info.retryAfterSeconds !== undefined
      ? Math.min(info.retryAfterSeconds, 60)
      : undefined;

  return (
    <ErrorPanel
      className="border border-border-soft p-6"
      title={copy.title}
      message={copy.body}
      action={
        retrySeconds !== undefined ? (
          <p className="font-mono text-[0.75rem] uppercase tracking-[0.14em] text-muted-foreground">
            Retrying in {retrySeconds}s
          </p>
        ) : undefined
      }
    />
  );
}
