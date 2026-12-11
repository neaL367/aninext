/**
 * A pending search string shared by every URL-writing filter control.
 *
 * `router.replace()` is asynchronous. Reading `window.location.search` on the
 * next click therefore loses any change the router has not committed yet. This
 * module holds the last requested query until the committed URL catches up, so
 * two quick filter changes merge instead of overwriting each other.
 *
 * It is intentionally tiny and framework-free so SearchBar, the filter sidebar,
 * the mobile drawer and the active-filter chips all mutate the same value.
 */
let pendingSearch: string | null = null;

/** The query string a new edit should start from. */
export function currentSearch(): string {
  if (pendingSearch !== null) return pendingSearch;
  return typeof window === "undefined" ? "" : window.location.search;
}

/** Remember the query passed to the router. */
export function rememberSearch(query: string): void {
  pendingSearch = query;
}

/** Drop remembered state when the route (not just the query) changes. */
export function forgetSearch(): void {
  pendingSearch = null;
}

/** Drop remembered state once the committed URL matches it. */
export function clearPendingSearchIfCommitted(searchParams: { toString(): string }): void {
  if (pendingSearch === null) return;
  const committed = searchParams.toString();
  if (committed === pendingSearch) {
    pendingSearch = null;
    return;
  }
  // A pending "clear everything" cannot survive a URL that already has
  // different params (back/forward, or another surface's navigation).
  if (pendingSearch === "" && committed !== "") {
    pendingSearch = null;
  }
}
