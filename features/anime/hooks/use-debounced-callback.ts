"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Debounce a callback with `cancel()` / `flush()`.
 *
 * This replaced `use-debounce`, which was the only reason that package sat in
 * every browse route's first load. A ref holds the latest callback so a timer
 * never fires with a stale closure, without making the callback a dependency.
 */
export function useDebouncedCallback<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay: number,
) {
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<Args | null>(null);

  const cancel = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    pending.current = null;
  }, []);

  const flush = useCallback(() => {
    const args = pending.current;
    if (timer.current === null || args === null) {
      cancel();
      return;
    }
    clearTimeout(timer.current);
    timer.current = null;
    pending.current = null;
    callbackRef.current(...args);
  }, [cancel]);

  const debounced = useCallback(
    (...args: Args) => {
      pending.current = args;
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = null;
        pending.current = null;
        callbackRef.current(...args);
      }, delay);
    },
    [delay],
  );

  // Drop the timer on unmount; a pending router.replace after leaving the route
  // would otherwise fire with the old search value.
  useEffect(() => cancel, [cancel]);

  return Object.assign(debounced, { cancel, flush });
}
