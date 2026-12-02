import type { Route } from "next";

/**
 * Canonical link to an anime detail page.
 *
 * With `typedRoutes` on, a template literal is a plain string and cannot be
 * assigned to `Route`; the app used to scatter `as Route<string>` across every
 * card, list and timeline — fifteen casts, each its own place to get the path
 * wrong. Keeping the cast behind one function means the route shape is stated
 * exactly once, and a route rename surfaces here instead of at fifteen call
 * sites.
 */
export function animeHref(id: number): Route<string> {
  return `/anime/${id}` as Route<string>;
}

/** Canonical link to an airing day page. */
export function airingDayHref(day: string): Route {
  return `/airing/${day}` as Route;
}
