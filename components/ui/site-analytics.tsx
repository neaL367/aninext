"use client";

import { Analytics } from "@vercel/analytics/next";
import { Suspense, use } from "react";
import { browser } from "react-dom";

/**
 * Analytics reads the route params internally. Deferring the whole subtree to
 * the browser keeps that read out of the static-shell prerender, where a
 * dynamic route's params are still unknown. The fallback renders nothing.
 */
export function SiteAnalytics() {
  return (
    <Suspense fallback={null}>
      <DeferredAnalytics />
    </Suspense>
  );
}

function DeferredAnalytics() {
  use(browser("Analytics runs in the browser."));
  return <Analytics />;
}
