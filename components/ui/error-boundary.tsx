"use client";

import { catchError, type ErrorInfo } from "next/error";
import { useEffect, useState } from "react";

import { ErrorPanel, RetryButton } from "@/components/ui/error-panel";
import { AniListError } from "@/lib/anilist-errors";
import { KIND_COPY, isRetryingKind } from "@/lib/source-error";

function RateLimitCountdown({ seconds, onTick }: { seconds: number; onTick: () => void }) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          clearInterval(timer);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (remaining === 0) onTick();
  }, [remaining, onTick]);

  if (remaining <= 0) return null;
  return (
    <p className="font-mono text-[0.75rem] uppercase tracking-[0.14em] text-muted-foreground">
      Retrying in {remaining}s
    </p>
  );
}

function ErrorFallback(props: { title: string }, { error, retry }: ErrorInfo) {
  const err = error as Error & { digest?: string };
  // This label only lands for an error thrown by a Client Component: one thrown
  // from a Server Component reaches us as a generic message plus a `digest`.
  // Degraded reads are rendered as <SourceErrorPanel> on the server instead
  // (features/anime/lib/safe-read.ts) so the copy below still shows up.
  const anilistErr = err instanceof AniListError ? err : null;
  const copy = anilistErr ? KIND_COPY[anilistErr.kind] : null;

  const isMinifiedRscError =
    typeof err.message === "string" &&
    (err.message.includes("Minified React error #441") ||
      err.message.includes("react.dev/errors/441") ||
      err.message.includes("Server Components render"));

  const body =
    copy?.body ??
    (isMinifiedRscError
      ? "The source is temporarily unavailable. Try again shortly."
      : err.message || "An unexpected error occurred.");

  const isRateLimited = anilistErr ? isRetryingKind(anilistErr.kind) : false;

  return (
    <ErrorPanel
      className="border border-border-soft p-6"
      title={copy?.title ?? props.title}
      message={body}
      digest={err.digest}
      action={
        isRateLimited ? (
          <RateLimitCountdown
            seconds={Math.min(anilistErr?.retryAfterSeconds ?? 30, 60)}
            onTick={() => retry()}
          />
        ) : (
          <RetryButton onRetry={() => retry()} />
        )
      }
    />
  );
}

/** Boundary for anything that can still *throw*: a retryable panel with a digest. */
export const ErrorBoundary = catchError(ErrorFallback);
