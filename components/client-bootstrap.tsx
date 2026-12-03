"use client";

import { usePathname } from "next/navigation";
import { Suspense, use, useEffect, useRef } from "react";
import { browser } from "react-dom";

const TZ_COOKIE = "tz_offset";
const TZ_COOKIE_MAX_AGE_SECONDS = 31_536_000; // one year

/**
 * One-time client bootstrap, mounted once in the root layout.
 *
 * Both jobs only exist in the browser and render nothing:
 *
 * 1. Publish the visitor's UTC offset. A Server Component cannot know the
 *    timezone and cannot write a cookie mid-render (cookies().set is only legal
 *    in a Server Function or Route Handler), so the offset is recorded here as
 *    soon as the first page hydrates. Every later request reads it back through
 *    cookies() in the airing and seasonal routes, which is what keeps those
 *    pages on the visitor's calendar day instead of the server's UTC one.
 * 2. Reset the scroll position on navigation, so a client-side route change
 *    does not land mid-page.
 *
 * Previously split across a pass-through Providers wrapper and a separate
 * ScrollToTop — two client components for two effects that both render null.
 */
export function ClientBootstrap() {
  return (
    <Suspense fallback={null}>
      <ClientBootstrapContent />
    </Suspense>
  );
}

function ClientBootstrapContent() {
  // Every job this component does is browser-only; `browser()` keeps the
  // pathname read (and the cookie/scroll effects) out of the prerender.
  use(browser("Bootstrap runs in the browser."));
  const pathname = usePathname();

  useEffect(() => {
    // getTimezoneOffset() reports minutes *behind* UTC; the app stores minutes
    // east of it, which is the sign convention every reader expects.
    const offsetMinutes = -new Date().getTimezoneOffset();
    document.cookie = `${TZ_COOKIE}=${offsetMinutes}; path=/; max-age=${TZ_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
  }, []);

  // Scroll to the top when the destination is a different route — but a POP
  // (back/forward) is the user returning to somewhere they already were, so it
  // keeps whatever position it restores. Blanket scroll-to-top here is what
  // wiped a restored browse collection right after its own restore ran.
  const previousPathRef = useRef(pathname);

  useEffect(() => {
    const changedRoute = previousPathRef.current !== pathname;
    previousPathRef.current = pathname;
    if (changedRoute) window.scrollTo(0, 0);
  }, [pathname]);

  // Take scroll restoration away from the browser for the whole session.
  //
  // Chrome restores a history entry's scroll position on popstate, before any
  // React effect can run — so a component that wants to control the position
  // (the browse restore path) could never win the race, and the observed event
  // order was the browser's own offset landing after ours. Manual mode makes
  // this app the single authority: browse collections restore their saved
  // offset themselves, and every other route starts at the top.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  return null;
}
