"use client";

import { useSyncExternalStore } from "react";

let now = Date.now() / 1000;
let listeners: Array<() => void> = [];
let intervalId: ReturnType<typeof setInterval> | null = null;

function subscribe(callback: () => void) {
  // Refresh the shared clock for a late subscriber: `now` is otherwise only
  // written by the 30s interval, so a component mounting 29s into a tick would
  // paint a countdown up to 30s stale. Updating before returning also lets
  // useSyncExternalStore's post-subscribe snapshot check correct that paint.
  now = Date.now() / 1000;
  listeners = [...listeners, callback];

  if (!intervalId) {
    intervalId = setInterval(() => {
      now = Date.now() / 1000;
      listeners.forEach((l) => l());
    }, 30_000);
  }

  return () => {
    listeners = listeners.filter((l) => l !== callback);
    if (listeners.length === 0 && intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };
}

function getSnapshot() {
  return now;
}

/**
 * The clock used for "live / next / aired" labels and countdowns.
 *
 * Returns epoch seconds, refreshed every 30s.
 *
 * The server snapshot pins the clock to the moment it already has, so this hook
 * is deterministic per render. Every *piece of text* derived from it is
 * additionally rendered through `BrowserOnly` (components/ui/browser-only.tsx):
 * a phase label and a countdown cannot be produced correctly on a server whose
 * clock and the hydrating client's clock are different instants, so those runs
 * are deferred to the browser instead of being guessed twice.
 */
export function useNow() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** The clock as of module evaluation — stable for the life of the server render. */
function getServerSnapshot() {
  return now;
}
